const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDT = (iso) => new Date(iso).toLocaleString("zh-CN", { hour12: false }).replace(/\//g, "-").slice(0, 16);

async function init() {
  const id = decodeURIComponent(location.pathname.split("/").filter(Boolean)[1] || new URLSearchParams(location.search).get("id") || "");
  const main = $("#watch-main");
  const more = $("#watch-more");
  try {
    const res = await fetch("/api/videos", { cache: "no-store" });
    const data = await res.json();
    const video = data.videos.find((v) => v.id === id);
    if (!video) throw new Error("not found");
    document.title = `${video.title} - 视频解盘 - 华股网`;
    let playerHtml = "";
    if (video.kind === "recipe") {
      playerHtml = `<figure class="v-embed v-recipe" data-recipe-video="${esc(JSON.stringify(video))}"><div class="v-frame recipe-stage"><div class="recipe-cover"><div class="rc-kicker">${video.ai ? "AI 生成" : "视频解盘"}</div><div class="rc-title">${esc(video.title)}</div><div class="rc-meta"><button class="rc-play" type="button" aria-label="播放视频">▶</button><span>${esc((video.keywords || []).join(" · "))}</span></div></div></div></figure>`;
    } else if (video.kind === "bilibili") {
      playerHtml = `<figure class="v-embed"><div class="v-frame"><iframe src="//player.bilibili.com/player.html?bvid=${esc(video.embed.bvid)}&autoplay=0&high_quality=1" scrolling="no" frameborder="no" allowfullscreen></iframe></div></figure>`;
    } else {
      playerHtml = `<figure class="v-embed"><div class="v-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(video.embed.yid)}" title="${esc(video.title)}" frameborder="0" allowfullscreen></iframe></div></figure>`;
    }
    main.innerHTML = `
      ${playerHtml}
      <h1>${esc(video.title)}</h1>
      <div class="watch-meta"><span>${esc(video.author)}</span><span>${fmtDT(video.publishedAt)}</span><span>${Math.floor(video.durationSec / 60)}分${String(video.durationSec % 60).padStart(2, "0")}秒</span>${video.ai ? '<span class="status-chip warn">AI 生成</span>' : ""}</div>
      <p class="watch-desc">${esc(video.desc)}</p>`;
    const { mountPlayer } = await import("./player.mjs");
    const btn = main.querySelector(".rc-play");
    if (btn) btn.addEventListener("click", () => {
      const stage = main.querySelector(".recipe-stage");
      stage.innerHTML = "";
      mountPlayer(stage, video, { autoplay: true });
    });
    more.innerHTML = data.videos.filter((v) => v.id !== id).slice(0, 4).map((v) => `
      <article class="v-card">
        <a href="/video/${v.id}"><div class="v-thumb"><div class="recipe-tile"><div class="rt-kicker">HUASTOCK VIDEO</div><div class="rt-title">${esc(v.title)}</div></div><span class="dur">${Math.floor(v.durationSec / 60)}:${String(v.durationSec % 60).padStart(2, "0")}</span></div></a>
        <div class="v-body"><h3><a href="/video/${v.id}">${esc(v.title)}</a></h3><div class="v-meta"><span>${fmtDT(v.publishedAt).slice(0, 10)}</span></div></div>
      </article>`).join("");
  } catch {
    main.innerHTML = '<div class="empty-tip">视频不存在或已下线。<a href="/videos">返回视频列表</a></div>';
  }
}
init();