import { CATEGORIES } from "../data/categories.mjs";
import { sortedVideos } from "../data/videos.mjs";
import { fmtDateTime, secHead, shell } from "./layout.mjs";
import { videoCard } from "./pages.mjs";
import { faqLd, renderLd, videoListLd } from "./jsonld.mjs";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function videosPage() {
  const content = `<div class="wrap">
    <div class="page-head"><h1>视频解盘</h1><span class="desc">每日收盘点评、周度策略与 AI 关键词成片</span></div>
    <section class="section">
      ${secHead("最新上线", "LATEST", "")}
      <div class="video-grid" style="grid-template-columns:repeat(3,1fr)">${sortedVideos().map(videoCard).join("")}</div>
    </section>
    <section class="section">
      ${secHead("栏目说明", "ABOUT", "")}
      <div class="channel-list"><div class="ch-item" style="display:block">
        <p style="font-size:15px;line-height:2;color:var(--ink-2)">「视频解盘」栏目由华股网视频部制作，包含三类内容：一、每日收盘解盘（实拍或录屏）；二、周度与月度策略快评；三、AI 关键词成片——由编辑输入关键词，系统自动生成分镜脚本与解说，渲染为可在浏览器播放的视频。<b>管理员</b>可在<a href="/admin">后台</a>发布外链视频（哔哩哔哩 / YouTube）或使用 AI 视频工作室生成新片。</p>
      </div></div>
    </section>
  </div>`;
  return shell({
    title: "视频解盘", path: "/videos", nav: "videos", content,
    desc: "华股网视频解盘栏目：收盘点评、策略快评与AI关键词成片。",
    jsonLd: renderLd(videoListLd(sortedVideos()))
  });
}

export function qaPage(questions) {
  const answered = questions.filter((q) => q.status === "answered");
  const pending = questions.filter((q) => q.status === "pending");
  const item = (q) => {
    const time = fmtDateTime(new Date(q.ts).toISOString());
    const ans = q.answer ? `<div class="qa-answer"><b>编辑部回复</b>${esc(q.answer)}</div>` : "";
    return `<article class="qa-item">
    <div class="q-head"><span class="q-mark">问</span><h3>${esc(q.text)}</h3></div>
    <div class="q-meta"><span class="badge ${q.status === "answered" ? "answered" : "pending"}">${q.status === "answered" ? "已回复" : "待回复"}</span><span>${esc(q.name)} · ${time}</span></div>
    ${ans}
  </article>`;
  };
  const content = `<div class="wrap">
    <div class="page-head"><h1>读者问答</h1><span class="desc">你的问题，编辑部的公开作答</span></div>
    <div class="qa-grid" style="margin-top:20px">
      <div>
        ${secHead("已回复", `ANSWERED · ${answered.length}`, "")}
        <div class="qa-list" id="qa-list">${answered.map(item).join("")}</div>
        ${pending.length ? `${secHead("待回复", `PENDING · ${pending.length}`, "")}<div class="qa-list">${pending.map(item).join("")}</div>` : ""}
      </div>
      <aside>
        <form class="qa-form" id="qa-form" data-api="/api/questions" data-msg="qa-msg" data-okmsg="问题已提交，编辑部将尽快回复。精选问题会公开作答。">
          <h3>向编辑部提问</h3>
          <p class="tip">涉及具体操作的问题恕不作答；提问即默认内容可被公开（可要求匿名处理）。</p>
          <label for="qa-name">昵称</label>
          <input id="qa-name" name="name" maxlength="24" placeholder="匿名用户">
          <label for="qa-text">你的问题</label>
          <textarea id="qa-text" name="text" maxlength="1000" placeholder="例如：红利股和红利指数基金，长期持有哪个更合适？" required></textarea>
          <label for="qa-contact">联系方式（选填，便于私密回复）</label>
          <input id="qa-contact" name="contact" maxlength="60" placeholder="邮箱或手机号">
          <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
          <button type="submit">提交问题</button>
          <div id="qa-msg" hidden></div>
        </form>
      </aside>
    </div>
  </div>`;
  return shell({
    title: "读者问答", path: "/qa", nav: "qa", content, desc: "华股网读者问答：向编辑部提问，公开作答。",
    jsonLd: renderLd(faqLd(questions))
  });
}

