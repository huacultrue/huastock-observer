import { renderChartSVG } from "./charts.mjs";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function inline(text) {
  return esc(text)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener nofollow">$1</a>');
}

export function renderVideoEmbed(video, ctx = {}) {
  if (!video) return "";
  if (video.kind === "bilibili" && video.embed?.bvid) {
    return `<figure class="v-embed"><div class="v-frame"><iframe src="//player.bilibili.com/player.html?bvid=${esc(video.embed.bvid)}&autoplay=0&high_quality=1" scrolling="no" border="0" frameborder="no" framespacing="0" allowfullscreen="true"></iframe></div><figcaption><span>${esc(video.title)}</span><span class="v-from">来源：哔哩哔哩</span></figcaption></figure>`;
  }
  if (video.kind === "youtube" && video.embed?.yid) {
    return `<figure class="v-embed"><div class="v-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(video.embed.yid)}" title="${esc(video.title)}" frameborder="0" allowfullscreen></iframe></div><figcaption><span>${esc(video.title)}</span><span class="v-from">来源：YouTube</span></figcaption></figure>`;
  }
  if (video.kind === "recipe" && video.recipe) {
    const uid = "recipe-" + Math.random().toString(36).slice(2, 8);
    const attrs = JSON.stringify(video).replace(/"/g, "&quot;");
    return `<figure class="v-embed v-recipe" data-recipe-video="${attrs}"><div class="v-frame recipe-stage" id="${uid}"><div class="recipe-cover"><div class="rc-kicker">${video.ai ? "AI 生成" : "视频解盘"}</div><div class="rc-title">${esc(video.title)}</div><div class="rc-meta"><button class="rc-play" type="button" data-uid="${uid}" aria-label="播放视频">▶</button><span>${esc((video.keywords || []).join(" · "))}</span></div></div></div><figcaption><span>${esc(video.desc || video.title)}</span><span class="v-from">华股网视频部</span></figcaption></figure>`;
  }
  return "";
}

export function renderBlock(b, ctx = {}) {
  if (!b) return "";
  switch (b.t) {
    case "lead":
      return `<p class="lead">${inline(b.text)}</p>`;
    case "p":
      return `<p>${inline(b.text)}</p>`;
    case "h":
      return `<h3>${inline(b.text)}</h3>`;
    case "quote":
      return `<blockquote>${inline(b.text)}${b.by ? `<cite>${inline(b.by)}</cite>` : ""}</blockquote>`;
    case "list":
      return `<${b.ordered ? "ol" : "ul"}>${(b.items || []).map((i) => `<li>${inline(typeof i === "string" ? i : i.text)}</li>`).join("")}</${b.ordered ? "ol" : "ul"}>`;
    case "chart": {
      const svg = renderChartSVG({ type: b.chart?.type, seed: b.chart?.seed, title: b.chart?.title, source: b.chart?.source || "数据为模拟示意", labels: b.chart?.labels, items: b.chart?.items, seriesCount: b.chart?.seriesCount, seriesNames: b.chart?.seriesNames, n: b.chart?.n, bars: b.chart?.bars, note: b.chart?.note, unit: b.chart?.unit });
      return `<figure class="chart">${svg}<figcaption><span>${esc(b.chart?.title || "")}</span><span>${esc(b.chart?.source || "数据为模拟示意")}</span></figcaption></figure>`;
    }
    case "table":
      return `<div class="table-wrap"><table><thead><tr>${(b.head || []).map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${(b.rows || []).map((r) => `<tr>${r.map((c) => `<td>${inline(String(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    case "video": {
      const video = ctx.resolveVideo ? ctx.resolveVideo(b.id) : null;
      return renderVideoEmbed(video, ctx);
    }
    case "note":
      return `<aside class="note"><b>编辑手记</b><p>${inline(b.text)}</p></aside>`;
    case "risk":
      return `<aside class="risk"><b>风险提示</b><p>${inline(b.text)}</p></aside>`;
    default:
      return "";
  }
}

export function renderBlocks(blocks = [], ctx = {}) {
  return blocks.map((b) => renderBlock(b, ctx)).join("\n");
}

export function parseMarkup(text) {
  const blocks = [];
  const lines = String(text || "").split(/\r?\n/);
  let para = [];
  let list = null;
  const flush = () => {
    if (para.length) {
      blocks.push({ t: "p", text: para.join("") });
      para = [];
    }
    if (list) {
      blocks.push({ t: "list", items: list.items, ordered: list.ordered });
      list = null;
    }
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (/^###?\s+/.test(line)) { flush(); blocks.push({ t: "h", text: line.replace(/^#+\s+/, "") }); continue; }
    if (/^>\s?/.test(line)) { flush(); blocks.push({ t: "quote", text: line.replace(/^>\s?/, "") }); continue; }
    if (/^[-*]\s+/.test(line)) {
      if (para.length) flush();
      if (!list || list.ordered) { flush(); list = { items: [], ordered: false }; }
      list.items.push(line.replace(/^[-*]\s+/, ""));
      continue;
    }
    if (/^\d+[.、]\s+/.test(line)) {
      if (para.length) flush();
      if (!list || !list.ordered) { flush(); list = { items: [], ordered: true }; }
      list.items.push(line.replace(/^\d+[.、]\s+/, ""));
      continue;
    }
    const chart = line.match(/^\[图表[:：]\s*(\w+)(?:\s+种子[=:]?(\d+))?(?:\s+标题[=:]?(.+?))?(?:\s+来源[=:]?(.+?))?\]$/);
    if (chart) {
      flush();
      blocks.push({ t: "chart", chart: { type: chart[1], seed: chart[2] ? Number(chart[2]) : undefined, title: chart[3]?.trim(), source: chart[4]?.trim() } });
      continue;
    }
    if (/^〔?〔?视频[:：]/.test(line)) { flush(); blocks.push({ t: "video", id: line.replace(/^〔?〔?视频[:：]\s*/, "").replace(/[〕〕]$/, "").trim() }); continue; }
    para.push(line);
  }
  flush();
  return blocks;
}