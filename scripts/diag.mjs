import { createRequire } from "node:module";
const require = createRequire("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/");
const { chromium } = require("playwright");
const { allArticles } = await import("../data/articles.mjs");
const { renderChartSVG } = await import("../assets/js/charts.mjs");
const articles = allArticles();
let bad = 0;
for (const a of articles) {
  for (const b of (a.blocks || [])) {
    if (b.t === "chart") {
      const svg = renderChartSVG({ type: b.chart?.type, seed: b.chart?.seed, title: b.chart?.title, source: b.chart?.source, labels: b.chart?.labels, items: b.chart?.items, seriesCount: b.chart?.seriesCount, seriesNames: b.chart?.seriesNames, n: b.chart?.n, bars: b.chart?.bars });
      if (/NaN|undefined/.test(svg)) { bad++; console.log(`BAD ${a.slug} chart type=${b.chart?.type} seed=${b.chart?.seed} labels=${JSON.stringify(b.chart?.labels)?.slice(0,80)}`); }
    }
  }
}
console.log("bad charts:", bad, "/", articles.reduce((s, a) => s + (a.blocks || []).filter((b) => b.t === "chart").length, 0));