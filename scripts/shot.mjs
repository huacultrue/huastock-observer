import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const require = createRequire("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/");
const { chromium } = require("playwright");

const pages = JSON.parse(process.argv[2] || 'null') || [["/", "home", 950], ["/article/a50", "article", 1200], ["/videos", "videos", 950], ["/qa", "qa", 950], ["/contact", "contact", 900], ["/admin", "admin", 800], ["/channel/strategy", "channel", 900], ["/search?q=%E7%AD%96%E7%95%A5", "search", 900]];
const browser = await (async () => {
  for (const opt of [{ channel: "msedge" }, { channel: "chrome" }, {}]) {
    try { return await chromium.launch({ headless: true, ...opt }); } catch (e) { console.log("launch fail:", opt.channel || "bundled", String(e.message).slice(0, 80)); }
  }
  throw new Error("no browser");
})();
mkdirSync(".tmp", { recursive: true });
const errors = [];
for (const [path, name, height] of pages) {
  const page = await browser.newPage({ viewport: { width: 1440, height } });
  page.on("pageerror", (e) => errors.push(name + " PAGEERROR: " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(name + " CONSOLE: " + m.text().slice(0, 200)); });
  await page.goto("http://127.0.0.1:4173" + path, { waitUntil: "networkidle", timeout: 25000 }).catch((e) => errors.push(name + " GOTO: " + e.message));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `.tmp/shot-${name}.png` });
  console.log("shot:", name, await page.title());
  await page.close();
}
await browser.close();
console.log("ERRORS:\n" + (errors.join("\n") || "(none)"));