export function contactPage() {
  const content = `<div class="wrap">
    <div class="page-head"><h1>联系我们</h1><span class="desc">合作、投稿、反馈与投诉</span></div>
    <div class="contact-grid">
      <div class="contact-info">
        <h2>联系方式</h2>
        <div class="ci-row"><span class="k">商务合作</span><span class="v">contact@huastock.com</span></div>
        <div class="ci-row"><span class="k">内容投稿</span><span class="v">tougao@huastock.com</span></div>
        <div class="ci-row"><span class="k">读者反馈</span><span class="v">feedback@huastock.com</span></div>
        <div class="ci-row"><span class="k">工作时间</span><span class="v">周一至周五 9:00 - 18:00（法定节假日除外）</span></div>
        <h2 style="margin-top:24px">常见问题</h2>
        <div class="ci-row"><span class="k">投稿</span><span class="v">3000字以内的深度分析优先，请附上联系方式与过往作品。</span></div>
        <div class="ci-row"><span class="k">内容纠错</span><span class="v">正文页底部留言注明即可，编辑部每日核对。</span></div>
        <div class="ci-row"><span class="k">广告</span><span class="v">本站暂不接受荐股类与合作荐股类广告。</span></div>
      </div>
      <div>
        <form class="qa-form" style="position:static" id="contact-form" data-api="/api/messages" data-msg="contact-msg" data-okmsg="留言已送达编辑部，我们会尽快与你联系。">
          <h3>在线留言</h3>
          <p class="tip">标 * 为必填项。商务合作请在类型中选择“合作咨询”。</p>
          <label for="c-name">称呼 *</label>
          <input id="c-name" name="name" maxlength="24" required placeholder="你的姓名或公司名称">
          <label for="c-contact">联系方式 *</label>
          <input id="c-contact" name="contact" maxlength="60" required placeholder="邮箱或手机号">
          <label for="c-type">留言类型</label>
          <select id="c-type" name="type">
            <option>合作咨询</option><option>内容投稿</option><option>读者反馈</option><option>内容纠错</option><option>其他</option>
          </select>
          <label for="c-text">留言内容 *</label>
          <textarea id="c-text" name="text" maxlength="1000" required placeholder="请简要描述你的需求（10字以上）"></textarea>
          <input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
          <button type="submit">发送留言</button>
          <div id="contact-msg" hidden></div>
        </form>
      </div>
    </div>
  </div>`;
  return shell({ title: "联系我们", path: "/contact", nav: "contact", content, desc: "联系华股网：商务合作、投稿、反馈与纠错。" });
}

export function aboutPage(authors) {
  const content = `<div class="wrap">
    <div class="page-head"><h1>关于华股网</h1><span class="desc">理性观察 · 价值参考</span></div>
    <div class="prose-page">
      <h3>我们做什么</h3>
      <p>华股网（huastock.com）是一个面向A股投资者的财经资讯门户。我们提供策略研判、行业纵深、公司观察与数据图解四类内容，配套每日解盘视频与读者问答社区。内容生产遵循三条原则：<b>数据透明</b>（图表注明数据来源与性质）、<b>观点克制</b>（不做涨跌承诺，不做个股推荐）、<b>风险前置</b>（每篇分析附风险提示）。</p>
      <h3>我们不做什么</h3>
      <p>我们不提供证券投资咨询服务，不代客理财，不推荐具体买卖点位，不接受荐股类广告。涉及个股的讨论均停留在方法论层面。本站部分内容为栏目形态演示样稿，图表数据为模拟示意，正式运营内容请以后续编辑方针为准。</p>
      <h3>编辑部</h3>
      <div class="team-grid">
        ${Object.values(authors).filter((a) => a.id !== "editorial").map((a) => `<div class="team-card"><div class="ava">${esc(a.name[0])}</div><div class="nm">${esc(a.name)}</div><div class="role">${esc(a.role)}</div><p>${esc(a.bio)}</p></div>`).join("")}
        <div class="team-card"><div class="ava">华</div><div class="nm">华股网编辑部</div><div class="role">综合</div><p>负责快讯、图解与读者问答整理，以及视频部的内容统筹。</p></div>
      </div>
      <h3>联系方式</h3>
      <p>商务与合作：contact@huastock.com · 内容投稿：tougao@huastock.com · 读者反馈与纠错：feedback@huastock.com</p>
      <h3>免责声明</h3>
      <p>本站所有内容仅供参考与信息交流之用，不构成任何投资建议。证券市场有风险，投资决策需建立在独立判断之上。读者留言仅代表其个人观点。部分图表与视频数据为模拟示意，请在使用前核对数据性质。</p>
    </div>
  </div>`;
  return shell({ title: "关于我们", path: "/about", nav: "home", content, desc: "关于华股网：内容原则、编辑部与免责声明。" });
}

