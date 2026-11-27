import { chromium } from "file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs";

const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"]
});
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error") pageErrors.push(message.text());
});

await page.goto("http://127.0.0.1:4173/questions", { waitUntil: "networkidle" });
await page.getByLabel("怎么称呼你").fill("功能测试");
await page.getByLabel("你的问题").fill("这是一条用于验证留言模块的测试问题。");
await page.getByRole("button", { name: "提交问题" }).click();
await page.locator(".form-message.success").waitFor();
if (!(await page.getByText("这是一条用于验证留言模块的测试问题。").isVisible())) {
  throw new Error("留言提交后未出现在问答列表");
}

await page.goto("http://127.0.0.1:4173/contact", { waitUntil: "networkidle" });
await page.getByLabel("姓名 / 机构").fill("功能测试");
await page.getByLabel("联系邮箱").fill("test@example.com");
await page.getByLabel("消息内容").fill("这是一条用于验证联系表单的测试消息。");
await page.getByRole("button", { name: "发送消息" }).click();
await page.locator(".form-message.success").waitFor();

await page.goto("http://127.0.0.1:4173/videos", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "播放今日简报" }).click();
await page.locator("#modalVideoCanvas").waitFor();
await page.getByRole("button", { name: "关闭" }).click();

await page.goto("http://127.0.0.1:4173/admin", { waitUntil: "networkidle" });
await page.getByLabel("本地演示口令").fill("20261127");
await page.getByRole("button", { name: "进入本地演示台" }).click();
await page.locator("#aiVideoCanvas").waitFor();
await page.locator("#videoKeyword").fill("财报季复盘");
await page.getByRole("button", { name: "生成分镜" }).click();
await page.locator("#publish-title").waitFor();
if (!(await page.locator("#publish-title").inputValue()).includes("财报季复盘")) {
  throw new Error("关键词生成后没有更新视频标题");
}

await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
await page.getByRole("button", { name: "展开导航" }).click();
if (!(await page.getByLabel("主导航").getByRole("link", { name: "解盘视频" }).isVisible())) {
  throw new Error("移动端导航没有展开");
}

await browser.close();
if (pageErrors.length) {
  console.error(pageErrors.join("\n"));
  process.exit(1);
}
console.log("功能检查通过：留言、联系、视频弹窗、管理台关键词生成与移动导航均正常。");
