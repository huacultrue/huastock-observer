import { CATEGORIES, CATEGORY_MAP } from "../data/categories.mjs";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { renderBlocks } from "../assets/js/blocks.mjs";
import { sortedVideos } from "../data/videos.mjs";
import { fmtDate, fmtDateTime, fmtViews, catBadge, chCatTag, newsList, chItem, secHead, shell } from "./layout.mjs";
import { articleLd, breadcrumbLd, orgLd, renderLd, videoLd, websiteLd } from "./jsonld.mjs";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const videoMap = () => Object.fromEntries(sortedVideos().map((v) => [v.id, v]));
const IMG_DIR = join(import.meta.dirname, "..", "assets", "img");
/* 首页次条配图：优先使用该文章的专属图，缺失时回退到通用配图，避免上线后出现 404 */
function subStoryImage(slug) {
  const own = `/assets/img/hero-${slug}.png`;
  if (existsSync(join(IMG_DIR, `hero-${slug}.png`))) return own;
  const pool = ["/assets/img/hero-a49.png", "/assets/img/hero-a48.png", "/assets/img/hero-ext.png"];
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return pool[h % pool.length];
}

export function homePage(articles, hot) {
  const lead = articles.find((a) => a.featured) || articles[0];
  const subs = articles.slice(1, 3);
  const latest = articles.slice(3, 12);
  const byCat = (key, n = 5) => articles.filter((a) => a.category === key).slice(0, n);
  const latestVideo = sortedVideos()[0];
  const content = `<div class="wrap">
  <div class="hero-grid reveal">
    <article class="lead-story">
      <a href="${lead.url}">
        <div class="lead-media">
          ${catBadge(lead.category)}
          <img src="/assets/img/hero-lead.png" alt="${esc(lead.title)}" width="960" height="480">
        </div>
      </a>
      <div class="lead-body">
        <span class="kicker">${esc(lead.authorInfo.role)} · ${fmtDateTime(lead.publishedAt)}</span>
        <h2><a href="${lead.url}">${esc(lead.title)}</a></h2>
        <p>${esc(lead.excerpt)}</p>
        <div class="meta" style="margin-top:12px"><span class="au">${esc(lead.authorInfo.name)}</span><span>${fmtViews(lead.views)}阅读</span><span>${lead.readMinutes}分钟</span></div>
      </div>
    </article>
    <div class="sub-stories">
      ${subs.map((a) => `<article class="sub-story"><a class="th" href="${a.url}"><img src="${subStoryImage(a.slug)}" alt="${esc(a.title)}" loading="lazy"></a><div><h3><a href="${a.url}">${esc(a.title)}</a></h3><p>${esc(a.excerpt)}</p></div></article>`).join("")}
      <div class="newslist" style="border-top:2px solid var(--ink)">
        <ul class="newslist">
        ${articles.slice(3, 7).map((a) => `<li><a href="${a.url}"><span class="time">${esc(fmtDateTime(a.publishedAt).slice(11))}</span><span class="ti">${esc(a.title)}</span></a></li>`).join("")}
        </ul>
      </div>
    </div>
  </div>

  <section class="section"><div class="cols">
    <div>
      ${secHead("要闻快览", "LATEST", "/channel/strategy")}
      ${newsList(latest)}
      <div style="margin-top:14px">${secHead("策略与课堂", "STRATEGY & EDU", "/channel/edu")}
        <div class="channel-list">${byCat("strategy", 3).map((a) => chItem(a, true)).join("")}${byCat("edu", 2).map((a) => chItem(a, true)).join("")}</div>
      </div>
    </div>
    <aside class="rail reveal">
      <div class="rail-card"><h3>市场快照 <span class="en">MARKET</span></h3>
        <div id="rail-quotes">
          <div class="quote-row"><span class="qn">上证指数</span><span class="qp">--</span><span class="qc">--</span><span class="spark"></span></div>
          <div class="quote-row"><span class="qn">深证成指</span><span class="qp">--</span><span class="qc">--</span><span class="spark"></span></div>
          <div class="quote-row"><span class="qn">创业板指</span><span class="qp">--</span><span class="qc">--</span><span class="spark"></span></div>
          <div class="quote-row"><span class="qn">沪深300</span><span class="qp">--</span><span class="qc">--</span><span class="spark"></span></div>
        </div>
        <div class="quote-note">行情来源：腾讯财经接口 · 延迟数据 · 仅供参考</div>
      </div>
      <div class="rail-card"><h3>阅读排行 <span class="en">TOP READS</span></h3>
        <ul class="rank-list">${hot.slice(0, 5).map((a, i) => `<li><span class="no">${i + 1}</span><a href="${a.url}">${esc(a.title)}</a><span class="views">${fmtViews(a.views)}</span></li>`).join("")}</ul>
      </div>
      <div class="rail-card"><h3>视频解盘 <span class="en">VIDEO</span></h3>
        <article class="v-card" style="margin-bottom:10px">
          <a href="/video/${latestVideo.id}"><div class="v-thumb"><span class="badge ${latestVideo.ai ? "ai" : "ext"}">${latestVideo.ai ? "AI生成" : "解盘"}</span><div class="recipe-tile"><div class="rt-kicker">HUASTOCK VIDEO</div><div class="rt-title">${esc(latestVideo.title)}</div><div class="rt-kw">${esc(latestVideo.keywords.join(" · "))}</div></div><span class="dur">${Math.floor(latestVideo.durationSec / 60)}:${String(latestVideo.durationSec % 60).padStart(2, "0")}</span><div class="play"><span>▶</span></div></div></a>
          <div class="v-body"><h3><a href="/video/${latestVideo.id}">${esc(latestVideo.title)}</a></h3><p>${esc(latestVideo.desc)}</p></div>
        </article>
      </div>
      <div class="rail-sub">
        <h3>华股网 · 读者社区</h3>
        <p>策略问题、行情疑惑、工具使用——欢迎向编辑部提问，每日精选问题公开作答。</p>
        <a class="sub-btn" href="/qa">我要提问</a>
      </div>
    </aside>
  </div></section>

  <section class="video-sec"><div class="wrap">
    ${secHead("解盘视频", "VIDEO BRIEFING", "/videos")}
    <div class="video-grid">
      ${sortedVideos().map(videoCard).join("")}
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    ${secHead("分栏阅读", "SECTORS", "/channel/industry")}
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:22px" class="sector-grid">
      ${["industry", "macro", "company"].map((k) => `<div><div class="sec-head"><h2 style="font-size:17px">${CATEGORY_MAP[k].name}</h2><a class="more" href="/channel/${k}">更多</a></div>${byCat(k, 3).map((a) => `<div style="border-bottom:1px dashed var(--line-2);padding:10px 0"><a href="${a.url}" style="font-family:var(--serif);font-weight:600">${esc(a.title)}</a><div class="meta" style="margin-top:4px"><span>${fmtDateTime(a.publishedAt).slice(0, 10)}</span></div></div>`).join("")}</div>`).join("")}
    </div>
  </div></section>

  <section class="section"><div class="wrap">
    ${secHead("读者问答", "READERS Q&A", "/qa")}
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:22px">
      <div>${byCat("fund", 2).concat(byCat("global", 1)).map((a) => chItem(a, true)).join("")}</div>
      <div class="rail-card" style="padding:22px"><h3>最新提问</h3><div id="home-qa"></div><div style="padding:10px 0 8px;text-align:center"><a class="btn ghost sm" href="/qa">查看全部问答</a></div></div>
    </div>
  </div></section>
</div>`;
  return shell({ title: null, path: "/", nav: "home", content, desc: SITE_DESC(), jsonLd: renderLd(websiteLd(), orgLd()) });
}

