import {
  articles,
  categories,
  seededVideos,
  getArticle,
  getCategory,
  formatDate,
  formatRelativeDate
} from "./data.js";
import { DataService, escapeHtml, safeUrl } from "./cloud.js";
import { VideoLab } from "./video-lab.js";

const config = window.HUASTOCK_CONFIG || {};
const service = new DataService();
const app = document.querySelector("#app");
const html = (value) => String(value ?? "");
const categoryById = Object.fromEntries(categories.map((item) => [item.id, item]));
const sampleQuestions = [
  {
    id: "sample-q1",
    name: "林先生",
    question: "缩量震荡阶段，普通投资者最应该先看哪个指标？",
    answer: "先从风险预算出发，再看成交是否伴随行业扩散。单看成交额很容易把等待期误判为趋势反转。",
    created_at: "2026-11-26T18:20:00+08:00",
    demo: true
  },
  {
    id: "sample-q2",
    name: "周女士",
    question: "红利类资产还能作为长期底仓吗？",
    answer: "可以作为候选，但要检查股息来源、分红覆盖能力和行业集中度。高股息率不等于低风险。",
    created_at: "2026-11-24T10:15:00+08:00",
    demo: true
  },
  {
    id: "sample-q3",
    name: "陈先生",
    question: "网站的视频可以下载或引用吗？",
    answer: "站内样例内容仅用于功能演示。正式运营时应替换为自有原创或有授权的资讯、图片和视频。",
    created_at: "2026-11-21T20:08:00+08:00",
    demo: true
  }
];

let previewTimer = 0;
let adminLab = null;
let currentModalCleanup = () => {};

const icons = {
  search: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-4-4"></path></svg>`,
  arrow: `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  menu: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"></path></svg>`,
  close: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"></path></svg>`,
  play: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"></path></svg>`
};

function header(active = "") {
  const nav = [
    ["/", "首页", "home"],
    ["/articles", "市场资讯", "articles"],
    ["/videos", "解盘视频", "videos"],
    ["/questions", "读者问答", "questions"],
    ["/contact", "关于我们", "contact"]
  ];
  return `
    <header class="site-header">
      <div class="utility-bar">
        <div class="container utility-inner">
          <div class="utility-note"><span class="live-dot"></span><span>编辑部样例站 · 内容为功能演示，非实时行情</span></div>
          <div class="utility-links">
            <a href="/admin">内容管理</a>
            <a href="/contact">投稿与合作</a>
            <span>${formatDate("2026-11-27T08:00:00+08:00")}</span>
          </div>
        </div>
      </div>
      <div class="container nav-wrap">
        <nav class="primary-nav" aria-label="主导航">
          <a class="brand" href="/" aria-label="${escapeHtml(config.siteName)}首页">
            <span class="brand-mark">H</span>
            <span class="brand-text">
              <span class="brand-name">${escapeHtml(config.siteName)}</span>
              <span class="brand-en">${escapeHtml(config.siteNameEn)}</span>
            </span>
          </a>
          <div class="nav-links" id="mainNav">
            ${nav
              .map(
                ([href, label, key]) =>
                  `<a class="nav-link ${active === key ? "active" : ""}" href="${href}">${label}</a>`
              )
              .join("")}
          </div>
          <div class="nav-actions">
            <a class="icon-btn" href="/articles?focus=search" aria-label="搜索资讯">${icons.search}</a>
            <button class="icon-btn menu-toggle" type="button" data-action="toggle-menu" aria-label="展开导航" aria-expanded="false">${icons.menu}</button>
          </div>
        </nav>
      </div>
      <div class="ticker" aria-label="市场样例数据">
        <div class="ticker-track">
          ${tickerMarkup()}
          ${tickerMarkup()}
        </div>
      </div>
    </header>
  `;
}

function tickerMarkup() {
  return `
    ${marketItems()
      .map(
        (item) => `
          <div class="ticker-item">
            <span class="ticker-label">${escapeHtml(item.name)}</span>
            <span class="ticker-code">${escapeHtml(item.code)}</span>
            <strong>${escapeHtml(item.value)}</strong>
            <span class="ticker-change ${item.direction}">${escapeHtml(item.change)}</span>
          </div>
        `
      )
      .join("")}
    <div class="ticker-item"><span class="ticker-label">站内样例数据</span><span>非实时 · 不构成投资建议</span></div>
  `;
}

function marketItems() {
  return [
    { name: "上证指数", code: "000001", value: "3,268.42", change: "+0.36%", direction: "up" },
    { name: "深证成指", code: "399001", value: "10,214.68", change: "-0.18%", direction: "down" },
    { name: "创业板指", code: "399006", value: "2,108.75", change: "+0.72%", direction: "up" },
    { name: "沪深300", code: "300", value: "3,842.16", change: "+0.21%", direction: "up" }
  ];
}

function footer() {
  return `
    <footer class="site-footer">
      <div class="container footer-main">
        <div class="footer-brand">
          <a class="brand" href="/">
            <span class="brand-mark">H</span>
            <span class="brand-text">
              <span class="brand-name">${escapeHtml(config.siteName)}</span>
              <span class="brand-en">${escapeHtml(config.siteNameEn)}</span>
            </span>
          </a>
          <p>市场不只有涨跌。我们希望用更完整的视角，连接市场数据、产业线索与公司经营，帮助读者形成可验证、可复盘的判断。</p>
          <div class="footer-socials" aria-label="联系方式">
            <a href="mailto:${escapeHtml(config.contactEmail)}" aria-label="邮件">EMAIL</a>
            <a href="/questions" aria-label="读者问答">Q&A</a>
            <a href="/videos" aria-label="视频">VIDEO</a>
          </div>
        </div>
        <div class="footer-column">
          <h3>阅读</h3>
          <a href="/articles">最新资讯</a>
          <a href="/articles?category=strategy">市场策略</a>
          <a href="/articles?category=company">公司研究</a>
          <a href="/articles?category=industry">产业观察</a>
        </div>
        <div class="footer-column">
          <h3>互动</h3>
          <a href="/videos">解盘视频</a>
          <a href="/questions">留言提问</a>
          <a href="/contact">联系编辑部</a>
          <a href="/admin">内容管理</a>
        </div>
        <div class="footer-column">
          <h3>说明</h3>
          <a href="/contact#disclaimer">风险提示</a>
          <a href="/contact#editorial">内容原则</a>
          <a href="/contact#privacy">隐私与数据</a>
          <button type="button" data-action="show-contact">联系邮箱</button>
        </div>
      </div>
      <div class="container footer-bottom">
        <p>© 2026 ${escapeHtml(config.siteName)}。样例站内容仅用于演示，正式上线前请完成品牌与内容替换。</p>
        <p>备案信息待部署后填写 · 沪ICP备XXXXXXXX号</p>
      </div>
      <div class="disclaimer-bar">
        <div class="container">风险提示：本网站样例资讯、图表及视频不构成任何证券推荐或投资建议。市场有风险，决策需独立判断。</div>
      </div>
    </footer>
  `;
}

function render() {
  cleanupDynamicContent();
  const { path, route } = parseRoute();
  let active = "home";
  let content = "";
  if (path === "/") {
    content = homePage();
  } else if (path === "/articles") {
    active = "articles";
    content = articlesPage();
  } else if (route[0] === "article" && route[1]) {
    active = "articles";
    content = articlePage(route[1]);
  } else if (path === "/videos") {
    active = "videos";
    content = videosPage();
  } else if (path === "/questions") {
    active = "questions";
    content = questionsPage();
  } else if (path === "/contact") {
    active = "contact";
    content = contactPage();
  } else if (path === "/admin") {
    content = adminPage();
  } else {
    content = notFoundPage();
  }

  app.innerHTML = `<div class="page-shell">${header(active)}<main class="main-content">${content}</main>${footer()}</div>`;
  hydratePage(path);
  setPageMeta(path, route);
  if (location.hash) {
    requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView());
  }
}

function parseRoute() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  return { path, route: path.split("/").filter(Boolean) };
}