export function searchPage() {
  const content = `<div class="wrap">
    <div class="search-head"><input id="search-input" placeholder="输入关键词，回车搜索" autofocus><button id="search-btn">搜索</button></div>
    <div class="result-count" id="result-count">支持标题、摘要、标签与作者检索。</div>
    <div class="channel-list" id="search-results"></div>
  </div>`;
  return shell({ title: "站内搜索", path: "/search", noindex: true, nav: "home", content, desc: "华股网站内搜索。" }).replace("</body>", '<script type="module" src="/assets/js/search.mjs"></script></body>');
}

export function notFoundPage() {
  const content = `<div class="wrap" style="padding:70px 0;text-align:center">
    <div style="font-family:var(--serif);font-size:56px;color:var(--ink);font-weight:700">404</div>
    <p style="margin:16px 0 28px;color:var(--ink-2)">版面未找到——可能已归档，或链接有误。</p>
    <a class="btn" href="/">返回首页</a>
  </div>`;
  return shell({ title: "页面未找到", path: "/404", noindex: true, nav: "home", content, desc: "页面未找到。" });
}

export function adminPage() {
  const content = `<div id="admin-root" class="wrap" style="padding:24px 0"></div>`;
  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>管理后台 - 华股网</title>
<meta name="robots" content="noindex,nofollow">
<link rel="icon" type="image/svg+xml" href="/assets/img/logo-mark.svg">
<link rel="stylesheet" href="/assets/css/main.css">
</head>
<body class="admin-body">
<div id="admin-root"></div>
<script type="module" src="/assets/js/admin.mjs"></script>
</body></html>`;
}

export function dynamicViewPage() {
  const content = `<div class="wrap">
    <div class="crumb"><a href="/">首页</a> › <a href="/channel/strategy">资讯</a> › 正文</div>
    <article class="article" id="dyn-article">
      <div class="empty-tip" style="padding:60px 0">正文加载中……</div>
    </article>
    <section class="comment-sec" id="comments" hidden>
      <h3>读者留言</h3>
      <form class="comment-form" id="comment-form" data-api="/api/comments" data-msg="comment-msg" data-okmsg="留言已提交，感谢参与讨论。">
        <textarea name="text" maxlength="600" placeholder="理性发言，友善讨论。" required></textarea>
        <div class="cf-row"><input name="name" maxlength="24" placeholder="昵称（选填）"><input name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><button type="submit">发表留言</button></div>
        <div id="comment-msg" hidden></div>
      </form>
      <div id="comment-list"></div>
    </section>
  </div>`;
  return shell({ title: "正文", path: "/article/_view", noindex: true, nav: "home", content, desc: "华股网文章。" }).replace("</body>", '<script type="module" src="/assets/js/view.mjs"></script></body>');
}

export function watchPage() {
  const content = `<div class="wrap">
    <div class="watch-layout">
      <div class="watch-main" id="watch-main"><div class="empty-tip" style="padding:70px 0">视频加载中……</div></div>
      <aside class="watch-side">
        <h3>更多解盘</h3>
        <div id="watch-more"></div>
      </aside>
    </div>
  </div>`;
  return shell({ title: "视频播放", path: "/video/_watch", noindex: true, nav: "videos", content, desc: "华股网视频播放。" }).replace("</body>", '<script type="module" src="/assets/js/watch.mjs"></script></body>');
}
