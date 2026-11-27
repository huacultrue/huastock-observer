"use strict";
const { sendJson, readBody, str } = require("../lib/http.js");
const { isAdmin } = require("../lib/auth.js");

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const THEMES = [
  { key: "index", match: ["大盘", "指数", "盘面", "市场", "沪指", "A股", "仓位"], title: "大盘解读", head: "市场全景" },
  { key: "sector", match: ["板块", "行业", "新能源", "半导体", "医药", "消费", "军工", "券商", "银行", "科技", "算力", "有色"], title: "板块洞察", head: "行业结构" },
  { key: "fund", match: ["基金", "ETF", "红利", "定投", "债券", "理财", "养老"], title: "配置视角", head: "组合再平衡" },
  { key: "macro", match: ["宏观", "利率", "政策", "降息", "通胀", "GDP", "货币", "财政"], title: "宏观观察", head: "数据脉搏" },
  { key: "method", match: ["策略", "复盘", "技术", "估值", "止损", "风控", "选股", "方法论"], title: "策略课堂", head: "方法论" }
];

function pickTheme(words) {
  for (const w of words) {
    for (const t of THEMES) if (t.match.some((m) => w.includes(m) || m.includes(w))) return t;
  }
  return THEMES[0];
}

const CHART_POOL = ["candle", "line", "bar", "hbar", "donut"];

function makeRecipe(keywords, style) {
  const words = keywords.split(/[\s,，、]+/).map((s) => s.trim()).filter(Boolean).slice(0, 6);
  const kw = words.length ? words : ["大盘"];
  const theme = pickTheme(kw);
  const rng = mulberry32(hash(keywords + (style || "")));
  const seed = Math.floor(rng() * 1e6);
  const chart = CHART_POOL[Math.floor(rng() * CHART_POOL.length)];
  const dur = 66 + Math.floor(rng() * 24);
  const top = kw[0];
  const rest = kw.slice(1).join("、") || "相关标的";
  const title = `${kw.join("·")}`.slice(0, 26);
  const points = [
    { h: "先看量能", b: `${top}相关标的近期换手与成交额变化，是判断情绪的第一信号。` },
    { h: "再看结构", b: `${rest}内部出现分化，强势与弱势品种的差距在拉开。` },
    { h: "第三看资金", b: `主力资金流向显示，短线仓位倾向防御，中线仓位仍在低吸。` },
    { h: "最后看节奏", b: `趋势未破坏前不轻易下车，破坏后按纪律执行，不与情绪讨价还价。` }
  ];
  const actions = [
    "一、趋势跟踪者：等回踩确认，不追第一根阳线。",
    "二、逆向投资者：关注拥挤度下降后的错杀机会。",
    "三、仓位管理：单板块不超过总仓位的两成。"
  ];
  const recipe = {
    version: 1,
    palette: theme.key,
    title,
    subtitle: `${theme.title} · ${new Date().toLocaleDateString("zh-CN", { timeZone: "Asia/Shanghai" })}`,
    keywords: kw,
    scenes: [
      { type: "open", title, subtitle: theme.title, kw, dur: 8 },
      { type: "ticker", head: "实时快照", dur: 10, quote: { name: `${top}指数示意`, start: 3000 + seed % 400 } },
      { type: "points", head: "核心观点", items: points, dur: 24 },
      { type: "chart", head: "数据图解", chart: { type: chart, seed, title: `${top}近60日走势（模拟）`, source: "华股数据实验室 · 示意数据" }, dur: 14 },
      { type: "action", head: "操作要点", items: actions, dur: 12 },
      { type: "risk", head: "风险提示", text: "本视频由关键词模板自动生成，所有数据均为模拟示意，不构成任何投资建议。", dur: 8 },
      { type: "end", text: "华股网 HUASTOCK.COM", dur: 5 }
    ],
    voice: [
      `欢迎收看华股网${theme.title}，本期关键词：${kw.join("、")}。`,
      `我们先用一组快照数据，看看${top}近期的整体状态。`,
      `围绕这些关键词，有四个核心观察。`,
      `从图上看，趋势结构比单日涨跌更重要。`,
      `落到操作层面，给出三条要点。`,
      `最后是风险提示。`,
      `感谢观看，更多内容请访问华股网。`
    ]
  };
  return { title, keywords: kw, durationSec: dur, recipe };
}

async function llmRecipe(keywords, style) {
  const key = process.env.OPENAI_API_KEY || process.env.AI_API_KEY || "";
  const base = process.env.AI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  if (!key) return null;
  const sys = `你是A股财经短视频编导。根据关键词生成一个"解盘视频"分镜脚本，输出严格JSON，不要markdown。结构：{"title":string,"keywords":string[],"durationSec":number,"recipe":{"version":1,"palette":"index|sector|fund|macro|method","title":string,"subtitle":string,"keywords":string[],"scenes":[{"type":"open|ticker|points|chart|action|risk|end","dur":number, ...场景字段}],"voice":string[]}。scenes必须依次包含 open(含title/subtitle/kw)、ticker(含head)、points(含head和4个{h,b})、chart(含head和chart:{type:candle|line|bar|hbar|donut,seed:int,title,source})、action(含head和3条items)、risk(含head和text)、end(含text)。voice为每段旁白文本。内容专业克制，数据表述用"示意"，不构成投资建议。`;
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: sys },
          { role: "user", content: `关键词：${keywords}${style ? `\n风格：${style}` : ""}` }
        ],
        temperature: 0.7
      })
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data.choices?.[0]?.message?.content || "";
    const json = JSON.parse(text.replace(/^```json\s*|\s*```$/g, "").trim());
    if (!json || !json.recipe || !Array.isArray(json.recipe.scenes)) return null;
    return { title: json.title || keywords, keywords: json.keywords || [], durationSec: json.durationSec || 80, recipe: json.recipe };
  } catch {
    return null;
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
  try {
    if (!isAdmin(req)) return sendJson(res, 401, { error: "需要管理员登录" });
    const body = await readBody(req);
    const keywords = str(body.keywords, 120);
    if (!keywords || keywords.replace(/[\s,，、]/g, "").length < 2) {
      return sendJson(res, 400, { error: "请至少输入一个关键词" });
    }
    const style = str(body.style, 40);
    const llm = await llmRecipe(keywords, style);
    const recipe = llm || makeRecipe(keywords, style);
    return sendJson(res, 200, { ok: true, source: llm ? "llm" : "template", ...recipe });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: String(e.message || e) });
  }
};