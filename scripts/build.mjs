import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CATEGORIES } from "../data/categories.mjs";
import { allArticles, articleIndex } from "../data/articles.mjs";
import { AUTHORS } from "../data/authors.mjs";
import { SEED_VIDEOS } from "../data/videos.mjs";
import { SEED_COMMENTS, SEED_QUESTIONS } from "../data/social.mjs";
import { homePage, channelPage, articlePage } from "./pages.mjs";
import { videosPage, qaPage, contactPage, aboutPage, searchPage, notFoundPage, adminPage, dynamicViewPage, watchPage } from "./pages2.mjs";
import { fmtDateTime } from "./layout.mjs";

const ROOT = join(import.meta.dirname, "..");
const W = (p, s) => { mkdirSync(join(ROOT, p, ".."), { recursive: true }); writeFileSync(join(ROOT, p), s); };

console.log("[build] 文章数据装载……");
const articles = allArticles();
const index = articleIndex();
console.log(`[build] ${articles.length} 篇文章，${CATEGORIES.length} 个分类`);

/* content/ 运行时数据（首次初始化，不覆盖既有数据） */
const contentInit = [
  ["content/videos.json", SEED_VIDEOS],
  ["content/questions.json", SEED_QUESTIONS],
  ["content/comments.json", SEED_COMMENTS],
  ["content/messages.json", []],
  ["content/extra-articles.json", []]
];
for (const [p, data] of contentInit) {
  if (!existsSync(join(ROOT, p))) W(p, JSON.stringify(data, null, 2) + "\n");
}

/* 首页 */
console.log("[build] 生成首页");
const hot = [...articles].sort((a, b) => b.views - a.views);
W("index.html", homePage(articles, hot));

/* 频道页（含分页） */
console.log("[build] 生成频道页");
for (const cat of CATEGORIES) {
  const list = articles.filter((a) => a.category === cat.key);
  const totalPages = Math.max(1, Math.ceil(list.length / 10));
  for (let p = 1; p <= totalPages; p++) {
    W(p === 1 ? `channel/${cat.key}.html` : `channel/${cat.key}-${p}.html`, channelPage(cat.key, list, p, totalPages));
  }
}

/* 文章页 */
console.log("[build] 生成文章页（" + articles.length + "）");
const seedComments = JSON.parse(readFileSync(join(ROOT, "content/comments.json"), "utf8"));
articles.forEach((a, i) => {
  const related = articles.filter((r) => r.category === a.category && r.slug !== a.slug).slice(0, 3);
  const prev = articles[i + 1];
  const next = articles[i - 1];
  const comments = (seedComments[a.slug] || []).filter((c) => !c.hidden);
  W(`article/${a.slug}.html`, articlePage(a, related, prev, next, comments));
});

/* 功能页 */
console.log("[build] 生成功能页");
W("videos.html", videosPage());
W("qa.html", qaPage(SEED_QUESTIONS));
W("contact.html", contactPage());
W("about.html", aboutPage(AUTHORS));
W("search.html", searchPage());
W("404.html", notFoundPage());
W("admin.html", adminPage());
W("article/_view.html", dynamicViewPage());
W("video/_watch.html", watchPage());

/* 数据接口：静态索引 */
console.log("[build] 生成静态索引与订阅源");
W("data/articles-index.json", JSON.stringify({ articles: index, at: Date.now() }, null, 1));

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://www.huastock.com/</loc><lastmod>2026-11-28</lastmod><priority>1.0</priority></url>
${CATEGORIES.flatMap((c) => {
  const n = Math.max(1, Math.ceil(articles.filter((a) => a.category === c.key).length / 10));
  return Array.from({ length: n }, (_, i) => `<url><loc>https://www.huastock.com/channel/${c.key}${i ? `-${i + 1}` : ""}</loc><priority>0.8</priority></url>`);
}).join("\n")}
${articles.map((a) => `<url><loc>https://www.huastock.com/article/${a.slug}</loc><lastmod>${a.publishedAt.slice(0, 10)}</lastmod><priority>${a.featured ? "0.9" : "0.7"}</priority></url>`).join("\n")}
<url><loc>https://www.huastock.com/videos</loc><priority>0.8</priority></url>
<url><loc>https://www.huastock.com/qa</loc><priority>0.6</priority></url>
<url><loc>https://www.huastock.com/about</loc><priority>0.4</priority></url>
<url><loc>https://www.huastock.com/contact</loc><priority>0.4</priority></url>
</urlset>`;
W("sitemap.xml", sitemap);

const feedItems = articles.slice(0, 20).map((a) => `<item>
  <title><![CDATA[${a.title}]]></title>
  <link>https://www.huastock.com/article/${a.slug}</link>
  <guid isPermaLink="true">https://www.huastock.com/article/${a.slug}</guid>
  <pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate>
  <description><![CDATA[${a.excerpt}]]></description>
</item>`).join("\n");
W("feed.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>华股网</title>
<link>https://www.huastock.com/</link>
<description>A股财经资讯、解盘视频与投资问答</description>
<language>zh-CN</language>
${feedItems}
</channel></rss>`);

console.log("[build] 完成 ✔");