function hydratePage(path) {
  if (path === "/articles") {
    const focus = new URLSearchParams(location.search).get("focus");
    if (focus === "search") {
      requestAnimationFrame(() => document.querySelector(".search-field input")?.focus());
    }
  }
  if (path === "/videos") {
    loadCloudVideos();
  }
  if (path === "/questions") {
    loadCloudQuestions();
  }
  if (path === "/admin") {
    setupAdmin();
  }
}

function navigate(href, replace = false) {
  if (replace) history.replaceState({}, "", href);
  else history.pushState({}, "", href);
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
}

function homePage() {
  const lead = articles[0];
  const side = articles.slice(1, 4);
  const latest = articles.slice(3, 9);
  const leadCategory = getCategory(lead.category);
  return `
    <section class="container hero-news">
      <div class="hero-grid">
        <article class="lead-story">
          <div class="lead-label"><span>今日焦点</span><span>${escapeHtml(leadCategory.short)}</span></div>
          <h1>${escapeHtml(lead.title)}</h1>
          <p class="summary">${escapeHtml(lead.excerpt)}</p>
          <div class="lead-actions">
            <a class="read-arrow" href="/article/${lead.slug}">
              阅读全文
              <span class="round-arrow">${icons.arrow}</span>
            </a>
            <div class="lead-meta">
              <span>${formatDate(lead.publishedAt, true)}</span>
              <span>${lead.readMinutes} 分钟阅读</span>
              <span>样例资讯</span>
            </div>
          </div>
          ${heroChart()}
        </article>
        <aside class="hero-side">
          <div class="hero-side-head">
            <h2>今日视线</h2>
            <span>EDITOR'S PICK</span>
          </div>
          <div class="hero-side-list">
            ${side
              .map(
                (item, index) => `
                  <a class="side-story" href="/article/${item.slug}">
                    <span class="side-story-number">0${index + 1}</span>
                    <div>
                      <h3>${escapeHtml(item.title)}</h3>
                      <p>${escapeHtml(item.excerpt)}</p>
                      <span class="side-story-meta">${getCategory(item.category).name} · ${formatRelativeDate(item.publishedAt)}</span>
                    </div>
                  </a>
                `
              )
              .join("")}
          </div>
          <div class="mini-ask">
            <p>有问题想进一步讨论？<br />把问题交给编辑部。</p>
            <a href="/questions" aria-label="前往读者问答">${icons.arrow}</a>
          </div>
        </aside>
      </div>
      <div class="market-strip">
        ${marketItems()
          .map(
            (item) => `
              <div class="index-card">
                <span class="index-name">${escapeHtml(item.name)}</span>
                <strong class="index-value">${escapeHtml(item.value)}</strong>
                <span class="index-change ${item.direction}">${escapeHtml(item.change)}</span>
              </div>
            `
          )
          .join("")}
        <div class="market-strip-note">行情与板块数据均为静态演示，正式运营时应接入持牌数据源。</div>
      </div>
    </section>

    <section class="section">
      <div class="container editorial-grid">
        <div>
          <div class="section-head">
            <div>
              <p class="section-kicker">Latest stories</p>
              <h2 class="section-title">编辑部新观察</h2>
              <p class="section-subtitle">从市场定价到产业验证，把重要线索放在一张完整图景里。</p>
            </div>
            <a class="text-link" href="/articles">查看全部 ${icons.arrow}</a>
          </div>
          <div class="article-grid">
            ${latest.map((item, index) => articleCard(item, index === 0)).join("")}
          </div>
        </div>
        <div class="editorial-side">
          ${radarPanel()}
          ${editorialSideNote()}
        </div>
      </div>
    </section>

    <section class="section section-dark">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="section-kicker" style="color:#e0aa63">Video briefing</p>
            <h2 class="section-title">今天，听一段市场解盘</h2>
            <p class="section-subtitle" style="color:rgba(255,255,255,.54)">用三到五分钟梳理逻辑、数据与风险，不让信息只剩下标题。</p>
          </div>
          <a class="text-link" style="color:white;border-color:rgba(255,255,255,.28)" href="/videos">进入视频频道 ${icons.arrow}</a>
        </div>
        <div class="video-feature-grid">
          ${videoFeatureCard(seededVideos[0], true)}
          <div class="video-stack">
            ${seededVideos.slice(1).map((item) => videoFeatureCard(item, false)).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="newsletter">
          <div>
            <p class="section-kicker">One letter a week</p>
            <h2>把噪音关掉，<br />每周只读值得记住的事。</h2>
            <p>一封邮件，汇总市场关键变化、产业线索和编辑风险清单。</p>
          </div>
          <form class="subscribe-form" data-form="subscribe">
            <input type="email" name="email" placeholder="你的邮箱地址" aria-label="邮箱地址" required />
            <button class="button primary" type="submit">订阅观察</button>
            <span class="newsletter-note">当前为演示表单。正式上线后可连接邮件服务；不会向第三方出售邮箱。</span>
          </form>
        </div>
      </div>
    </section>
  `;
}

function heroChart() {
  return `
    <svg class="lead-chart" viewBox="0 0 640 310" aria-hidden="true">
      <defs>
        <linearGradient id="leadGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#d5523f" stop-opacity=".35"></stop>
          <stop offset="1" stop-color="#d5523f" stop-opacity="0"></stop>
        </linearGradient>
      </defs>
      <path class="area" d="M0 245 L42 218 L84 230 L126 180 L168 195 L210 150 L252 165 L294 125 L336 136 L378 101 L420 118 L462 76 L504 92 L546 50 L588 68 L640 28 L640 310 L0 310Z"></path>
      <path class="line" d="M0 245 L42 218 L84 230 L126 180 L168 195 L210 150 L252 165 L294 125 L336 136 L378 101 L420 118 L462 76 L504 92 L546 50 L588 68 L640 28"></path>
      <g fill="rgba(255,255,255,.42)">
        <circle cx="546" cy="50" r="4"></circle>
        <circle cx="640" cy="28" r="5"></circle>
      </g>
    </svg>
  `;
}

function articleCard(article, visual = false) {
  const category = getCategory(article.category);
  return `
    <article class="article-card ${visual ? "visual" : "compact"}">
      <a class="article-card-link" href="/article/${article.slug}">
        <div class="cover-art">${coverSvg(article)}</div>
        <div class="card-copy">
          <span class="category-tag" style="color:${category.color}">${escapeHtml(category.name)}</span>
          <h3>${escapeHtml(article.title)}</h3>
          <p class="excerpt">${escapeHtml(article.excerpt)}</p>
          <div class="article-meta">
            <span>${escapeHtml(article.author)}</span>
            <span>${formatDate(article.publishedAt)}</span>
            <span>${article.readMinutes} 分钟</span>
          </div>
        </div>
      </a>
      <span class="tiny-arrow">${icons.arrow}</span>
    </article>
  `;
}

function coverSvg(article) {
  const category = getCategory(article.category);
  const uid = `${article.slug}-${article.id}`;
  const accent = category.color;
  const points = [
    [0, 238],
    [58, 221],
    [116, 230],
    [174, 185],
    [232, 196],
    [290, 146],
    [348, 159],
    [406, 112],
    [464, 128],
    [522, 78],
    [580, 94],
    [640, 48]
  ];
  const path = points.map((point, index) => `${index ? "L" : "M"}${point[0]} ${point[1]}`).join(" ");
  return `
    <svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${escapeHtml(category.name)}主题插图">
      <defs>
        <linearGradient id="bg-${uid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#172f49"></stop>
          <stop offset="1" stop-color="#091a2a"></stop>
        </linearGradient>
        <linearGradient id="area-${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${accent}" stop-opacity=".55"></stop>
          <stop offset="1" stop-color="${accent}" stop-opacity="0"></stop>
        </linearGradient>
        <pattern id="dot-${uid}" width="34" height="34" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,.18)"></circle>
        </pattern>
      </defs>
      <rect width="640" height="360" fill="url(#bg-${uid})"></rect>
      <rect width="640" height="360" fill="url(#dot-${uid})"></rect>
      <circle cx="525" cy="96" r="150" fill="none" stroke="rgba(255,255,255,.08)"></circle>
      <circle cx="525" cy="96" r="105" fill="none" stroke="rgba(255,255,255,.08)"></circle>
      <circle cx="525" cy="96" r="60" fill="none" stroke="rgba(255,255,255,.08)"></circle>
      <path d="${path} L640 320 L0 320Z" fill="url(#area-${uid})"></path>
      <path d="${path}" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"></path>
      <g fill="${accent}" opacity=".88">
        <rect x="54" y="277" width="30" height="28"></rect>
        <rect x="110" y="259" width="30" height="46"></rect>
        <rect x="166" y="281" width="30" height="24"></rect>
        <rect x="222" y="244" width="30" height="61"></rect>
      </g>
      <text x="32" y="48" fill="${accent}" font-family="Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="3">${escapeHtml(category.short)} / HUASTOCK</text>
      <text x="32" y="314" fill="rgba(255,255,255,.78)" font-family="Georgia, serif" font-size="17">MARKET OBSERVATION</text>
      <text x="32" y="337" fill="rgba(255,255,255,.35)" font-family="Arial, sans-serif" font-size="8" letter-spacing="2">SAMPLE VISUAL · NO.${String(article.id).padStart(2, "0")}</text>
      <circle cx="586" cy="42" r="5" fill="${accent}"></circle>
    </svg>
  `;
}