function SITE_DESC() { return "华股网：A股财经资讯门户，提供策略研判、行业观察、解盘视频与投资者问答。"; }

export function videoCard(v) {
  const badge = v.kind === "recipe" ? `<span class="badge ${v.ai ? "ai" : "ext"}">${v.ai ? "AI 生成" : "视频解盘"}</span>` : `<span class="badge ext">${v.kind === "bilibili" ? "哔哩哔哩" : "YouTube"}</span>`;
  const tile = v.kind === "recipe" ? `<div class="recipe-tile"><div class="rt-kicker">HUASTOCK VIDEO</div><div class="rt-title">${esc(v.title)}</div><div class="rt-kw">${esc((v.keywords || []).join(" · "))}</div></div>` : `<img src="/assets/img/hero-ext.png" alt="">`;
  return `<article class="v-card">
  <a href="/video/${v.id}"><div class="v-thumb">${tile}${badge}<span class="dur">${Math.floor(v.durationSec / 60)}:${String(v.durationSec % 60).padStart(2, "0")}</span><div class="play"><span>▶</span></div></div></a>
  <div class="v-body"><h3><a href="/video/${v.id}">${esc(v.title)}</a></h3><p>${esc(v.desc)}</p>
  <div class="v-meta"><span>${esc(v.author)}</span><span>${fmtDateTime(v.publishedAt).slice(0, 16)}</span></div></div>
</article>`;
}

export function channelPage(cat, articles, page, totalPages) {
  const c = CATEGORY_MAP[cat];
  const per = 10;
  const list = articles.slice((page - 1) * per, page * per);
  const pager = totalPages > 1 ? `<div class="pager">${Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (p === page ? `<span class="cur">${p}</span>` : `<a href="${p === 1 ? `/channel/${cat}` : `/channel/${cat}-${p}`}">${p}</a>`)).join("")}</div>` : "";
  const content = `<div class="wrap">
    <div class="page-head"><h1>${c.name}</h1><span class="desc">${c.desc}</span></div>
    <div class="channel-list" style="margin-top:18px">${list.map((a) => chItem(a, true)).join("")}</div>
    ${pager}
  </div>`;
  return shell({
    title: page > 1 ? `${c.name}（第 ${page} 页）` : c.name, path: page > 1 ? `/channel/${cat}-${page}` : `/channel/${cat}`, nav: cat, content, desc: c.desc,
    jsonLd: renderLd(breadcrumbLd([{ name: "首页", url: "/" }, { name: c.name, url: `/channel/${cat}` }]), {
      "@context": "https://schema.org", "@type": "CollectionPage",
      name: `${c.name} - 华股网`, description: c.desc,
      url: `https://www.huastock.com/channel/${cat}`, inLanguage: "zh-CN",
      isPartOf: { "@type": "WebSite", name: "华股网", url: "https://www.huastock.com" }
    })
  });
}

