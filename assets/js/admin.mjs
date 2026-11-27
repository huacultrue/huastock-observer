const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmtDT = (ts) => { const d = new Date(new Date(ts).getTime() + 8 * 3600 * 1000); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`; };

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, credentials: "same-origin", ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(data.error || `请求失败 (${res.status})`);
  return data;
}

const CATS = [
  ["strategy", "策略研判"], ["company", "公司观察"], ["industry", "行业纵深"], ["macro", "宏观政策"],
  ["fund", "基金理财"], ["global", "环球市场"], ["edu", "投资课堂"], ["data", "数据图解"]
];

const root = $("#admin-root");
let state = { tab: "dash", me: null, articles: [], videos: [], questions: [], messages: [], comments: {}, counts: {} };

function loginView() {
  root.innerHTML = `
  <div class="admin-login">
    <h2>华股网 · 管理后台</h2>
    <p class="tip">请输入管理口令（ADMIN_PIN）</p>
    <form id="login-form">
      <input type="password" id="pin" placeholder="管理口令" autocomplete="current-password" required>
      <button type="submit">进入后台</button>
      <div id="login-msg" hidden></div>
    </form>
    <p class="tip" style="margin-top:16px"><a href="/">« 返回网站首页</a></p>
  </div>`;
  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("#login-msg");
    try {
      await api("/api/admin-session?action=login", { method: "POST", body: JSON.stringify({ pin: $("#pin").value }) });
      location.reload();
    } catch (err) {
      msg.className = "err-box"; msg.textContent = err.message; msg.hidden = false;
    }
  });
}

function shellView() {
  root.innerHTML = `
  <div class="admin-shell">
    <div class="admin-side">
      <div class="as-brand">
        <svg class="brand-mark" viewBox="0 0 48 48"><rect x="2" y="2" width="44" height="44" rx="6" fill="#b3271e"/><path d="M12 30 L20 30 L20 22 L28 22 L28 34 L36 34" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="square"/><rect x="16.5" y="12" width="5" height="12" fill="#fff"/><rect x="24.5" y="28" width="5" height="8" fill="#fff"/></svg>
        <div><b>华股网后台</b><span>ADMIN CONSOLE</span></div>
      </div>
      <nav class="admin-menu">
        ${[["dash", "概览"], ["articles", "文章管理"], ["video", "视频与 AI 工作室"], ["questions", "问答管理"], ["messages", "联系留言"], ["comments", "评论管理"]].map(([k, n]) => `<button data-tab="${k}" class="${state.tab === k ? "on" : ""}">${n}</button>`).join("")}
      </nav>
      <nav class="admin-menu" style="margin-top:auto;padding-top:10px;border-top:1px solid #2a3752">
        <button id="btn-logout">退出登录</button>
      </nav>
    </div>
    <div class="admin-main" id="admin-main"></div>
  </div>`;
  $$(".admin-menu button[data-tab]").forEach((b) => b.addEventListener("click", () => { state.tab = b.dataset.tab; render(); }));
  $("#btn-logout").addEventListener("click", async () => { await api("/api/admin-session?action=logout", { method: "POST", body: "{}" }); location.reload(); });
  render();
}

function render() {
  $$(".admin-menu button[data-tab]").forEach((b) => b.classList.toggle("on", b.dataset.tab === state.tab));
  const main = $("#admin-main");
  if (state.tab === "dash") return viewDash(main);
  if (state.tab === "articles") return viewArticles(main);
  if (state.tab === "video") return viewVideo(main);
  if (state.tab === "questions") return viewQuestions(main);
  if (state.tab === "messages") return viewMessages(main);
  if (state.tab === "comments") return viewComments(main);
}

async function refreshData() {
  try {
    const [a, v, q, m] = await Promise.all([
      api("/api/articles"), api("/api/videos"), api("/api/questions"), api("/api/messages")
    ]);
    state.articles = a.articles || []; state.videos = v.videos || []; state.questions = q.questions || []; state.messages = m.messages || [];
    const c = await api("/api/comments").catch(() => ({ comments: {} }));
    state.comments = c.comments || {};
  } catch (e) {
    if (String(e.message).includes("管理员")) { state.me = null; boot(); return; }
  }
}

function viewDash(main) {
  const totalComments = Object.values(state.comments).reduce((s, l) => s + l.length, 0);
  main.innerHTML = `
  <h2>概览 <span class="cnt">站点内容统计</span></h2>
  <div class="admin-card"><table class="admin-table">
    <tr><td>已发布文章（动态）</td><td><b>${state.articles.length}</b> 篇（另有 50 篇静态样稿随站点构建生成）</td></tr>
    <tr><td>视频（含 AI 生成）</td><td><b>${state.videos.length}</b> 个</td></tr>
    <tr><td>读者提问</td><td><b>${state.questions.filter((x) => x.status === "pending").length}</b> 条待回复 / 共 ${state.questions.length} 条</td></tr>
    <tr><td>联系留言</td><td><b>${state.messages.filter((x) => !x.read).length}</b> 条未读 / 共 ${state.messages.length} 条</td></tr>
    <tr><td>文章评论</td><td>共 <b>${totalComments}</b> 条</td></tr>
  </table></div>
  <div class="admin-card"><h3>快捷操作</h3>
    <button class="btn" data-goto="articles">发布新文章</button>
    <button class="btn ghost" data-goto="video">AI 视频工作室</button>
    <button class="btn ghost" data-goto="questions">回复提问</button>
  </div>`;
  $$("button[data-goto]", main).forEach((b) => b.addEventListener("click", () => { state.tab = b.dataset.goto; render(); }));
}

function viewArticles(main) {
  main.innerHTML = `
  <h2>文章管理 <span class="cnt">发布后约 1 分钟生效并触发站点重建</span></h2>
  <div class="admin-card"><h3>发布新文章</h3>
    <div id="article-editor"></div>
  </div>
  <div class="admin-card"><h3>动态文章（${state.articles.length}）</h3>
    <table class="admin-table"><thead><tr><th>标题</th><th>分类</th><th>发布时间</th><th>状态</th><th>操作</th></tr></thead>
    <tbody id="article-rows"></tbody></table>
  </div>`;
  renderEditor($("#article-editor", main));
  renderArticleRows($("#article-rows", main));
}

function renderEditor(box) {
  box.innerHTML = `
  <div class="field-row">
    <div class="field"><label>标题 *</label><input id="f-title" maxlength="80" placeholder="文章标题"></div>
    <div class="field"><label>分类</label><select id="f-cat">${CATS.map(([k, n]) => `<option value="${k}">${n}</option>`).join("")}</select></div>
  </div>
  <div class="field"><label>摘要</label><input id="f-excerpt" maxlength="200" placeholder="用于列表页与分享卡片"></div>
  <div class="field"><label>正文（支持轻量标记）</label>
    <textarea id="f-body" rows="12" placeholder="段落之间空行。支持：&#10;## 小标题&#10;> 引用&#10;- 列表项&#10;**粗体**&#10;[图表:candle 标题=自定义]"></textarea>
    <p class="hint">图表语法：[图表:candle] 或 [图表:line seed=123 标题=xxx 来源=xxx]；类型：candle / line / bar / hbar / donut。正文风险提示将自动附加。</p>
  </div>
  <div class="field-row">
    <div class="field"><label>作者署名</label><input id="f-author" maxlength="20" value="华股网编辑部"></div>
    <div class="field"><label>标签（逗号分隔）</label><input id="f-tags" placeholder="策略, 复盘"></div>
  </div>
  <button class="btn" id="f-publish">发布文章</button>
  <div id="f-msg" hidden></div>`;
  $("#f-publish", box).addEventListener("click", async () => {
    const msg = $("#f-msg", box);
    try {
      const { parseMarkup } = await import("./blocks.mjs");
      const body = $("#f-body", box).value.trim();
      const blocks = parseMarkup(body);
      blocks.push({ t: "risk", text: "市场有风险，投资需谨慎。本文仅为信息交流之用，不构成任何投资建议。" });
      const article = await api("/api/articles", { method: "POST", body: JSON.stringify({
        title: $("#f-title", box).value.trim(),
        category: $("#f-cat", box).value,
        excerpt: $("#f-excerpt", box).value.trim(),
        author: $("#f-author", box).value.trim() || "华股网编辑部",
        tags: $("#f-tags", box).value.split(/[,，\s]+/).filter(Boolean),
        blocks
      }) });
      msg.className = "ok-box"; msg.textContent = `发布成功！文章地址：/article/${article.article.slug}（约 1 分钟后全站生效）`; msg.hidden = false;
      await refreshData();
      renderArticleRows(document.querySelector("#article-rows"));
    } catch (e) {
      msg.className = "err-box"; msg.textContent = e.message; msg.hidden = false;
    }
  });
}

function renderArticleRows(tbody) {
  tbody.innerHTML = state.articles.length ? state.articles.map((a) => `
    <tr><td><a href="/article/${a.slug}" target="_blank">${esc(a.title)}</a></td>
    <td>${esc((CATS.find((c) => c[0] === a.category) || [, a.category])[1])}</td>
    <td>${esc(String(a.publishedAt).slice(0, 16).replace("T", " "))}</td>
    <td><span class="status-chip ${a.hidden ? "off" : "ok"}">${a.hidden ? "已隐藏" : "已发布"}</span></td>
    <td>—</td></tr>`).join("") : '<tr><td colspan="5">暂无动态文章</td></tr>';
}

function viewVideo(main) {
  main.innerHTML = `
  <h2>视频与 AI 工作室</h2>
  <div class="admin-card"><h3>AI 关键词成片</h3>
    <div class="field-row">
      <div class="field"><label>关键词（空格或逗号分隔）</label><input id="ai-kw" placeholder="例如：新能源 板块轮动 四季度"></div>
      <div class="field"><label>风格</label><select id="ai-style"><option value="">默认（专业克制）</option><option value="快节奏">快节奏</option><option value="教学">教学</option></select></div>
    </div>
    <button class="btn" id="ai-gen">生成视频脚本</button>
    <div id="ai-result" style="margin-top:14px"></div>
  </div>
  <div class="admin-card"><h3>发布外链视频</h3>
    <div class="field-row">
      <div class="field"><label>平台</label><select id="v-platform"><option value="bilibili">哔哩哔哩（BV号或链接）</option><option value="youtube">YouTube（链接或ID）</option></select></div>
      <div class="field"><label>标题 *</label><input id="v-title" maxlength="80"></div>
    </div>
    <div class="field"><label>链接 / ID *</label><input id="v-link" placeholder="BV1xx411c7mD 或完整链接"></div>
    <div class="field"><label>简介</label><input id="v-desc" maxlength="300"></div>
    <button class="btn" id="v-publish">发布视频</button>
    <div id="v-msg" hidden></div>
  </div>
  <div class="admin-card"><h3>已发布视频（${state.videos.length}）</h3>
    <table class="admin-table"><thead><tr><th>标题</th><th>类型</th><th>发布</th><th>操作</th></tr></thead><tbody id="v-rows"></tbody></table>
  </div>`;
  const rows = $("#v-rows", main);
  const renderRows = () => {
    rows.innerHTML = state.videos.length ? state.videos.map((v) => `
      <tr><td>${esc(v.title)}</td><td>${v.kind === "recipe" ? (v.ai ? "AI生成" : "解盘") : v.kind}</td>
      <td>${esc(String(v.publishedAt).slice(0, 16).replace("T", " "))}</td>
      <td><button class="btn sm ghost" data-act="hide" data-id="${v.id}">${v.hidden ? "恢复" : "隐藏"}</button> <button class="btn sm ghost" data-act="delete" data-id="${v.id}">删除</button></td></tr>`).join("") : '<tr><td colspan="4">暂无视频</td></tr>';
    $$("button[data-act]", rows).forEach((b) => b.addEventListener("click", async () => {
      if (!confirm("确认执行该操作？")) return;
      await api("/api/videos", { method: "POST", body: JSON.stringify({ action: b.dataset.act, id: b.dataset.id }) });
      await refreshData(); render();
    }));
  };
  renderRows();
  $("#v-publish", main).addEventListener("click", async () => {
    const msg = $("#v-msg", main);
    try {
      await api("/api/videos", { method: "POST", body: JSON.stringify({
        kind: $("#v-platform", main).value,
        title: $("#v-title", main).value.trim(),
        desc: $("#v-desc", main).value.trim(),
        embed: { id: $("#v-link", main).value.trim() }
      }) });
      msg.className = "ok-box"; msg.textContent = "视频已发布！"; msg.hidden = false;
      await refreshData(); render();
    } catch (e) { msg.className = "err-box"; msg.textContent = e.message; msg.hidden = false; }
  });
  $("#ai-gen", main).addEventListener("click", async () => {
    const box = $("#ai-result", main);
    box.innerHTML = '<p class="hint">生成中……（若配置了 AI API Key 将调用大模型，否则使用内置模板引擎）</p>';
    try {
      const data = await api("/api/ai-video", { method: "POST", body: JSON.stringify({ keywords: $("#ai-kw", main).value.trim(), style: $("#ai-style", main).value }) });
      box.innerHTML = `
      <div class="ok-box">脚本已生成（来源：${data.source === "llm" ? "大模型" : "内置模板"}）· 时长约 ${Math.floor(data.durationSec / 60)}分${data.durationSec % 60}秒</div>
      <div id="ai-preview"></div>
      <div class="field-row" style="margin-top:10px">
        <div class="field"><label>视频标题（可编辑）</label><input id="ai-title" value="${esc(data.title)}"></div>
        <div class="field"><label>简介</label><input id="ai-desc" value="关键词：${esc(data.keywords.join("、"))}"></div>
      </div>
      <button class="btn" id="ai-pub">发布到视频频道</button>
      <span id="ai-msg" class="hint"></span>`;
      const { mountPlayer } = await import("./player.mjs");
      const video = { id: "preview", kind: "recipe", title: data.title, desc: "", durationSec: data.durationSec, keywords: data.keywords, ai: true, recipe: data.recipe };
      mountPlayer($("#ai-preview", main), video, { autoplay: false, exportable: true });
      $("#ai-pub", main).addEventListener("click", async () => {
        try {
          await api("/api/videos", { method: "POST", body: JSON.stringify({
            kind: "recipe", ai: true, title: $("#ai-title", main).value.trim(), desc: $("#ai-desc", main).value.trim(),
            keywords: data.keywords, durationSec: data.durationSec, recipe: data.recipe
          }) });
          $("#ai-msg", main).textContent = "已发布！可在视频频道查看。";
          await refreshData(); render();
        } catch (e) { $("#ai-msg", main).textContent = e.message; }
      });
    } catch (e) {
      box.innerHTML = `<div class="err-box">${esc(e.message)}</div>`;
    }
  });
}

function viewQuestions(main) {
  main.innerHTML = `<h2>问答管理 <span class="cnt">${state.questions.filter((q) => q.status === "pending").length} 条待回复</span></h2>
  <div id="q-list">${state.questions.map((q) => `
    <div class="msg-item ${q.hidden ? "off" : ""}">
      <div class="m-head"><b>${esc(q.name)}</b><span>${fmtDT(q.ts)}</span><span class="status-chip ${q.status === "answered" ? "ok" : "warn"}">${q.status === "answered" ? "已回复" : "待回复"}</span>${q.contact ? `<span>联系方式：${esc(q.contact)}</span>` : ""}</div>
      <p style="font-size:14.5px">${esc(q.text)}</p>
      ${q.answer ? `<div class="qa-answer" style="margin:10px 0 0"><b>当前回复</b>${esc(q.answer)}</div>` : ""}
      <div class="reply-box"><input placeholder="输入回复内容后回车提交" data-id="${q.id}"></div>
      <div style="margin-top:8px"><button class="btn sm ghost" data-hide="${q.id}">${q.hidden ? "恢复显示" : "隐藏"}</button> <button class="btn sm ghost" data-del="${q.id}">删除</button></div>
    </div>`).join("")}</div>`;
  $$(".reply-box input", main).forEach((inp) => inp.addEventListener("keydown", async (e) => {
    if (e.key !== "Enter" || !inp.value.trim()) return;
    try {
      await api("/api/questions", { method: "POST", body: JSON.stringify({ action: "answer", id: inp.dataset.id, text: inp.value.trim() }) });
      await refreshData(); render();
    } catch (err) { alert(err.message); }
  }));
  $$("button[data-hide]", main).forEach((b) => b.addEventListener("click", async () => {
    await api("/api/questions", { method: "POST", body: JSON.stringify({ action: "hide", id: b.dataset.hide }) });
    await refreshData(); render();
  }));
  $$("button[data-del]", main).forEach((b) => b.addEventListener("click", async () => {
    if (!confirm("确认删除该提问？")) return;
    await api("/api/questions", { method: "POST", body: JSON.stringify({ action: "delete", id: b.dataset.del }) });
    await refreshData(); render();
  }));
}

function viewMessages(main) {
  main.innerHTML = `<h2>联系留言 <span class="cnt">${state.messages.filter((m) => !m.read).length} 条未读</span></h2>
  <div>${state.messages.length ? state.messages.map((m) => `
    <div class="msg-item ${m.read ? "" : "unread"}">
      <div class="m-head"><b>${esc(m.name)}</b><span>${esc(m.type)}</span><span>${fmtDT(m.ts)}</span><span class="status-chip ${m.read ? "ok" : "warn"}">${m.read ? "已读" : "未读"}</span></div>
      <p style="font-size:14.5px">${esc(m.text)}</p>
      <p class="hint">联系方式：${esc(m.contact)}</p>
      <div><button class="btn sm ghost" data-read="${m.id}">标为已读</button> <button class="btn sm ghost" data-del="${m.id}">删除</button></div>
    </div>`).join("") : '<div class="msg-item">暂无留言</div>'}</div>`;
  $$("button[data-read]", main).forEach((b) => b.addEventListener("click", async () => {
    await api("/api/messages", { method: "POST", body: JSON.stringify({ action: "read", id: b.dataset.read }) });
    await refreshData(); render();
  }));
  $$("button[data-del]", main).forEach((b) => b.addEventListener("click", async () => {
    if (!confirm("确认删除该留言？")) return;
    await api("/api/messages", { method: "POST", body: JSON.stringify({ action: "delete", id: b.dataset.del }) });
    await refreshData(); render();
  }));
}

function viewComments(main) {
  const flat = Object.entries(state.comments).flatMap(([slug, list]) => list.map((c) => ({ slug, ...c })));
  main.innerHTML = `<h2>评论管理 <span class="cnt">共 ${flat.length} 条</span></h2>
  <div>${flat.length ? flat.map((c) => `
    <div class="msg-item">
      <div class="m-head"><b>${esc(c.name)}</b><span>文章：/article/${esc(c.slug)}</span><span>${fmtDT(c.ts)}</span></div>
      <p style="font-size:14.5px">${esc(c.text)}</p>
      ${c.reply ? `<div class="qa-answer" style="margin:8px 0 0"><b>已回复</b>${esc(c.reply.text)}</div>` : ""}
      <div class="reply-box"><input placeholder="回复该评论（回车提交）" data-slug="${esc(c.slug)}" data-id="${esc(c.id)}"></div>
      <div style="margin-top:8px"><button class="btn sm ghost" data-hide-slug="${esc(c.slug)}" data-hide-id="${esc(c.id)}">${c.hidden ? "恢复" : "隐藏"}</button> <button class="btn sm ghost" data-del-slug="${esc(c.slug)}" data-del-id="${esc(c.id)}">删除</button></div>
    </div>`).join("") : '<div class="msg-item">暂无评论</div>'}</div>`;
  $$(".reply-box input", main).forEach((inp) => inp.addEventListener("keydown", async (e) => {
    if (e.key !== "Enter" || !inp.value.trim()) return;
    try {
      await api("/api/comments", { method: "POST", body: JSON.stringify({ action: "reply", slug: inp.dataset.slug, id: inp.dataset.id, text: inp.value.trim() }) });
      await refreshData(); render();
    } catch (err) { alert(err.message); }
  }));
  $$("button[data-hide-slug]", main).forEach((b) => b.addEventListener("click", async () => {
    await api("/api/comments", { method: "POST", body: JSON.stringify({ action: "hide", slug: b.dataset.hideSlug, id: b.dataset.hideId }) });
    await refreshData(); render();
  }));
  $$("button[data-del-slug]", main).forEach((b) => b.addEventListener("click", async () => {
    if (!confirm("确认删除该评论？")) return;
    await api("/api/comments", { method: "POST", body: JSON.stringify({ action: "delete", slug: b.dataset.delSlug, id: b.dataset.delId }) });
    await refreshData(); render();
  }));
}

async function boot() {
  const me = await api("/api/admin-session?action=me").catch(() => ({ admin: false }));
  state.me = me;
  if (!me.admin) return loginView();
  await refreshData();
  shellView();
}
boot();