function radarPanel() {
  const sectors = [
    ["高端制造", 82, "+1.8%"],
    ["人工智能", 71, "+1.1%"],
    ["红利资产", 58, "+0.4%"],
    ["消费修复", 43, "-0.2%"]
  ];
  return `
    <aside class="radar-panel">
      <div class="radar-head">
        <p class="section-kicker">Market radar</p>
        <h2>市场观察雷达</h2>
        <p>样例热度指数，不代表实时行情</p>
      </div>
      <div class="sector-list">
        ${sectors
          .map(
            ([name, strength, value]) => `
              <div class="sector-row">
                <div class="sector-row-top"><span>${name}</span><span>${value}</span></div>
                <div class="sector-bar"><span style="width:${strength}%"></span></div>
              </div>
            `
          )
          .join("")}
      </div>
      <div class="radar-foot">
        <span>数据口径：编辑部样例</span>
        <a href="/articles?category=industry">查看产业线索 →</a>
      </div>
    </aside>
  `;
}

function editorialSideNote() {
  return `
    <aside class="side-note">
      <p class="eyebrow">Editor's notebook</p>
      <h3>本周观察手记</h3>
      <p>看盈利，不只看增速；看主题，不只看热度。先写下判断成立需要的证据，再决定是否要把注意力留给它。</p>
      <div class="hot-tags" aria-label="热门标签">
        <a href="/articles?q=现金流">现金流</a>
        <a href="/articles?q=估值">估值</a>
        <a href="/articles?q=产业">产业验证</a>
        <a href="/articles?q=红利">红利</a>
        <a href="/articles?q=财报">财报</a>
      </div>
    </aside>
  `;
}

function videoFeatureCard(video, featured) {
  const cover = ["strategy", "industry", "company"].includes(video.cover) ? video.cover : "strategy";
  return `
    <article class="video-card ${cover}">
      <button class="play-button" type="button" data-action="open-video" data-video-id="${escapeHtml(video.id)}" aria-label="播放：${escapeHtml(video.title)}">${icons.play}</button>
      <div class="video-card-content">
        <span class="video-type">解盘视频 · ${video.duration ? `${Math.ceil(video.duration / 60)} MIN` : "NEW"}</span>
        <h${featured ? "2" : "3"}>${escapeHtml(video.title)}</h${featured ? "2" : "3"}>
        <p>${escapeHtml(video.summary)}</p>
        <div class="video-meta">
          <span>${formatDate(video.published_at)}</span>
          <span>${escapeHtml(video.keyword || "市场观察")}</span>
        </div>
      </div>
    </article>
  `;
}

