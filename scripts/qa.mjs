import { createRequire } from "node:module";
const require = createRequire("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/");
const { chromium } = require("playwright");

const pages = [
  ["/", ["header.masthead", "nav.navbar", "article.lead-story", ".newslist li", ".rail-card", ".v-card"]],
  ["/article/a50", ["article.article", ".art-body .chart", "blockquote", ".comment-sec", ".author-card", ".art-tags a"]],
  ["/article/a48", [".v-embed.v-recipe", ".rc-play"]],
  ["/videos", [".video-grid .v-card", ".recipe-tile"]],
  ["/qa", [".qa-item", ".qa-form", ".qa-answer"]],
  ["/contact", [".contact-info", "form#contact-form"]],
  ["/about", [".team-card", ".prose-page"]],
  ["/channel/strategy", [".ch-item", ".pager a"]],
  ["/search?q=%E7%AD%96%E7%95%A5", ["#search-results .ch-item"]],
  ["/admin", ["#admin-root", ".admin-login"]],
  ["/404-nothing", ["body"]]
];

const browser = await (async () => {
  for (const opt of [{ channel: "msedge" }, { channel: "chrome" }, {}]) {
    try { return await chromium.launch({ headless: true, ...opt }); } catch {}
  }
  throw new Error("no browser");
})();

const problems = [];
for (const [path, selectors] of pages) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  await page.goto("http://127.0.0.1:4173" + path, { waitUntil: "networkidle", timeout: 25000 }).catch((e) => problems.push(`${path} GOTO ${e.message}`));
  await page.waitForTimeout(800);
  for (const sel of selectors) {
    const n = await page.locator(sel).count();
    if (n === 0) problems.push(`${path} 缺少 ${sel}`);
  }
  const overflow = await page.evaluate(() => {
    const bad = [];
    document.querySelectorAll("body *").forEach((el) => {
      if (el.scrollWidth > document.documentElement.clientWidth + 2 && !el.closest(".top-quotes") && !el.closest(".navbar") && !el.matches("pre,textarea")) bad.push(el.tagName + "." + String(el.className).slice(0, 40) + " sw=" + el.scrollWidth);
    });
    return bad.slice(0, 5);
  });
  if (overflow.length) problems.push(`${path} 横向溢出: ${overflow.join(" | ")}`);
  const brokenImgs = await page.evaluate(() => Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
  if (brokenImgs.length) problems.push(`${path} 图片加载失败: ${brokenImgs.join(", ")}`);
  await page.close();
  console.log("checked", path);
}
await browser.close();
console.log("\n问题：\n" + (problems.join("\n") || "无 ✔"));