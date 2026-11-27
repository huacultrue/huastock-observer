import { sparkline } from "./charts.mjs";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const fmtPct = (v) => (v > 0 ? "+" : "") + v.toFixed(2) + "%";

/* ---- 行情 ---- */
function marketOpen() {
  const now = new Date();
  const bj = new Date(now.getTime() + (now.getTimezoneOffset() + 480) * 60000);
  const day = bj.getUTCDay();
  const mins = bj.getUTCHours() * 60 + bj.getUTCMinutes();
  if (day === 0 || day === 6) return false;
  return (mins >= 570 && mins <= 690) || (mins >= 780 && mins <= 900);
}

function initMarket() {
  const chip = $("#market-chip");
  if (chip) {
    const open = marketOpen();
    chip.classList.toggle("open", open);
    chip.querySelector(".market-txt").textContent = open ? "交易中" : "休市";
  }
  const box = $("#top-quotes");
  if (!box) return;
  const fallback = [
    { name: "上证指数", price: 3289.42, pct: 0.32 },
    { name: "深证成指", price: 10412.85, pct: 0.41 },
    { name: "创业板指", price: 2150.62, pct: -0.18 },
    { name: "沪深300", price: 3812.44, pct: 0.26 }
  ];
  function render(quotes, stale) {
    box.innerHTML = quotes
      .slice(0, 4)
      .map(
        (q) => `<span class="tq" title="数据源：腾讯行情${stale ? "（延迟）" : ""}"><span class="n">${q.name}</span><span class="p">${q.price.toFixed(2)}</span><span class="c ${q.pct >= 0 ? "up" : "down"}">${fmtPct(q.pct)}</span></span>`
      )
      .join("");
    $$(".quote-row").forEach((row, i) => {
      const q = quotes[i];
      if (!q) return;
      row.querySelector(".qp").textContent = q.price.toFixed(2);
      const c = row.querySelector(".qc");
      c.textContent = fmtPct(q.pct);
      c.className = "qc " + (q.pct >= 0 ? "up" : "down");
      const sp = row.querySelector(".spark");
      if (sp) sp.innerHTML = sparkline(String(q.price * 100 | 0));
    });
  }
  async function tick() {
    try {
      const res = await fetch("/api/quotes", { cache: "no-store" });
      if (!res.ok) throw 0;
      const data = await res.json();
      render(data.quotes, data.stale);
    } catch {
      render(fallback, true);
    }
  }
  tick();
  setInterval(tick, 60000);
}

/* ---- 动效 ---- */
function initFx() {
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.08 });
  $$(".reveal").forEach((el) => io.observe(el));
  const top = $("#btn-top");
  if (top) {
    addEventListener("scroll", () => top.classList.toggle("show", scrollY > 500), { passive: true });
    top.addEventListener("click", () => scrollTo({ top: 0, behavior: "smooth" }));
  }
}

/* ---- 表单 ---- */
function initForms() {
  $$("form[data-api]").forEach((form) => {
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const msgBox = $(`#${form.dataset.msg || "form-msg"}`);
      const show = (cls, text) => { if (msgBox) { msgBox.className = cls; msgBox.textContent = text; msgBox.hidden = false; } };
      const fd = new FormData(form);
      const payload = Object.fromEntries(fd.entries());
      try {
        if (btn) { btn.disabled = true; btn.dataset.txt = btn.textContent; btn.textContent = "提交中…"; }
        const res = await fetch(form.dataset.api, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.error) throw new Error(data.error || `提交失败 (${res.status})`);
        show("ok-box", form.dataset.okmsg || "提交成功，感谢参与。");
        form.reset();
        document.dispatchEvent(new CustomEvent("hs:form-ok", { detail: { form, data } }));
      } catch (e) {
        show("err-box", e.message || "提交失败，请稍后再试。");
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.txt || btn.textContent; }
      }
    });
  });
}

