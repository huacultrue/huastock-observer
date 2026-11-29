export const SEED_VIDEOS = [
  {
    id: "v-nov26", kind: "recipe", ai: false,
    title: "11月26日收盘解盘：冲高回落之后",
    desc: "指数冲高回落的完整拆解：高位板块的出货路径、防御资产的承接力度，以及未来两天需要确认的两个信号。",
    author: "林望舒", publishedAt: "2026-11-26T16:30+08:00", durationSec: 78,
    keywords: ["收盘解盘", "冲高回落", "高低切换"],
    recipe: {
      version: 1, palette: "index",
      title: "冲高回落之后", subtitle: "收盘解盘 · 2026-11-26",
      keywords: ["收盘解盘", "冲高回落", "高低切换"],
      scenes: [
        { type: "open", title: "冲高回落之后", subtitle: "收盘解盘 · 2026-11-26", kw: ["冲高回落", "高低切换"], dur: 8 },
        { type: "ticker", head: "盘面快照", quote: { name: "上证指数（模拟）", start: 3285 }, dur: 10 },
        { type: "points", head: "核心观点", items: [
          { h: "议价结构", b: "早盘修复在午后被获利盘打断，本质是一次公开换手议价。" },
          { h: "分时背离", b: "高位股与低位股的分时背离明显，增量资金仍在存量范围内博弈。" },
          { h: "承接干净", b: "午后回落时防御类资产承接干净，资金偏好分层清晰。" },
          { h: "等待确认", b: "给切换一个验证窗口，比急于表态更有价值。" }
        ], dur: 26 },
        { type: "chart", head: "量价结构", chart: { type: "candle", seed: 1126, bars: 48, title: "当日量价结构（模拟）", source: "华股数据实验室 · 模拟数据" }, dur: 14 },
        { type: "action", head: "观察要点", items: [
          "一、高位板块回撤能否在10日线附近获得承接。",
          "二、低位补涨品种能否走出持续性，而非单日脉冲。",
          "三、明日量能留存率：缩回六成以下视为脉冲。"
        ], dur: 12 },
        { type: "risk", head: "风险提示", text: "本视频数据均为模拟示意，仅演示栏目形态，不构成任何投资建议。", dur: 7 },
        { type: "end", text: "华股网 HUASTOCK.COM", dur: 5 }
      ],
      voice: [
        "欢迎收看华股网收盘解盘，11月26日。",
        "先看当天的盘面快照。",
        "四个核心观点，带你看懂今天的冲高回落。",
        "从量价结构看，议价还在继续。",
        "明天需要确认的三个观察点。",
        "最后是风险提示。",
        "感谢观看，更多内容请访问华股网。"
      ]
    }
  },
  {
    id: "v-nov03", kind: "recipe", ai: false,
    title: "十一月策略快评：业绩验证期的确定性排序",
    desc: "三季报余温与年底估值切换相遇的十一月，策略主线不是预测谁涨，而是在四层确定性排序里完成仓位分配。",
    author: "林望舒", publishedAt: "2026-11-03T08:00+08:00", durationSec: 72,
    keywords: ["月度策略", "业绩验证", "估值切换"],
    recipe: {
      version: 1, palette: "strategy",
      title: "十一月策略", subtitle: "业绩验证期 · 确定性排序",
      keywords: ["月度策略", "估值切换"],
      scenes: [
        { type: "open", title: "十一月策略", subtitle: "业绩验证期 · 确定性排序", kw: ["月度策略", "估值切换"], dur: 8 },
        { type: "points", head: "四层确定性", items: [
          { h: "第一层", b: "业绩已验证、分红稳定的资产——估值切换确定性最高。" },
          { h: "第二层", b: "订单能见度延伸到明年的成长资产——业绩确定性高。" },
          { h: "第三层", b: "政策与资金双支撑的方向——主题确定性高。" },
          { h: "第四层", b: "困境反转候选——赔率高、确定性最低，控制仓位试错。" }
        ], dur: 26 },
        { type: "chart", head: "仓位分配", chart: { type: "bar", seed: 1411, labels: ["一层", "二层", "三层", "四层"], seriesNames: ["建议权重"], title: "四层资产的仓位分配（模拟）", source: "华股数据实验室 · 模拟测算" }, dur: 14 },
        { type: "action", head: "纪律", items: [
          "一、任何资产跌出本层验证标准，降层处理。",
          "二、降层不是止损信号，是纠错信号。",
          "三、确定性排序的价值在纠错，不在选股。"
        ], dur: 12 },
        { type: "risk", head: "风险提示", text: "本视频数据均为模拟示意，不构成任何投资建议。", dur: 7 },
        { type: "end", text: "华股网 HUASTOCK.COM", dur: 5 }
      ],
      voice: [
        "十一月策略快评：在业绩验证期寻找确定性。",
        "四层确定性排序，从高到低。",
        "仓位分配如图所示。",
        "验证期的纪律只有一条。",
        "最后是风险提示。",
        "感谢观看，更多内容请访问华股网。"
      ]
    }
  },
  {
    id: "v-oct31", kind: "recipe", ai: true,
    title: "AI生成：股债性价比天平的三分钟速读",
    desc: "输入关键词“股债性价比”，AI视频工作室自动生成分镜与解说脚本。本片用于演示关键词成片能力，数据为模拟。",
    author: "华股网视频部", publishedAt: "2026-10-31T18:00+08:00", durationSec: 68,
    keywords: ["股债性价比", "股息率", "债券"],
    recipe: {
      version: 1, palette: "fund",
      title: "股债性价比天平", subtitle: "数据图解 · AI 生成演示",
      keywords: ["股债性价比", "股息率", "债券"],
      scenes: [
        { type: "open", title: "股债性价比天平", subtitle: "数据图解 · AI 生成", kw: ["股债性价比", "股息率"], dur: 8 },
        { type: "points", head: "三个读数", items: [
          { h: "天平两端", b: "一端是沪深300股息率，一端是十年期国债收益率。" },
          { h: "历史分位", b: "利差处于近十年偏高区间，中长期风向标价值大于择时价值。" },
          { h: "因子拆解", b: "利差走阔由利率下行、分红提升与股价回落共同贡献。" }
        ], dur: 22 },
        { type: "chart", head: "历史轨迹", chart: { type: "line", seed: 611, seriesNames: ["利差", "十年均值"], labels: ["2016","2018","2020","2022","2024","2026"], title: "股债利差的历史轨迹（模拟）", source: "华股数据实验室 · 模拟数据" }, dur: 14 },
        { type: "risk", head: "风险提示", text: "本视频由关键词模板自动生成，数据均为模拟示意，不构成投资建议。", dur: 7 },
        { type: "end", text: "华股网 HUASTOCK.COM", dur: 5 }
      ],
      voice: [
        "本期关键词：股债性价比。",
        "天平的三个读数。",
        "历史轨迹如图。",
        "风险提示。",
        "感谢观看。"
      ]
    }
  }
,
  {
    id: "v-nov27", kind: "recipe", ai: false,
    title: "11月27日收盘解盘：2万亿之后",
    desc: "沪指涨3.73%、创业板指涨11.61%、两市成交2.02万亿。这一期把午后那根直线拆开看：谁在买、买了什么、明天要验证什么。",
    author: "林望舒", publishedAt: "2026-11-27T18:00+08:00", durationSec: 84,
    keywords: ["收盘解盘", "2万亿", "政策组合拳"],
    recipe: {
      version: 1, palette: "index",
      title: "2万亿之后", subtitle: "收盘解盘 · 2026-11-27",
      keywords: ["收盘解盘", "2万亿", "政策组合拳"],
      scenes: [
        { type: "open", title: "2万亿之后", subtitle: "收盘解盘 · 2026-11-27", kw: ["放量大涨", "政策组合拳"], dur: 8 },
        { type: "ticker", head: "收盘快照", quote: { name: "上证指数", start: 3476.8, pct: 3.73, real: false }, dur: 9 },
        { type: "points", head: "三个判断", items: [
          { h: "量能", b: "成交20172亿，较前一日增加6913亿，历史第五高。" },
          { h: "广度", b: "5300余只上涨、400余只涨停，20cm品种集中出现。" },
          { h: "结构", b: "科技与券商领涨，银行、煤炭、家电逆势下跌，典型高低切换。" },
          { h: "触发", b: "国常会稳市表述、央行金融稳定报告、融资保证金下调同日落地。" }
        ], dur: 26 },
        { type: "chart", head: "指数弹性", chart: { type: "hbar", items: [ { label: "科创50", value: 15.07 }, { label: "创业板指", value: 11.61 }, { label: "北证50", value: 10.0 }, { label: "深证成指", value: 7.24 }, { label: "上证指数", value: 3.73 } ], unit: "%", title: "11月27日主要指数涨跌幅", source: "交易所收盘行情" }, dur: 14 },
        { type: "action", head: "明天验证三点", items: [
          "一、成交额能否守住1.6万亿，低于此数视为脉冲。",
          "二、3476—3490点缺口是否被回补。",
          "三、银行、煤炭能否止跌，决定切换是否完成。"
        ], dur: 12 },
        { type: "risk", head: "风险提示", text: "本视频为盘面复盘，不构成任何投资建议。市场有风险，投资需谨慎。", dur: 7 },
        { type: "end", text: "华股网 HUASTOCK.COM", dur: 5 }
      ],
      voice: [
        "欢迎收看华股网收盘解盘，11月27日。",
        "先看收盘快照。",
        "三个判断，带你看懂这两万亿。",
        "指数弹性排序如图。",
        "明天需要验证的三点。",
        "最后是风险提示。",
        "感谢观看，更多内容请访问华股网。"
      ]
    }
  },
  {
    id: "v-nov28", kind: "recipe", ai: true,
    title: "AI生成：大涨之后的三条线索",
    desc: "在视频工作室输入关键词“大涨之后”“缺口”“两融”，系统自动生成分镜与解说。本期用于演示关键词成片能力。",
    author: "华股网视频部", publishedAt: "2026-11-28T19:30+08:00", durationSec: 76,
    keywords: ["大涨之后", "缺口", "两融"],
    recipe: {
      version: 1, palette: "strategy",
      title: "大涨之后的三条线索", subtitle: "周末复盘 · AI 生成",
      keywords: ["大涨之后", "缺口", "两融"],
      scenes: [
        { type: "open", title: "大涨之后的三条线索", subtitle: "周末复盘 · AI 生成", kw: ["缺口", "两融", "成交额"], dur: 8 },
        { type: "points", head: "三条线索", items: [
          { h: "缺口", b: "3476—3490点，周线级别，三个交易日内回补与否决定趋势级别。" },
          { h: "两融", b: "融资买入创新高但余额增幅有限，说明当日冲销的短线杠杆盘很多。" },
          { h: "成交额", b: "首日回落至前日八九成为常态，腰斩到1万亿以下需重新评估。" }
        ], dur: 24 },
        { type: "chart", head: "历史参照", chart: { type: "line", labels: ["T+1","T+2","T+3","T+5","T+10","T+20"], data: [[0.6,0.2,-0.4,-1.2,0.9,2.3],[0.8,0.5,0.3,0.8,1.6,3.1]], seriesNames: ["平均收益（%）","中位数收益（%）"], title: "创业板指单日涨超10%后的历史表现", source: "Wind历史数据回测 · 17个样本" }, dur: 14 },
        { type: "action", head: "下周三个观察点", items: [
          "一、11月30日融资保证金新政生效后的两融日增量。",
          "二、成交额是否维持在1.6万亿以上。",
          "三、大金融能否止跌，决定风格切换是否成立。"
        ], dur: 12 },
        { type: "risk", head: "风险提示", text: "本视频由关键词模板自动生成，历史统计样本有限，不构成投资建议。", dur: 7 },
        { type: "end", text: "华股网 HUASTOCK.COM", dur: 5 }
      ],
      voice: [
        "本期关键词：大涨之后。",
        "三条线索：缺口、两融、成交额。",
        "历史参照如图。",
        "下周三个观察点。",
        "风险提示。",
        "感谢观看。"
      ]
    }
  }
];

/* 按发布时间倒序，供页面与索引使用 */
export function sortedVideos() {
  return [...SEED_VIDEOS].sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1));
}
