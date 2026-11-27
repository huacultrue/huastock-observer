export const CATEGORIES = [
  { key: "strategy", name: "策略研判", desc: "盘面复盘、资金观察与仓位策略", accent: "#b3271e" },
  { key: "company", name: "公司观察", desc: "上市公司经营变化与财务线索", accent: "#1c3a5e" },
  { key: "industry", name: "行业纵深", desc: "产业链调研与景气度追踪", accent: "#4c7a9b" },
  { key: "macro", name: "宏观政策", desc: "宏观数据、货币财政与制度变化", accent: "#8a6d1f" },
  { key: "fund", name: "基金理财", desc: "公募、ETF与资产配置方法", accent: "#5c7a52" },
  { key: "global", name: "环球市场", desc: "海外市场与跨境资金流动", accent: "#6b5b7a" },
  { key: "edu", name: "投资课堂", desc: "从入门到进阶的投资方法论", accent: "#7a6a54" },
  { key: "data", name: "数据图解", desc: "一图读懂市场结构与变化", accent: "#2f5d50" }
];
export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.key, c]));