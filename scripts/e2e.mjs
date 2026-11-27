import { createRequire } from "node:module";
const require = createRequire("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/");
const { chromium } = require("playwright");

const browser = await (async () => {
  for (const opt of [{ channel: "msedge" }, { channel: "chrome" }, {}]) {
    try { return await chromium.launch({ headless: true, ...opt }); } catch {}
  }
  throw new Error("no browser");
})();
const page = await browser.newPage({ viewport: { width: 1440, height: 950 } });
const log = (...a) => console.log(...a);
const problems = [];
page.on("pageerror", (e) => { if (!/qt\.gtimg|502/.test(e.message)) problems.push("PAGEERROR: " + e.message); });

/* 1. 登录 */
await page.goto("http://127.0.0.1:4173/admin", { waitUntil: "networkidle" });
await page.fill("#pin", "huastock-admin-2026");
await page.click('#login-form button[type="submit"]');
await page.waitForTimeout(1200);
if (!(await page.locator(".admin-shell").count())) problems.push("登录失败：未进入后台");
else log("✔ 管理员登录成功");

/* 2. 发布文章 */
await page.click('button[data-tab="articles"]');
await page.fill("#f-title", "E2E测试文章：构建管线验证");
await page.fill("#f-excerpt", "这是一篇端到端测试发布的文章，验证动态发布链路。");
await page.fill("#f-body", "第一段：验证段落渲染。\n\n## 测试小标题\n\n- 列表项一\n- 列表项二\n\n[图表:line 标题=测试图 来源=E2E]");
await page.click("#f-publish");
await page.waitForTimeout(1500);
const pubMsg = await page.textContent("#f-msg").catch(() => "");
if (!/发布成功/.test(pubMsg)) problems.push("文章发布失败: " + pubMsg);
else log("✔ 文章发布成功：" + pubMsg.trim().slice(0, 60));

/* 3. AI 视频生成 */
await page.click('button[data-tab="video"]');
await page.fill("#ai-kw", "新能源 板块轮动");
await page.click("#ai-gen");
await page.waitForTimeout(2500);
if (!(await page.locator(".player-stage canvas").count())) problems.push("AI 视频脚本未生成或播放器未挂载");
else log("✔ AI 关键词成片：脚本生成 + Canvas 播放器挂载成功");
const hasExport = await page.locator('[data-act="export"]').count();
if (!hasExport) problems.push("缺少 WebM 导出按钮");

/* 4. 提问 */
await page.goto("http://127.0.0.1:4173/qa", { waitUntil: "networkidle" });
await page.fill("#qa-text", "E2E测试提问：这套流程能跑通吗？");
await page.click('#qa-form button[type="submit"]');
await page.waitForTimeout(1200);
const qaMsg = await page.textContent("#qa-msg").catch(() => "");
if (!/已提交/.test(qaMsg)) problems.push("提问失败: " + qaMsg);
else log("✔ 读者提问提交成功");

/* 5. 文章评论 */
await page.goto("http://127.0.0.1:4173/article/a50", { waitUntil: "networkidle" });
await page.fill('#comment-form textarea[name="text"]', "E2E测试评论：内容渲染与提交验证。");
await page.click('#comment-form button[type="submit"]');
await page.waitForTimeout(1500);
const cmtMsg = await page.textContent("#comment-msg").catch(() => "");
if (!/已提交/.test(cmtMsg)) problems.push("评论失败: " + cmtMsg);
else log("✔ 文章评论提交成功");

/* 6. 联系留言 */
await page.goto("http://127.0.0.1:4173/contact", { waitUntil: "networkidle" });
await page.fill("#c-name", "E2E测试员");
await page.fill("#c-contact", "test@example.com");
await page.fill("#c-text", "这是一条端到端测试留言。");
await page.click('#contact-form button[type="submit"]');
await page.waitForTimeout(1200);
const ctMsg = await page.textContent("#contact-msg").catch(() => "");
if (!/已送达/.test(ctMsg)) problems.push("留言失败: " + ctMsg);
else log("✔ 联系留言提交成功");

/* 7. 动态文章渲染 */
await page.goto("http://127.0.0.1:4173/article/n-e2e", { waitUntil: "networkidle" }).catch(() => {});
await page.waitForTimeout(1200);
const dynTitle = await page.textContent("#dyn-article h1").catch(() => "");
if (!/E2E测试文章/.test(dynTitle)) problems.push("动态文章渲染失败，标题=" + dynTitle);
else log("✔ 动态文章页面渲染成功");

/* 8. 后台数据面板 */
await page.goto("http://127.0.0.1:4173/admin", { waitUntil: "networkidle" });
await page.waitForTimeout(1000);
const dash = await page.textContent(".admin-main").catch(() => "");
if (!/联系留言/.test(dash)) problems.push("后台概览未渲染");
else log("✔ 后台概览正常（含最新留言统计）");

await browser.close();
console.log("\nE2E 问题：\n" + (problems.join("\n") || "无 ✔"));