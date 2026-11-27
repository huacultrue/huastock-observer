const $ = (s) => document.querySelector(s);
const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const CATS = { strategy: "策略研判", company: "公司观察", industry: "行业纵深", macro: "宏观政策", fund: "基金理财", global: "环球市场", edu: "投资课堂", data: "数据图解" };

async function loadIndex() {
  try {
    const res = await fetch("/api/articles", { cache: "no-store" });
    if (res.ok) {
      const { articles } = await res.json();
      if (articles.length) return articles.map((a) => ({ ...a, url: `/article/${a.slug}` }));
    }
  } catch {}
  const res = await fetch("/data/articles-index.json");
  const { articles } = await res.json();
  return articles;
}

function score(a, q) {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return 0;
  let s = 0;
  const title = a.title.toLowerCase();
  const ex = (a.excerpt || "").toLowerCase();
  const tags = (a.tags || []).join(" ").toLowerCase();
  const author = (a.authorName || a.author || "").toLowerCase();
  for (const w of words) {
    if (title.includes(w)) s += 10;
    if (tags.includes(w)) s += 6;
    if (ex.includes(w)) s += 3;
    if (author.includes(w)) s += 2;
  }
  return s;
}

function render(list, q) {
  $("#search-results").innerHTML = list.length
    ? list.map((a) => `<div class="ch-item"><div><h2><a href="${a.url}">${esc(a.title)}</a></h2><p class="ex">${esc(a.excerpt)}</p><div class="meta"><span class="au">${esc(a.authorName || a.author || "编辑部")}</span><span>${esc(String(a.publishedAt).slice(0, 16).replace("T", " "))}</span><span>${CATS[a.category] || ""}</span></div></div></div>`).join("")
    : '<div class="ch-item"><p class="ex">未找到相关内容，换个关键词试试（如"策略""ETF""三季报"）。</p></div>';
  $("#result-count").textContent = `共 ${list.length} 条结果`;
}

async function main() {
  const input = $("#search-input");
  const q = new URLSearchParams(location.search).get("q") || "";
  input.value = q;
  const articles = await loadIndex();
  const doSearch = () => {
    const query = input.value.trim();
    history.replaceState(null, "", query ? `/search?q=${encodeURIComponent(query)}` : "/search");
    if (!query) { render(articles.slice(0, 20), ""); return; }
    const hits = articles.map((a) => ({ a, s: score(a, query) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s || (x.a.publishedAt < y.a.publishedAt ? 1 : -1)).map((x) => x.a);
    render(hits, query);
  };
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") doSearch(); });
  $("#search-btn").addEventListener("click", doSearch);
  doSearch();
}
main();