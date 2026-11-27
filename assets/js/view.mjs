import { renderBlocks, renderVideoEmbed } from "./blocks.mjs";

const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function init() {
  const slug = decodeURIComponent(location.pathname.split("/").filter(Boolean)[1] || new URLSearchParams(location.search).get("slug") || "");
  const root = $("#dyn-article");
  if (!slug) { root.innerHTML = '<div class="empty-tip">文章不存在。<a href="/">返回首页</a></div>'; return; }
  try {
    const { article } = await fetchJson(`/api/articles?slug=${encodeURIComponent(slug)}`);
    if (!article) throw new Error("not found");
    const videosRes = await fetchJson("/api/videos").catch(() => ({ videos: [] }));
    const vmap = Object.fromEntries(videosRes.videos.map((v) => [v.id, v]));
    const author = article.author || "华股网编辑部";
    const meta = new Date(article.publishedAt);
    const html = `
      <span class="art-cat">动态发布</span>
      <h1>${esc(article.title)}</h1>
      <p class="art-ex">${esc(article.excerpt)}</p>
      <div class="art-meta">
        <span class="au">${esc(author)}</span>
        <span>发布于 ${meta.toLocaleString("zh-CN", { hour12: false })}</span>
        <span>约 ${article.readMinutes || 5} 分钟</span>
      </div>
      <div class="art-body">${renderBlocks(article.blocks, { resolveVideo: (id) => vmap[id] || null })}</div>
      <aside class="risk"><b>风险提示</b><p>市场有风险，投资需谨慎。本文仅为信息交流之用，不构成任何投资建议。</p></aside>
      <div class="author-card"><div class="ava">${esc(author[0])}</div><div><div class="nm">${esc(author)}<span>华股网编辑部</span></div><p>华股网内容团队。</p></div></div>`;
    root.innerHTML = html;
    document.title = `${article.title} - 华股网`;
    window.__ARTICLE__ = { slug: article.slug };
    document.dispatchEvent(new CustomEvent("hs:article-ready", { detail: { slug: article.slug } }));
    const cbox = $("#comments");
    if (cbox) cbox.hidden = false;
  } catch {
    root.innerHTML = `<div class="empty-tip">文章加载失败或不存在。<a href="/">返回首页</a></div>`;
  }
}
init();