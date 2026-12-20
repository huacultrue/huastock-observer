import { CATEGORIES, CATEGORY_MAP } from "../data/categories.mjs";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SITE = { name: "华股网", en: "HUASTOCK.COM", url: "https://www.huastock.com", desc: "A股财经资讯、解盘视频与投资者问答社区" };
/* 样式版本号：改动 main.css 后递增，避免浏览器/CDN 命中旧缓存 */
const CSSV = "20261220-a";

export const fmtDate = (iso) => {
  const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000);
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
};
export const fmtDateTime = (iso) => {
  const d = new Date(new Date(iso).getTime() + 8 * 3600 * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
};
export const fmtViews = (v) => (v >= 10000 ? (v / 10000).toFixed(1) + "万" : String(v || 0));
export const fmtDur = (s) => `${Math.floor((s || 0) / 60)}分${String(Math.floor((s || 0) % 60)).padStart(2, "0")}秒`;

export function catBadge(cat) {
  const c = CATEGORY_MAP[cat] || CATEGORY_MAP.strategy;
  return `<a class="cat-tag" href="/channel/${c.key}" style="background:${c.accent}">${c.name}</a>`;
}
export function chCatTag(cat) {
  const c = CATEGORY_MAP[cat] || CATEGORY_MAP.strategy;
  return `<span class="ch-cat"><a href="/channel/${c.key}" style="background:${c.accent}">${c.name}</a></span>`;
}

export function head(opts = {}) {
  const title = opts.title ? `${esc(opts.title)} - 华股网` : "华股网 - A股财经资讯、解盘视频与投资问答";
  const desc = opts.desc ? esc(opts.desc) : SITE.desc;
  const canonical = opts.path ? `${SITE.url}${opts.path === "/" ? "" : opts.path}` : SITE.url;
  const img = opts.ogImage || "/assets/img/og-cover.png";
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<script>document.documentElement.classList.add("js")</script>
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="${opts.noindex ? "noindex,nofollow" : "index,follow"}">
<meta property="og:type" content="${opts.ogType || "website"}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.url}${img}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/svg+xml" href="/assets/img/logo-mark.svg">
<link rel="apple-touch-icon" href="/assets/img/icon-192.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="stylesheet" href="/assets/css/main.css?v=${CSSV}">
${opts.jsonLd || ""}
</head>
<body>
<noscript><div class="noscript-msg">华股网建议开启 JavaScript 以获得完整体验（行情、评论与视频功能）。</div></noscript>`;
}

export function topbar() {
  return `<div class="topbar"><div class="wrap">
<span class="date" id="today-date"></span>
<span class="market-chip" id="market-chip"><span class="market-dot"></span><span class="market-txt">休市</span></span>
<div class="top-quotes" id="top-quotes" aria-label="指数行情"></div>
</div></div>`;
}

const NAV = [
  { href: "/", key: "home", name: "首页" },
  { href: "/channel/strategy", key: "strategy", name: "策略研判" },
  { href: "/channel/company", key: "company", name: "公司观察" },
  { href: "/channel/industry", key: "industry", name: "行业纵深" },
  { href: "/channel/macro", key: "macro", name: "宏观政策" },
  { href: "/channel/fund", key: "fund", name: "基金理财" },
  { href: "/channel/global", key: "global", name: "环球市场" },
  { href: "/channel/edu", key: "edu", name: "投资课堂" },
  { href: "/videos", key: "videos", name: "视频解盘" },
  { href: "/qa", key: "qa", name: "问答" },
  { href: "/contact", key: "contact", name: "联系我们" }
];

export function masthead(active = "home", opts = {}) {
  const nav = NAV.map((n) => `<a href="${n.href}" ${n.key === active ? 'class="on"' : ""}>${n.name}</a>`).join("");
  return `<header class="masthead"><div class="wrap">
<div class="brand">
  <a href="/" aria-label="华股网首页"><svg class="brand-mark" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="华股网标志"><rect x="2" y="2" width="44" height="44" rx="6" fill="#b3271e"/><path d="M12 30 L20 30 L20 22 L28 22 L28 34 L36 34" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="square"/><rect x="16.5" y="12" width="5" height="12" fill="#fff"/><rect x="24.5" y="28" width="5" height="8" fill="#fff"/></svg></a>
  <div class="brand-text"><a href="/" class="brand-name">华股网</a><span class="brand-en">HUASTOCK · 理性观察 · 价值参考</span></div>
</div>
<div class="masthead-right">
  <form class="search-box" action="/search" method="get" role="search"><input type="search" name="q" placeholder="搜索资讯、公司、关键词" aria-label="站内搜索"><button type="submit">搜索</button></form>
  ${opts.admin ? '<a class="mh-link" href="/admin">管理后台</a>' : '<a class="mh-link" href="/about">关于我们</a>'}
</div>
</div></header>
<nav class="navbar"><div class="wrap"><nav>${nav}</nav></div></nav>`;
}

export function footer() {
  return `<footer><div class="wrap">
<div class="foot-grid">
  <div class="foot-brand">
    <div class="brand-name">华股网</div>
    <p>面向A股投资者的财经资讯门户：策略研判、行业纵深、解盘视频与读者问答。我们相信克制的内容与透明的数据，比喧嚣的预测更有价值。</p>
  </div>
  <div><h4>栏目</h4><ul>${CATEGORIES.slice(0, 6).map((c) => `<li><a href="/channel/${c.key}">${c.name}</a></li>`).join("")}</ul></div>
  <div><h4>服务</h4><ul><li><a href="/videos">视频解盘</a></li><li><a href="/qa">读者问答</a></li><li><a href="/search">站内搜索</a></li><li><a href="/feed.xml">RSS 订阅</a></li><li><a href="/contact">联系我们</a></li></ul></div>
  <div><h4>声明</h4><ul>
    <li>本站内容仅供信息交流，不构成投资建议</li>
    <li>证券投资有风险，决策需独立判断</li>
    <li>部分图表数据为模拟示意，请以官方披露为准</li>
    <li>读者留言仅代表个人观点</li>
  </ul></div>
</div>
<div class="foot-note">
  <span>© 2026 华股网 HUASTOCK.COM · 联系：contact@huastock.com</span>
  <span class="en">Rational Observation · Value Reference</span>
</div>
</div></footer>
<button class="btn-top" id="btn-top" aria-label="返回顶部">↑</button>
<script>window.__SITE__={base:""};</script>
<script type="module" src="/assets/js/site.js"></script>
</body></html>`;
}

export function shell(opts) {
  return `${head(opts)}${topbar()}${masthead(opts.nav, opts)}<main>${opts.content}</main>${footer()}`;
}

/* ---------- 列表组件 ---------- */
export function newsList(articles) {
  return `<ul class="newslist">${articles
    .map(
      (a) => `<li><a href="${a.url}">
<span class="time">${esc(fmtDateTime(a.publishedAt).slice(11))}</span>
<span class="ti">${esc(a.title)}</span>
<span class="cat">${esc((CATEGORY_MAP[a.category] || {}).name || "资讯")}</span>
</a></li>`
    )
    .join("")}</ul>`;
}

export function chItem(a, withTag = true) {
  return `<div class="ch-item">
${withTag ? chCatTag(a.category) : ""}
<div>
<h2><a href="${a.url}">${esc(a.title)}</a></h2>
<p class="ex">${esc(a.excerpt)}</p>
<div class="meta"><span class="au">${esc(a.authorInfo?.name || "编辑部")}</span><span>${fmtDateTime(a.publishedAt)}</span><span>${fmtViews(a.views)}阅读</span></div>
</div>
</div>`;
}

export function secHead(title, en, moreHref) {
  return `<div class="sec-head"><h2>${esc(title)}</h2><span class="en">${esc(en || "")}</span>${moreHref ? `<a class="more" href="${moreHref}">更多 »</a>` : ""}</div>`;
}
