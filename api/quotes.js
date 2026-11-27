"use strict";
const { sendJson } = require("../lib/http.js");

const SYMBOLS = [
  { code: "sh000001", name: "上证指数" },
  { code: "sz399001", name: "深证成指" },
  { code: "sz399006", name: "创业板指" },
  { code: "sh000300", name: "沪深300" }
];

let mem = { at: 0, data: null };

async function fetchQuotes() {
  const url = `https://qt.gtimg.cn/q=${SYMBOLS.map((s) => s.code).join(",")}`;
  const res = await fetch(url, { headers: { Referer: "https://gu.qq.com/" } });
  const buf = Buffer.from(await res.arrayBuffer());
  const text = new TextDecoder("gbk").decode(buf);
  const out = [];
  for (const s of SYMBOLS) {
    const m = text.match(new RegExp(`v_${s.code}="([^"]*)"`));
    if (!m) continue;
    const f = m[1].split("~");
    const price = parseFloat(f[3]);
    const prev = parseFloat(f[4]);
    if (!isFinite(price) || !isFinite(prev)) continue;
    out.push({
      code: s.code,
      name: f[1] || s.name,
      price,
      prev,
      change: +(price - prev).toFixed(2),
      pct: prev ? +(((price - prev) / prev) * 100).toFixed(2) : 0,
      amount: f[37] ? Math.round(parseFloat(f[37]) / 10000) : null,
      ts: f[30] || ""
    });
  }
  return out;
}

module.exports = async function handler(req, res) {
  if (req.method !== "GET") return sendJson(res, 405, { error: "method not allowed" });
  try {
    if (mem.data && Date.now() - mem.at < 30000) {
      return sendJson(res, 200, { quotes: mem.data, at: mem.at, cached: true });
    }
    const quotes = await fetchQuotes();
    if (!quotes.length) throw new Error("empty quotes");
    mem = { at: Date.now(), data: quotes };
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=120");
    return sendJson(res, 200, { quotes, at: mem.at, cached: false });
  } catch (e) {
    if (mem.data) return sendJson(res, 200, { quotes: mem.data, at: mem.at, stale: true });
    return sendJson(res, 502, { error: "quotes unavailable", detail: String(e.message || e) });
  }
};