/* ---- 评论 ---- */
async function loadComments(slug, box) {
  try {
    const res = await fetch(`/api/comments?slug=${encodeURIComponent(slug)}`);
    if (!res.ok) throw 0;
    const { comments } = await res.json();
    if (!comments.length) {
      box.innerHTML = `<div class="empty-tip">还没有读者留言，来抢沙发。</div>`;
      return;
    }
    box.innerHTML = comments.map(cmtHtml).join("");
  } catch {
    box.innerHTML = `<div class="empty-tip">评论区暂时不可用，请稍后再试。</div>`;
  }
}

function cmtHtml(c) {
  const d = new Date(new Date(c.ts).getTime() + 8 * 3600 * 1000);
  const time = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")} ${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
  const initial = (c.name || "读")[0];
  const reply = c.reply ? `<div class="ci-reply"><b>编辑部回复</b>${escHtml(c.reply.text)}</div>` : "";
  return `<div class="comment-item"><div class="ci-head"><span class="ci-ava">${escHtml(initial)}</span><span class="ci-name">${escHtml(c.name)}</span><span class="ci-time">${time}</span></div><p>${escHtml(c.text)}</p>${reply}</div>`;
}

function escHtml(s) {
  return String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function initComments() {
  const box = $("#comment-list");
  const form = $("#comment-form");
  let slug = (window.__ARTICLE__ || {}).slug;
  const syncSlug = (s) => {
    if (!form || !s) return;
    let hidden = form.querySelector('input[name="slug"]');
    if (!hidden) { hidden = document.createElement("input"); hidden.type = "hidden"; hidden.name = "slug"; form.appendChild(hidden); }
    hidden.value = s;
  };
  syncSlug(slug);
  if (box && slug) loadComments(slug, box);
  document.addEventListener("hs:article-ready", (ev) => {
    slug = ev.detail.slug;
    syncSlug(slug);
    if (box) loadComments(slug, box);
  });
  if (form && form.dataset.api) {
    form.addEventListener("hs:form-ok", () => { if (slug) loadComments(slug, box); });
    document.addEventListener("hs:form-ok", (ev) => {
      if (ev.detail.form === form && slug) {
        if (ev.detail.data.comments) box.innerHTML = ev.detail.data.comments.map(cmtHtml).join("");
        else loadComments(slug, box);
      }
    });
  }
}

/* ---- recipe 视频挂载 ---- */
async function initRecipeVideos() {
  $$(".v-recipe .rc-play").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const fig = btn.closest(".v-recipe");
      const stage = fig.querySelector(".recipe-stage");
      if (stage.querySelector("canvas")) return;
      try {
        const { mountPlayer } = await import("./player.mjs");
        const video = JSON.parse(fig.dataset.recipeVideo);
        stage.innerHTML = "";
        mountPlayer(stage, video, { autoplay: true });
      } catch (e) {
        stage.innerHTML = `<div style="color:#8a97b0;font-size:13px;padding:40px">视频加载失败，请刷新重试。</div>`;
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMarket();
  initFx();
  initForms();
  initComments();
  initRecipeVideos();
  initHomeQA();
});

async function initHomeQA() {
  const box = $("#home-qa");
  if (!box) return;
  try {
    const res = await fetch("/api/questions", { cache: "no-store" });
    if (!res.ok) throw 0;
    const { questions } = await res.json();
    const list = questions.filter((q) => q.status === "answered").slice(0, 3);
    if (!list.length) { box.innerHTML = '<p style="font-size:13px;color:var(--ink-3);padding:8px 0">暂无新回复。</p>'; return; }
    box.innerHTML = list.map((q) => '<div style="border-bottom:1px dashed var(--line-2);padding:9px 0"><span class="badge answered">已回复</span><div style="font-size:14px;margin-top:4px;line-height:1.6">' + escHtml(String(q.text || "").slice(0, 42)) + ((q.text || "").length > 42 ? "…" : "") + "</div></div>").join("");
  } catch {
    box.innerHTML = '<p style="font-size:13px;color:var(--ink-3);padding:8px 0">问答服务暂不可用。</p>';
  }
}
