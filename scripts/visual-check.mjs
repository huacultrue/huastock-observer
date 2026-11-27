import { chromium } from "file:///C:/Program%20Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright/index.mjs";

const browser = await chromium.launch({
  executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"]
});

const pages = [
  { name: "home", path: "/" },
  { name: "articles", path: "/articles" },
  { name: "article", path: "/article/a02" },
  { name: "videos", path: "/videos" },
  { name: "questions", path: "/questions" },
  { name: "contact", path: "/contact" },
  { name: "admin", path: "/admin" }
];

const errors = [];
for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 390, height: 844 }
]) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on("pageerror", (error) => errors.push(`${viewport.name}: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`${viewport.name}: ${message.text()}`);
  });
  for (const target of pages) {
    await page.goto(`http://127.0.0.1:4173${target.path}`, { waitUntil: "networkidle" });
    const dimensions = await page.evaluate(() => ({
      viewport: innerWidth,
      bodyScroll: document.body.scrollWidth,
      pageScroll: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight
    }));
    if (dimensions.pageScroll > dimensions.viewport + 1) {
      errors.push(`${viewport.name}/${target.name}: horizontal overflow ${dimensions.pageScroll}px > ${dimensions.viewport}px`);
    }
    if (target.name === "home") {
      await page.screenshot({
        path: `.preview-${viewport.name}.png`,
        fullPage: viewport.name === "desktop"
      });
    }
  }
  await context.close();
}

await browser.close();
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("视觉检查通过：桌面与手机均无横向溢出、脚本错误或控制台错误。");