export function articlePage(a, related, prev, next, comments) {
  const c = CATEGORY_MAP[a.category] || CATEGORY_MAP.strategy;
  const body = renderBlocks(a.blocks, { resolveVideo: (id) => videoMap()[id] });
  const tagLinks = (a.tags || []).map((t) => `<a href="/search?q=${encodeURIComponent(t)}">${esc(t)}</a>`).join("");
  const content = `<div class="wrap">
    <div class="crumb"><a href="/">首页</a> › <a href="/channel/${c.key}">${c.name}</a> › 正文</div>
    <article class="article">
      <span class="art-cat" style="color:${c.accent}">${c.name} · ${esc(a.authorInfo.role)}</span>
      <h1>${esc(a.title)}</h1>
      <p class="art-ex">${esc(a.excerpt)}</p>
      <div class="art-meta">
        <span class="au">${esc(a.authorInfo.name)} · ${esc(a.authorInfo.focus)}</span>
        <span>发布于 ${fmtDateTime(a.publishedAt)}</span>
        <span>${fmtViews(a.views)} 阅读</span>
        <span>约 ${a.readMinutes} 分钟</span>
      </div>
      <div class="art-body">${body}</div>
      ${tagLinks ? `<div class="art-tags">${tagLinks}</div>` : ""}
      <div class="author-card">
        <div class="ava">${esc(a.authorInfo.name[0])}</div>
        <div><div class="nm">${esc(a.authorInfo.name)}<span>${esc(a.authorInfo.role)}</span></div><p>${esc(a.authorInfo.bio)}</p></div>
      </div>
    </article>
    <div style="display:flex;justify-content:space-between;gap:12px;max-width:860px;margin:14px auto 0" class="art-nav">
      ${prev ? `<a class="btn ghost sm" href="${prev.url}">« ${esc(prev.title.slice(0, 18))}…</a>` : "<span></span>"}
      ${next ? `<a class="btn ghost sm" href="${next.url}">${esc(next.title.slice(0, 18))}… »</a>` : "<span></span>"}
    </div>
    <section class="comment-sec" id="comments">
      <h3>读者留言（<span id="comment-count">${comments.length}</span>）</h3>
      <form class="comment-form" id="comment-form" data-api="/api/comments" data-msg="comment-msg" data-okmsg="留言已提交，感谢参与讨论。">
        <textarea name="text" maxlength="600" placeholder="理性发言，友善讨论。留言内容将公开展示。" required aria-label="留言内容"></textarea>
        <div class="cf-row">
          <input name="name" maxlength="24" placeholder="昵称（选填）" aria-label="昵称">
          <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
          <button type="submit">发表留言</button>
          <span class="cf-tip">请勿发布荐股、广告或人身攻击内容。</span>
        </div>
        <div id="comment-msg" hidden></div>
      </form>
      <div id="comment-list">${comments.length ? comments.map((cm) => commentItem(cm)).join("") : '<div class="empty-tip">还没有读者留言，来抢沙发。</div>'}</div>
    </section>
    <section class="section" style="max-width:860px;margin-left:auto;margin-right:auto">
      ${secHead("相关阅读", "RELATED", "")}
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">
      ${related.map((r) => `<div class="sub-story" style="flex-direction:column;padding:16px"><h3 style="font-size:15px"><a href="${r.url}">${esc(r.title)}</a></h3><p style="margin-top:6px">${esc(r.excerpt.slice(0, 60))}…</p></div>`).join("")}
      </div>
    </section>
    <script>window.__ARTICLE__={slug:${JSON.stringify(a.slug)}};</script>
  </div>`;
  return shell({
    title: a.title,
    desc: a.excerpt,
    path: a.url,
    nav: a.category,
    content,
    ogType: "article",
    jsonLd: renderLd(
      articleLd(a, c),
      breadcrumbLd([{ name: "首页", url: "/" }, { name: c.name, url: `/channel/${c.key}` }, { name: a.title, url: a.url }]),
      a.video ? videoLd(videoMap()[a.video] || { id: a.video, title: a.title }) : null
    )
  });
}

function commentItem(c) {
  const time = fmtDateTime(new Date(c.ts).toISOString());
  const reply = c.reply ? `<div class="ci-reply"><b>编辑部回复</b>${esc(c.reply.text)}</div>` : "";
  return `<div class="comment-item"><div class="ci-head"><span class="ci-ava">${esc((c.name || "读")[0])}</span><span class="ci-name">${esc(c.name)}</span><span class="ci-time">${time}</span></div><p>${esc(c.text)}</p>${reply}</div>`;
}