function articlesPage() {
  const params = new URLSearchParams(location.search);
  const selected = params.get("category") || "all";
  const query = (params.get("q") || "").trim();
  const page = Math.max(1, Number(params.get("page") || 1));
  const pageSize = 12;
  const filtered = articles.filter((article) => {
    const categoryMatch = selected === "all" || article.category === selected;
    const haystack = `${article.title} ${article.excerpt} ${article.tags.join(" ")}`;
    return categoryMatch && (!query || haystack.toLowerCase().includes(query.toLowerCase()));
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const title = query ? `搜索“${escapeHtml(query)}”` : selected === "all" ? "市场资讯" : getCategory(selected).name;

  return `
    <section class="page-hero">
      <div class="container page-hero-grid">
        <div>
          <p class="eyebrow">Editorial archive</p>
          <h1>${title}</h1>
          <p>${query ? `共找到 ${filtered.length} 篇相关样例资讯。` : "用产业、公司与市场的交叉视角，理解价格背后的经营变化。所有内容均标注为样例，正式发布前应替换为自有原创内容。"}</p>
        </div>
        <div class="page-hero-stat">
          <div class="stat-box"><strong>${articles.length}</strong><span>样例资讯</span></div>
          <div class="stat-box"><strong>${categories.length}</strong><span>内容栏目</span></div>
          <div class="stat-box"><strong>50</strong><span>观察线索</span></div>
          <div class="stat-box"><strong>1</strong><span>理性阅读</span></div>
        </div>
      </div>
    </section>
    <div class="container">
      <div class="filter-bar">
        <div class="filter-tabs" aria-label="资讯分类">
          <a class="filter-tab ${selected === "all" ? "active" : ""}" href="/articles">全部</a>
          ${categories
            .map(
              (category) =>
                `<a class="filter-tab ${selected === category.id ? "active" : ""}" href="/articles?category=${category.id}">${category.name}</a>`
            )
            .join("")}
        </div>
        <form class="search-field" data-form="article-search">
          <input name="q" value="${escapeHtml(query)}" placeholder="搜索标题、标签或关键词" aria-label="搜索资讯" />
          ${icons.search}
        </form>
      </div>
      ${
        paged.length
          ? `<div class="article-list-grid">${paged.map((item) => articleCard(item, true)).join("")}</div>`
          : `<div class="empty-state"><h3>没有找到匹配内容</h3><p>换一个关键词或分类试试。</p><a class="button secondary" href="/articles">返回全部资讯</a></div>`
      }
      ${
        totalPages > 1
          ? `<div class="pagination">${Array.from({ length: totalPages }, (_, index) => {
              const pageNo = index + 1;
              const nextParams = new URLSearchParams(location.search);
              nextParams.set("page", pageNo);
              return `<a class="page-number ${pageNo === safePage ? "active" : ""}" href="/articles?${nextParams.toString()}">${pageNo}</a>`;
            }).join("")}</div>`
          : ""
      }
    </div>
  `;
}

function articlePage(slug) {
  const article = getArticle(slug);
  if (!article) return notFoundPage();
  const category = getCategory(article.category);
  const related = articles.filter((item) => item.category === article.category && item.id !== article.id).slice(0, 3);
  const fallbackRelated = articles.filter((item) => item.id !== article.id && !related.includes(item)).slice(0, 3 - related.length);
  const sideArticles = [...related, ...fallbackRelated];

  return `
    <article class="container article-page">
      <nav class="breadcrumb" aria-label="面包屑">
        <a href="/">首页</a><span>/</span><a href="/articles?category=${article.category}">${escapeHtml(category.name)}</a><span>/</span><span>正文</span>
      </nav>
      <div class="article-layout">
        <div>
          <header class="article-header">
            <span class="category-tag" style="color:${category.color}">${escapeHtml(category.name)} · ${escapeHtml(category.short)}观察</span>
            <h1>${escapeHtml(article.title)}</h1>
            <p class="article-deck">${escapeHtml(article.excerpt)}</p>
            <div class="article-byline">
              <div class="author-line">
                <span class="author-avatar">${escapeHtml(article.author.slice(0, 1))}</span>
                <span><strong>${escapeHtml(article.author)}</strong>${formatDate(article.publishedAt, true)}</span>
              </div>
              <span>${article.readMinutes} 分钟阅读 · 样例内容</span>
            </div>
          </header>
          <figure class="article-hero">
            ${coverSvg(article)}
            <figcaption class="article-hero-caption">
              <span>${escapeHtml(category.name)}主题视觉 · 华股观澜编辑部</span>
              <span>SAMPLE / 非实时数据</span>
            </figcaption>
          </figure>
          <div class="article-body">
            <p class="body-lead">${escapeHtml(article.excerpt)}</p>
            <h2>核心观察</h2>
            <p>${escapeHtml(article.insight)}</p>
            <p>这篇样例研究试图回答两个问题：当前最值得跟踪的经营变量是什么，以及哪些数据变化会让原有假设失效。市场叙事可以很快变化，但现金流、订单与风险预算需要连续验证。</p>
            ${detailFigure(article)}
            <h2>三条验证线索</h2>
            <div class="key-points">
              ${article.keyPoints
                .map(
                  (point, index) => `
                    <div class="key-point">
                      <span class="key-point-number">0${index + 1}</span>
                      <p>${escapeHtml(point)}</p>
                    </div>
                  `
                )
                .join("")}
            </div>
            <p>把三条线索放在同一时间轴上观察，比单独追踪某个高频数据更可靠。若数据之间出现矛盾，应先降低结论强度，再寻找新的验证材料。</p>
            ${article.video ? articleVideoBlock(article) : ""}
            <h2>风险与反证</h2>
            <div class="risk-box">
              <strong>需要持续检查的风险</strong>
              <p>${escapeHtml(article.risk)}</p>
            </div>
            <h2>编辑部结论</h2>
            <p>${escapeHtml(article.conclusion)}</p>
            <div class="article-tags">
              ${article.tags.map((tag) => `<span class="article-tag"># ${escapeHtml(tag)}</span>`).join("")}
            </div>
            <div class="article-disclaimer">本文为网站功能演示用样例内容，发布日期、数据与观点均为虚构或示意，不构成对任何证券、基金或行业的推荐。正式运营前请替换为原创、可授权且经过合规审核的内容。</div>
          </div>
          ${questionForm("article", article.slug, "针对这篇观察继续提问")}
        </div>
        <aside class="article-sidebar">
          <section class="sidebar-block">
            <h2 class="sidebar-title">相关阅读 <span>READ NEXT</span></h2>
            ${sideArticles
              .map(
                (item, index) => `
                  <a class="sidebar-article" href="/article/${item.slug}">
                    <span>0${index + 1}</span>
                    <h4>${escapeHtml(item.title)}</h4>
                  </a>
                `
              )
              .join("")}
          </section>
          <div class="sidebar-ask">
            <h3>把你的问题写下来</h3>
            <p>问题会进入公开问答区。请勿填写证券账户、身份证等敏感信息。</p>
            <a class="button light small" href="/questions">前往提问</a>
          </div>
        </aside>
      </div>
    </article>
  `;
}

function detailFigure(article) {
  const category = getCategory(article.category);
  const accent = category.color;
  const bars = [42, 56, 49, 68, 61, 78, 72, 88];
  const path = "M22 149 L86 132 L150 141 L214 111 L278 121 L342 89 L406 102 L470 65 L534 77 L598 41";
  return `
    <figure class="body-image">
      <svg viewBox="0 0 640 220" role="img" aria-label="样例市场数据趋势图">
        <rect width="640" height="220" fill="#fbf8f1"></rect>
        <g stroke="rgba(23,33,43,.08)">
          <path d="M20 40H620M20 80H620M20 120H620M20 160H620"></path>
        </g>
        <g fill="${accent}" opacity=".18">
          ${bars.map((height, index) => `<rect x="${37 + index * 64}" y="${174 - height}" width="28" height="${height}"></rect>`).join("")}
        </g>
        <path d="${path}" fill="none" stroke="${accent}" stroke-width="3" stroke-linejoin="round"></path>
        <circle cx="598" cy="41" r="5" fill="${accent}"></circle>
        <g fill="#6a7076" font-family="Arial, sans-serif" font-size="9">
          <text x="20" y="196">线索 A</text><text x="148" y="196">线索 B</text><text x="276" y="196">线索 C</text><text x="404" y="196">线索 D</text><text x="532" y="196">验证窗口</text>
        </g>
        <text x="20" y="24" fill="#17212b" font-family="Arial, sans-serif" font-size="10" font-weight="700">${escapeHtml(category.name)} / 观察强度示意</text>
      </svg>
      <figcaption><span>图：样例观察指标结构，不代表真实行情</span><span>HUASTOCK DATA LAB</span></figcaption>
    </figure>
  `;
}

function articleVideoBlock(article) {
  return `
    <div class="article-video">
      <div class="article-video-head">
        <p class="eyebrow" style="color:#e0aa63;margin-bottom:2px">Video companion</p>
        <h3>延伸观看：${escapeHtml(article.title)}</h3>
        <p>动态分镜预览 · 样片内容 · 3分钟</p>
      </div>
      <div class="article-video-placeholder" id="articleVideoStage">
        <button class="play-button" type="button" data-action="play-article-video" data-title="${escapeHtml(article.title)}" data-summary="${escapeHtml(article.excerpt)}" aria-label="播放动态样例视频">${icons.play}</button>
        <span class="video-placeholder-label">点击播放 · 浏览器端动态生成 · 无声样片</span>
      </div>
    </div>
  `;
}

function questionForm(context = "general", articleSlug = "", title = "向编辑部提问") {
  return `
    <section class="question-sheet ${context === "article" ? "article-question-section" : ""}">
      <h2>${escapeHtml(title)}</h2>
      <form class="question-form" data-form="question">
        <input type="hidden" name="context" value="${escapeHtml(context)}" />
        <input type="hidden" name="article_slug" value="${escapeHtml(articleSlug)}" />
        <div class="form-grid">
          <div class="form-field">
            <label for="question-name-${context}">怎么称呼你</label>
            <input id="question-name-${context}" name="name" maxlength="20" placeholder="昵称即可" required />
          </div>
          <div class="form-field">
            <label for="question-contact-${context}">联系方式（可不填）</label>
            <input id="question-contact-${context}" name="contact" maxlength="80" placeholder="邮箱或微信" />
          </div>
          <div class="form-field full">
            <label for="question-body-${context}">你的问题</label>
            <textarea id="question-body-${context}" name="question" minlength="6" maxlength="500" placeholder="请描述你的关注点，不要填写账户、证件等敏感信息。" required></textarea>
          </div>
          <div class="hp-field" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off" /></label></div>
        </div>
        <div class="form-actions" style="margin-top:14px">
          <button class="button primary" type="submit">提交问题</button>
          <span class="form-note">提交即表示同意公开展示问题内容；联系方式不会公开。</span>
        </div>
        <div class="form-message" role="status"></div>
        ${cloudStatus()}
      </form>
    </section>
  `;
}

function cloudStatus() {
  return service.isCloudEnabled
    ? `<span class="cloud-status online">云端存储已连接</span>`
    : `<span class="cloud-status">演示模式：留言仅保存在当前浏览器</span>`;
}

function videosPage() {
  const [feature, ...rest] = seededVideos;
  return `
    <section class="container video-hero">
      <div class="video-hero-inner">
        <span class="video-type">市场视频 · VIDEO FIRST</span>
        <h1>把复杂逻辑，<br />讲成一段听得懂的视频。</h1>
        <p>编辑解盘、关键词动态成片与产业访谈。样例视频由浏览器实时生成，正式视频可由管理员上传到云端后播放。</p>
        <div class="video-hero-actions">
          <button class="button primary" type="button" data-action="open-video" data-video-id="${escapeHtml(feature.id)}">播放今日简报</button>
          <a class="button ghost-light" href="/questions">给视频提一个问题</a>
        </div>
      </div>
    </section>
    <section class="section compact">
      <div class="container">
        <div class="section-head">
          <div>
            <p class="section-kicker">Latest briefings</p>
            <h2 class="section-title">最新解盘</h2>
            <p class="section-subtitle">管理员发布的新视频会在配置 Supabase 后同步出现在这里。</p>
          </div>
          <a class="text-link" href="/admin">进入视频工作台 ${icons.arrow}</a>
        </div>
        <div class="video-grid" id="videoGrid">
          ${[...rest, feature].map((item) => videoTile(item)).join("")}
        </div>
        <div id="cloudVideoMount"></div>
        <div class="admin-tip" style="max-width:660px">
          视频说明：当前样例使用 Canvas 动态画面，不包含 AI 旁白或写实合成画面。真实的文生视频、数字人和高质量配音需要接入付费生成服务；免费 Vercel 静态服务器不负责转码和长期保存视频。
        </div>
      </div>
    </section>
  `;
}

function videoTile(video) {
  const cover = ["strategy", "industry", "company"].includes(video.cover) ? video.cover : "strategy";
  const duration = video.duration ? `${String(Math.floor(video.duration / 60)).padStart(2, "0")}:${String(video.duration % 60).padStart(2, "0")}` : "预览";
  return `
    <article class="video-tile">
      <button class="video-tile-cover ${cover}" type="button" data-action="open-video" data-video-id="${escapeHtml(video.id)}" style="width:100%;border:0" aria-label="播放：${escapeHtml(video.title)}">
        ${videoTileVisual(video)}
        <span class="play-button">${icons.play}</span>
        <span class="video-tile-duration">${duration}</span>
      </button>
      <div class="video-tile-copy">
        <span class="category-tag">视频</span>
        <h3>${escapeHtml(video.title)}</h3>
        <p>${escapeHtml(video.summary)}</p>
        <div class="video-meta"><span>${formatDate(video.published_at)}</span><span>${escapeHtml(video.keyword || "市场观察")}</span></div>
      </div>
    </article>
  `;
}

function videoTileVisual(video) {
  return `
    <svg viewBox="0 0 500 280" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 226 L78 198 L156 214 L234 158 L312 175 L390 112 L500 55 L500 280 L0 280Z" fill="rgba(213,82,63,.25)"></path>
      <path d="M0 226 L78 198 L156 214 L234 158 L312 175 L390 112 L500 55" fill="none" stroke="rgba(255,255,255,.48)" stroke-width="2"></path>
      <circle cx="390" cy="112" r="4" fill="#e8b06b"></circle>
      <text x="25" y="40" fill="rgba(255,255,255,.42)" font-family="Arial,sans-serif" font-size="10" letter-spacing="3">HUASTOCK BRIEFING</text>
      <text x="25" y="65" fill="rgba(255,255,255,.22)" font-family="Georgia,serif" font-size="16">${escapeHtml(video.keyword || "MARKET WATCH")}</text>
    </svg>
  `;
}

function questionsPage() {
  return `
    <section class="page-hero">
      <div class="container page-hero-grid">
        <div>
          <p class="eyebrow">Reader questions</p>
          <h1>把疑问留下，<br />和更多读者一起思考。</h1>
          <p>关于市场、文章和视频的问题都可以提交。请聚焦方法与事实，避免询问个股买卖点。公开内容由编辑部审核后展示。</p>
        </div>
        <div class="page-hero-stat">
          <div class="stat-box"><strong>24h</strong><span>目标响应时间</span></div>
          <div class="stat-box"><strong>公开</strong><span>问答沉淀</span></div>
          <div class="stat-box"><strong>0</strong><span>付费门槛</span></div>
          <div class="stat-box"><strong>1</strong><span>共同规则：理性</span></div>
        </div>
      </div>
    </section>
    <section class="container questions-layout">
      <div>
        <div class="section-head">
          <div>
            <p class="section-kicker">Community</p>
            <h2 class="section-title">正在讨论</h2>
            <p class="section-subtitle">公开问答包含编辑部精选与读者新问题。</p>
          </div>
        </div>
        <div class="question-list" id="questionList">
          ${[...sampleQuestions, ...readLocalQuestions()].map(questionCard).join("")}
        </div>
      </div>
      <aside class="ask-card">
        <p class="eyebrow">Ask the desk</p>
        <h2>向编辑部提问</h2>
        <p>提交后，问题进入审核队列。如需私下回复，请留下邮箱。</p>
        ${questionForm("general", "", "").replace('<section class="question-sheet ">', '<div class="question-sheet" style="border:0;padding:0;margin:0">').replace("</section>", "</div>")}
      </aside>
    </section>
  `;
}

function questionCard(question) {
  const name = escapeHtml(question.name || "匿名读者");
  return `
    <article class="question-card">
      <div class="question-card-head">
        <span class="question-person"><span class="question-avatar">${escapeHtml(name.slice(0, 1))}</span>${name}</span>
        <span>${formatRelativeDate(question.created_at)}${question.demo ? " · 示例" : ""}</span>
      </div>
      <h3>${escapeHtml(question.question)}</h3>
      ${question.answer ? `<div class="question-reply"><strong>编辑部回复</strong><p>${escapeHtml(question.answer)}</p></div>` : `<p>问题已提交，等待编辑部整理回复。</p>`}
    </article>
  `;
}

function readLocalQuestions() {
  try {
    return JSON.parse(localStorage.getItem("huastock_local_questions") || "[]");
  } catch {
    return [];
  }
}

function contactPage() {
  return `
    <section class="page-hero">
      <div class="container page-hero-grid">
        <div>
          <p class="eyebrow">Contact us</p>
          <h1>认真阅读，<br />也欢迎认真对话。</h1>
          <p>内容合作、数据授权、站点问题或普通反馈，都可以通过下面的渠道联系。当前联系方式为演示信息，请在正式上线前替换。</p>
        </div>
        <div class="page-hero-stat">
          <div class="stat-box"><strong>媒体</strong><span>内容与采访</span></div>
          <div class="stat-box"><strong>数据</strong><span>合作与授权</span></div>
          <div class="stat-box"><strong>读者</strong><span>反馈与提问</span></div>
          <div class="stat-box"><strong>合规</strong><span>风险与隐私</span></div>
        </div>
      </div>
    </section>
    <section class="container contact-grid">
      <div class="contact-intro">
        <p class="eyebrow">Open line</p>
        <h2>找到合适的<br />对话方式。</h2>
        <p>我们会优先处理具体、可验证的信息。商业合作请在邮件中说明主体、内容范围和时间安排。</p>
        <div class="contact-methods">
          <div class="contact-method"><span class="contact-method-icon">@</span><div><strong>电子邮箱</strong><span>${escapeHtml(config.contactEmail)}</span></div></div>
          <div class="contact-method"><span class="contact-method-icon">T</span><div><strong>联系电话</strong><span>${escapeHtml(config.contactPhone)}</span></div></div>
          <div class="contact-method"><span class="contact-method-icon">A</span><div><strong>编辑部地址</strong><span>${escapeHtml(config.contactAddress)}</span></div></div>
        </div>
      </div>
      <div class="contact-form-panel">
        <h2>发送一条消息</h2>
        <p>表单会写入站内联系记录。配置云端后，管理员可在 Supabase 后台查看。</p>
        <form class="contact-form" data-form="contact">
          <div class="form-grid">
            <div class="form-field">
              <label for="contact-name">姓名 / 机构</label>
              <input id="contact-name" name="name" maxlength="80" required />
            </div>
            <div class="form-field">
              <label for="contact-email">联系邮箱</label>
              <input id="contact-email" name="email" type="email" maxlength="120" required />
            </div>
            <div class="form-field">
              <label for="contact-phone">手机 / 微信（可选）</label>
              <input id="contact-phone" name="phone" maxlength="80" />
            </div>
            <div class="form-field">
              <label for="contact-topic">联系类型</label>
              <select id="contact-topic" name="topic">
                <option>内容合作</option>
                <option>数据与授权</option>
                <option>读者反馈</option>
                <option>站点问题</option>
                <option>其他</option>
              </select>
            </div>
            <div class="form-field full">
              <label for="contact-message">消息内容</label>
              <textarea id="contact-message" name="message" minlength="6" maxlength="1000" required></textarea>
            </div>
            <div class="hp-field" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off" /></label></div>
          </div>
          <div class="form-actions" style="margin-top:14px">
            <button class="button primary" type="submit">发送消息</button>
          </div>
          <div class="form-message" role="status"></div>
          ${cloudStatus()}
        </form>
      </div>
    </section>
    <section class="section compact" id="disclaimer">
      <div class="container">
        <div class="newsletter">
          <div>
            <p class="section-kicker">Editorial principles</p>
            <h2>内容原则</h2>
            <p>事实可追溯、观点有边界、风险可识别。样例站正式运营前，应完成原创内容授权、数据来源授权、隐私政策与必要的互联网信息服务备案。</p>
          </div>
          <div id="editorial">
            <p><strong>风险提示</strong><br />本网站内容不构成投资建议，不承诺收益，不提供代客理财服务。</p>
            <p id="privacy"><strong>隐私说明</strong><br />读者联系方式不公开，仅在回复问题和处理联系请求时使用。</p>
          </div>
        </div>
      </div>
    </section>
  `;
}

function cloudAdminLogin() {
  if (!service.isCloudEnabled) return "";
  return `
    <form class="admin-panel" data-form="admin-login" style="padding:0;border:0">
      <div class="form-grid">
        <div class="form-field full"><label for="admin-email">管理员邮箱</label><input id="admin-email" name="email" type="email" required /></div>
        <div class="form-field full"><label for="admin-password">密码</label><input id="admin-password" name="password" type="password" required /></div>
      </div>
      <div class="form-actions" style="margin-top:15px"><button class="button primary" type="submit">登录云端管理台</button></div>
      <div class="form-message" role="status"></div>
    </form>
    <div style="height:1px;background:var(--line);margin:24px 0"></div>
  `;
}

function adminPage() {
  const cloudSession = Boolean(service.session?.access_token);
  const localSession = sessionStorage.getItem("huastock_demo_admin") === "1";
  if (!cloudSession && !localSession) {
    return `
      <section class="container admin-page">
        <div class="admin-lock">
          <p class="eyebrow">Editorial console</p>
          <h1>内容管理台</h1>
          <p>${service.isCloudEnabled ? "管理员登录后可生成、导出、上传并发布解盘视频。" : "当前尚未配置 Supabase。先进入本地演示台体验生成与预览；配置后才可跨设备发布。"}</p>
          ${cloudAdminLogin()}
          <form data-form="local-admin-login">
            <div class="form-field">
              <label for="demo-pin">本地演示口令</label>
              <input id="demo-pin" name="pin" type="password" placeholder="输入演示口令" required />
            </div>
            <div class="form-actions" style="margin-top:12px">
              <button class="button secondary" type="submit">进入本地演示台</button>
              <span class="form-note">默认口令：20261127，仅用于本地生成与预览，不具备云端发布权限。</span>
            </div>
            <div class="form-message" role="status"></div>
          </form>
        </div>
      </section>
    `;
  }

  return `
    <section class="container admin-page">
      <div class="admin-topbar">
        <div>
          <h1>视频发布工作台</h1>
          <p>${cloudSession ? `云端管理员模式 · ${escapeHtml(service.session?.user?.email || "")}` : "本地演示模式 · 发布记录仅保存在当前浏览器"}</p>
        </div>
        <div class="video-actions" style="margin:0">
          <a class="button ghost-light small" href="/videos">查看视频页</a>
          <button class="button ghost-light small" type="button" data-action="admin-logout">退出</button>
        </div>
      </div>
      <div class="admin-workspace">
        <div class="admin-panel">
          <p class="eyebrow">Keyword to video</p>
          <h2>关键词生成动态解盘样片</h2>
          <p>输入关键词与核心观点，系统生成四段式分镜，并在浏览器中导出 WebM。样片包含动态图表和字幕，不包含 AI 配音或写实生成画面。</p>
          <div class="ai-brief-form">
            <div class="ai-input-row">
              <input id="videoKeyword" placeholder="例如：缩量震荡、高端制造出海、财报季复盘" value="缩量震荡" maxlength="30" />
              <button class="button primary" type="button" data-action="generate-script">生成分镜</button>
            </div>
            <div class="form-field">
              <label for="videoNotes">核心观点 / 补充资料（可选）</label>
              <textarea id="videoNotes" rows="3" placeholder="写下一句话观点，生成器会把它放进封面与分镜。" style="min-height:85px"></textarea>
            </div>
          </div>
          <div class="canvas-wrap" style="margin-top:18px">
            <canvas id="aiVideoCanvas" aria-label="AI视频分镜预览"></canvas>
          </div>
          <div class="video-actions">
            <button class="button primary small" id="recordVideoBtn" type="button" data-action="record-video">生成视频（16秒）</button>
            <button class="button secondary small" id="downloadVideoBtn" type="button" data-action="download-video" disabled>下载 WebM</button>
            <span class="form-note" id="videoRecordStatus">可先预览脚本，再生成可上传的视频文件。</span>
          </div>
          <div class="record-progress" id="recordProgress"><span></span></div>
          <div class="storyboard" id="storyboard"></div>
        </div>
        <div class="admin-panel">
          <p class="eyebrow">Publish</p>
          <h2>发布到视频频道</h2>
          <p>${cloudSession ? "填写信息后，可上传当前生成的 WebM，或直接填写可播放的视频地址。" : "本地模式只做功能测试；生成的 Blob 地址在刷新后会失效。"}</p>
          <form class="admin-panel" data-form="publish-video" style="padding:0;border:0">
            <div class="form-grid">
              <div class="form-field full"><label for="publish-title">视频标题</label><input id="publish-title" name="title" maxlength="100" required /></div>
              <div class="form-field full"><label for="publish-summary">视频简介</label><textarea id="publish-summary" name="summary" maxlength="300" style="min-height:82px" required></textarea></div>
              <div class="form-field"><label for="publish-keyword">关键词</label><input id="publish-keyword" name="keyword" maxlength="40" /></div>
              <div class="form-field"><label for="publish-cover">封面分类</label><select id="publish-cover" name="cover"><option value="strategy">市场策略</option><option value="industry">产业观察</option><option value="company">公司研究</option></select></div>
              <div class="form-field full"><label for="publish-url">视频地址（MP4/WebM 直链）</label><input id="publish-url" name="video_url" type="url" placeholder="https://..." /></div>
              <div class="form-field full"><label for="publish-file">或上传视频文件（云端模式）</label><input id="publish-file" name="video_file" type="file" accept="video/mp4,video/webm" /></div>
            </div>
            <div class="form-actions" style="margin-top:15px"><button class="button primary" type="submit">发布视频</button></div>
            <div class="form-message" role="status"></div>
          </form>
          <div class="admin-tip">免费部署限制：Vercel 适合托管前端页面；Supabase 免费层提供数据库与对象存储，但有容量和流量额度。大视频建议使用 Cloudflare R2、Mux 或 Bunny Stream 等视频存储与转码服务。</div>
          <h2 style="font-size:18px;margin-top:25px">本地发布记录</h2>
          <div class="video-admin-list">${localAdminVideos().map((video) => `<div class="video-admin-item"><strong>${escapeHtml(video.title)}</strong><span>${formatDate(video.published_at)} · ${escapeHtml(video.status || "本地")}</span></div>`).join("") || "<span style='font-size:10px;color:var(--muted)'>还没有记录</span>"}</div>
        </div>
      </div>
    </section>
  `;
}

function setupAdmin() {
  const canvas = document.querySelector("#aiVideoCanvas");
  if (!canvas) return;
  adminLab = new VideoLab(canvas, ({ storyboard, blobUrl, activeFrame, progress }) => {
    if (storyboard) {
      const storyboardEl = document.querySelector("#storyboard");
      if (storyboardEl) {
        storyboardEl.innerHTML = storyboard.frames
          .map(
            (frame, index) => `
              <div class="storyboard-frame ${activeFrame === index ? "active" : ""}">
                <span>0${index + 1}</span>
                <div><h3>${escapeHtml(frame.title)}</h3><p>${escapeHtml(frame.body.replaceAll("\n", " "))}</p></div>
              </div>
            `
          )
          .join("");
      }
      const titleInput = document.querySelector("#publish-title");
      if (titleInput && !titleInput.value) titleInput.value = storyboard.title;
      const keywordInput = document.querySelector("#publish-keyword");
      if (keywordInput && !keywordInput.value) keywordInput.value = storyboard.keyword;
      const summaryInput = document.querySelector("#publish-summary");
      if (summaryInput && !summaryInput.value) summaryInput.value = storyboard.frames[0].body;
    }
    const download = document.querySelector("#downloadVideoBtn");
    if (download) download.disabled = !blobUrl;
    if (typeof progress === "number") {
      const bar = document.querySelector("#recordProgress span");
      if (bar) bar.style.width = `${Math.round(progress * 100)}%`;
    }
  });
  adminLab.generate("缩量震荡", "先看量能是否配合行业扩散，再判断震荡属于等待还是撤退。");
  const status = document.querySelector("#videoRecordStatus");
  if (status && !window.MediaRecorder) status.textContent = "当前浏览器不支持 MediaRecorder，可预览分镜但不能生成视频。";
}

function localAdminVideos() {
  try {
    return JSON.parse(localStorage.getItem("huastock_local_admin_videos") || "[]");
  } catch {
    return [];
  }
}

function notFoundPage() {
  return `
    <section class="container not-found">
      <span>404</span>
      <h1>这一页没有找到</h1>
      <p>可能是链接已经变更，或者这是一条指向样例内容的测试链接。</p>
      <a class="button primary" href="/">返回首页</a>
    </section>
  `;
}

function openVideoModal(id) {
  const allVideos = [...seededVideos, ...localAdminVideos()];
  const video = allVideos.find((item) => String(item.id) === String(id));
  if (!video) {
    showToast("该视频暂时无法播放", true);
    return;
  }
  closeVideoModal();
  const wrapper = document.createElement("div");
  wrapper.className = "video-modal";
  wrapper.dataset.modal = "video";
  wrapper.innerHTML = `
    <div class="video-modal-panel" role="dialog" aria-modal="true" aria-label="${escapeHtml(video.title)}">
      <button class="icon-btn video-modal-close" type="button" data-action="close-modal" aria-label="关闭">${icons.close}</button>
      <div id="videoModalPlayer"></div>
      <div class="video-modal-body">
        <h2>${escapeHtml(video.title)}</h2>
        <p>${escapeHtml(video.summary)} · ${formatDate(video.published_at)} · 样例视频</p>
      </div>
    </div>
  `;
  document.body.appendChild(wrapper);
  document.body.classList.add("no-scroll");
  const player = wrapper.querySelector("#videoModalPlayer");
  const videoUrl = safeUrl(video.video_url);
  if (videoUrl) {
    player.innerHTML = `<video src="${escapeHtml(videoUrl)}" controls autoplay playsinline></video>`;
  } else {
    player.innerHTML = `<canvas id="modalVideoCanvas" style="width:100%;height:auto;background:#071b2c"></canvas>`;
    const canvas = player.querySelector("canvas");
    const lab = new VideoLab(canvas);
    lab.generate(video.keyword || "市场观察", video.summary);
    playCanvasPreview(lab, 18);
    currentModalCleanup = () => {
      clearInterval(previewTimer);
      if (video.blobUrl?.startsWith("blob:")) URL.revokeObjectURL(video.blobUrl);
    };
  }
  wrapper.querySelector("[data-action='close-modal']").focus();
}

function closeVideoModal() {
  currentModalCleanup();
  currentModalCleanup = () => {};
  document.querySelector("[data-modal='video']")?.remove();
  document.body.classList.remove("no-scroll");
}

function playCanvasPreview(lab, seconds = 16) {
  clearInterval(previewTimer);
  if (!lab.storyboard) return;
  const start = performance.now();
  const total = seconds * 1000;
  const frameMs = total / lab.storyboard.frames.length;
  previewTimer = window.setInterval(() => {
    const elapsed = performance.now() - start;
    if (elapsed >= total) {
      lab.drawFrame(lab.storyboard.frames.length - 1, 1);
      clearInterval(previewTimer);
      return;
    }
    const index = Math.min(lab.storyboard.frames.length - 1, Math.floor(elapsed / frameMs));
    const local = (elapsed % frameMs) / frameMs;
    lab.drawFrame(index, Math.max(0.08, local));
  }, 40);
}

function playArticleVideo(button) {
  const stage = button.closest("#articleVideoStage");
  if (!stage) return;
  stage.innerHTML = `<canvas id="inlineVideoCanvas" style="width:100%;height:auto;background:#071b2c"></canvas><span class="video-placeholder-label">动态预览 · 样片内容</span>`;
  const lab = new VideoLab(stage.querySelector("canvas"));
  lab.generate(button.dataset.title, button.dataset.summary);
  playCanvasPreview(lab, 18);
}

async function loadCloudVideos() {
  if (!service.isCloudEnabled) return;
  try {
    const cloudVideos = await service.listVideos();
    const mount = document.querySelector("#cloudVideoMount");
    if (!mount || !cloudVideos?.length) return;
    mount.innerHTML = `
      <div class="section-head" style="margin-top:48px">
        <div><p class="section-kicker">Cloud published</p><h2 class="section-title">云端发布</h2><p class="section-subtitle">管理员通过 Supabase 发布的最新视频。</p></div>
      </div>
      <div class="video-grid">${cloudVideos.map(videoTile).join("")}</div>
    `;
    window.__huastockCloudVideos = cloudVideos;
  } catch (error) {
    console.warn("Cloud videos unavailable:", error.message);
  }
}

async function loadCloudQuestions() {
  if (!service.isCloudEnabled) return;
  try {
    const cloudQuestions = await service.listQuestions();
    const list = document.querySelector("#questionList");
    if (!list || !cloudQuestions?.length) return;
    list.insertAdjacentHTML(
      "afterbegin",
      cloudQuestions.slice(0, 30).map((item) => questionCard(item)).join("")
    );
  } catch (error) {
    console.warn("Cloud questions unavailable:", error.message);
  }
}

function openVideoById(id) {
  const cloud = window.__huastockCloudVideos || [];
  const previous = seededVideos;
  if (cloud.some((item) => String(item.id) === String(id))) {
    seededVideos.push(...cloud.filter((item) => !seededVideos.some((seed) => String(seed.id) === String(item.id))));
  }
  openVideoModal(id);
  seededVideos.splice(previous.length);
}

async function handleSubmit(event) {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const type = form.dataset.form;
  const data = Object.fromEntries(new FormData(form));
  if (data.website) {
    showToast("提交未完成");
    return;
  }
  const message = form.querySelector(".form-message");

  if (type === "subscribe") {
    showToast("订阅功能演示完成。正式上线时请连接邮件服务。");
    form.reset();
    return;
  }

  if (type === "article-search") {
    const params = new URLSearchParams(location.search);
    if (data.q?.trim()) params.set("q", data.q.trim());
    else params.delete("q");
    params.delete("page");
    navigate(`/articles${params.toString() ? `?${params}` : ""}`);
    return;
  }

  if (type === "question") {
    if (!data.question?.trim() || String(data.question).trim().length < 6) {
      setFormMessage(message, "问题至少需要 6 个字。", "error");
      return;
    }
    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "提交中…";
    try {
      const result = await service.submitQuestion({
        name: data.name?.trim() || "匿名读者",
        contact: data.contact?.trim() || null,
        question: data.question.trim(),
        article_slug: data.article_slug || null
      });
      setFormMessage(
        message,
        result.local
          ? "问题已保存到当前浏览器。配置 Supabase 后才会公开同步给其他用户。"
          : "问题已提交，编辑部审核后会公开展示。",
        "success"
      );
      form.reset();
      if (location.pathname === "/questions") {
        const list = document.querySelector("#questionList");
        if (list) list.insertAdjacentHTML("afterbegin", questionCard(readLocalQuestions()[0] || {
          name: data.name,
          question: data.question,
          created_at: new Date().toISOString(),
          answer: ""
        }));
      }
    } catch (error) {
      setFormMessage(message, `提交失败：${error.message}`, "error");
    } finally {
      button.disabled = false;
      button.textContent = "提交问题";
    }
    return;
  }

  if (type === "contact") {
    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "发送中…";
    try {
      const result = await service.submitContact({
        name: data.name?.trim(),
        email: data.email?.trim(),
        phone: data.phone?.trim() || null,
        topic: data.topic,
        message: data.message?.trim()
      });
      setFormMessage(
        message,
        result.local
          ? "消息已保存在当前浏览器。配置 Supabase 后才会同步给管理员。"
          : "消息已发送，我们会尽快与你联系。",
        "success"
      );
      form.reset();
    } catch (error) {
      setFormMessage(message, `发送失败：${error.message}`, "error");
    } finally {
      button.disabled = false;
      button.textContent = "发送消息";
    }
    return;
  }

  if (type === "admin-login") {
    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "登录中…";
    try {
      await service.signIn(data.email, data.password);
      render();
    } catch (error) {
      setFormMessage(message, `登录失败：${error.message}`, "error");
      button.disabled = false;
      button.textContent = "登录云端管理台";
    }
    return;
  }

  if (type === "local-admin-login") {
    if (data.pin === config.demoAdminPin) {
      sessionStorage.setItem("huastock_demo_admin", "1");
      render();
    } else {
      setFormMessage(message, "演示口令不正确。", "error");
    }
    return;
  }

  if (type === "publish-video") {
    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.textContent = "发布中…";
    try {
      let videoUrl = safeUrl(data.video_url);
      const uploadedFile = form.querySelector("input[type='file']")?.files?.[0];
      const cloudSession = Boolean(service.session?.access_token);
      if (cloudSession && uploadedFile) {
        videoUrl = await service.uploadVideo(uploadedFile);
      } else if (cloudSession && !videoUrl && adminLab?.blob) {
        const generatedFile = new File([adminLab.blob], `generated-${Date.now()}.webm`, { type: "video/webm" });
        videoUrl = await service.uploadVideo(generatedFile);
      }
      if (!videoUrl && !(cloudSession && adminLab?.blob)) {
        throw new Error("请填写视频地址、选择视频文件，或先在左侧生成视频");
      }
      if (cloudSession) {
        await service.createVideo({
          title: data.title.trim(),
          summary: data.summary.trim(),
          keyword: data.keyword?.trim(),
          video_url: videoUrl,
          cover: data.cover,
          duration: 16
        });
        setFormMessage(message, "视频已发布到云端视频频道。", "success");
      } else {
        const localVideos = localAdminVideos();
        localVideos.unshift({
          id: `local-${Date.now()}`,
          title: data.title.trim(),
          summary: data.summary.trim(),
          keyword: data.keyword?.trim(),
          video_url: videoUrl || adminLab?.blobUrl || "",
          blobs: "",
          cover: data.cover,
          duration: 16,
          published_at: new Date().toISOString(),
          status: "本地演示"
        });
        localStorage.setItem("huastock_local_admin_videos", JSON.stringify(localVideos.slice(0, 12)));
        setFormMessage(message, "本地发布记录已保存。配置 Supabase 后才能跨设备公开显示。", "success");
        render();
      }
    } catch (error) {
      setFormMessage(message, `发布失败：${error.message}`, "error");
    } finally {
      const activeButton = document.querySelector("form[data-form='publish-video'] button[type='submit']");
      if (activeButton) {
        activeButton.disabled = false;
        activeButton.textContent = "发布视频";
      }
    }
  }
}

function setFormMessage(element, text, type) {
  if (!element) {
    showToast(text, type === "error");
    return;
  }
  element.textContent = text;
  element.className = `form-message ${type} show`;
}

function showToast(text, error = false) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = `toast ${error ? "error" : ""}`;
  toast.textContent = text;
  document.body.appendChild(toast);
  window.setTimeout(() => toast.remove(), 3600);
}

function cleanupDynamicContent() {
  clearInterval(previewTimer);
  closeVideoModal();
  adminLab = null;
}

function setPageMeta(path, route) {
  let title = `${config.siteName}｜A股观察与理性叙事`;
  let description = "华股观澜：聚焦A股市场、产业趋势与投资方法的财经观察站。";
  if (path === "/articles") {
    title = `市场资讯｜${config.siteName}`;
    description = "市场策略、公司研究、产业观察与投资方法。";
  } else if (route[0] === "article" && route[1]) {
    const article = getArticle(route[1]);
    if (article) {
      title = `${article.title}｜${config.siteName}`;
      description = article.excerpt;
    }
  } else if (path === "/videos") {
    title = `解盘视频｜${config.siteName}`;
    description = "A股市场视频简报、产业观察与关键词动态成片。";
  } else if (path === "/questions") {
    title = `读者问答｜${config.siteName}`;
    description = "向华股观澜编辑部提交问题，与读者一起讨论市场与产业。";
  } else if (path === "/contact") {
    title = `联系我们｜${config.siteName}`;
    description = "内容合作、数据授权、读者反馈与联系华股观澜。";
  } else if (path === "/admin") {
    title = `内容管理｜${config.siteName}`;
  }
  document.title = title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  document.querySelector('meta[property="og:title"]')?.setAttribute("content", title);
}

document.addEventListener("click", async (event) => {
  const anchor = event.target.closest("a");
  if (anchor) {
    const href = anchor.getAttribute("href");
    if (href && href.startsWith("/") && !anchor.hasAttribute("download") && anchor.target !== "_blank") {
      event.preventDefault();
      navigate(href);
      return;
    }
  }

  const actionElement = event.target.closest("[data-action]");
  if (!actionElement) return;
  const action = actionElement.dataset.action;
  if (action === "toggle-menu") {
    const nav = document.querySelector("#mainNav");
    const open = nav?.classList.toggle("open");
    actionElement.setAttribute("aria-expanded", String(Boolean(open)));
  }
  if (action === "show-contact") {
    showToast(`联系邮箱：${config.contactEmail}`);
  }
  if (action === "open-video") {
    openVideoById(actionElement.dataset.videoId);
  }
  if (action === "close-modal") {
    closeVideoModal();
  }
  if (action === "play-article-video") {
    playArticleVideo(actionElement);
  }
  if (action === "admin-logout") {
    service.signOut();
    sessionStorage.removeItem("huastock_demo_admin");
    render();
  }
  if (action === "generate-script") {
    if (!adminLab) return;
    const keyword = document.querySelector("#videoKeyword")?.value.trim();
    const notes = document.querySelector("#videoNotes")?.value.trim();
    if (!keyword) {
      showToast("请先输入一个关键词", true);
      return;
    }
    adminLab.generate(keyword, notes);
    const titleInput = document.querySelector("#publish-title");
    const summaryInput = document.querySelector("#publish-summary");
    const keywordInput = document.querySelector("#publish-keyword");
    if (titleInput) titleInput.value = adminLab.storyboard.title;
    if (summaryInput) summaryInput.value = adminLab.storyboard.frames[0].body;
    if (keywordInput) keywordInput.value = keyword;
    const download = document.querySelector("#downloadVideoBtn");
    if (download) download.disabled = true;
    const status = document.querySelector("#videoRecordStatus");
    if (status) status.textContent = "分镜已更新，可生成 16 秒视频。";
  }
  if (action === "record-video") {
    if (!adminLab) return;
    const button = actionElement;
    const status = document.querySelector("#videoRecordStatus");
    const progress = document.querySelector("#recordProgress");
    button.disabled = true;
    button.textContent = "正在生成…";
    progress?.classList.add("show");
    if (status) status.textContent = "正在逐帧生成，请保持页面可见。生成期间不要刷新页面。";
    try {
      await adminLab.record(16);
      if (status) status.textContent = "视频生成完成。可下载，或在上传后发布到云端。";
    } catch (error) {
      if (status) status.textContent = `生成失败：${error.message}`;
      showToast(error.message, true);
    } finally {
      button.disabled = false;
      button.textContent = "重新生成视频";
    }
  }
  if (action === "download-video") {
    if (!adminLab?.download()) showToast("请先生成视频", true);
  }
});

document.addEventListener("submit", handleSubmit);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeVideoModal();
});

window.addEventListener("popstate", render);

const initialPath = parseRoute();
setPageMeta(initialPath.path, initialPath.route);
render();

