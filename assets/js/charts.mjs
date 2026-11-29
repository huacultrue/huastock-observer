export function mulberry32(seed) {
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
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => {
  if (Math.abs(n) >= 1e8) return (n / 1e8).toFixed(1) + "亿";
  if (Math.abs(n) >= 1e4) return (n / 1e4).toFixed(1) + "万";
  return String(Math.round(n * 100) / 100);
};
const PALETTE = ["#b3271e", "#1c3a5e", "#b98a2f", "#4c7a9b", "#5c7a52", "#7a5c6b", "#8a857a"];

function frame(W, H) {
  return { l: 44, r: 14, t: 40, b: 26, w: W - 58, h: H - 66 };
}
function axis(o, x0, x1, y0, y1) {
  return `<path d="M${x0} ${o.t} L${x0} ${y1} L${x1} ${y1}" fill="none" stroke="#c9c2b4" stroke-width="1"/>`;
}
function grid(o, x0, x1, ys) {
  let g = "";
  for (let i = 1; i < 5; i++) {
    const y = o.t + (o.h * i) / 5;
    g += `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="#eee9df" stroke-dasharray="3 4"/>`;
    const val = ys.max - ((ys.max - ys.min) * i) / 5;
    g += `<text x="${o.l - 6}" y="${y + 4}" text-anchor="end" class="ax">${fmt(val)}</text>`;
  }
  return g;
}
function head(title) {
  return `<text x="14" y="24" class="ct">${esc(title)}</text>`;
}
function foot(source, note) {
  return `<text x="706" y="330" text-anchor="end" class="cs">${esc(source)}${note ? " · " + esc(note) : ""}</text>`;
}

function genCandles(seed, n = 60) {
  const rng = mulberry32(hash(String(seed)) + 7);
  const candles = [];
  let price = 2800 + rng() * 900;
  let drift = (rng() - 0.42) * 6;
  for (let i = 0; i < n; i++) {
    if (i % 12 === 0) drift = (rng() - 0.45) * 7;
    const open = price;
    const close = open + drift + (rng() - 0.5) * 26;
    const high = Math.max(open, close) + rng() * 14;
    const low = Math.min(open, close) - rng() * 14;
    const vol = 0.4 + rng() * 1.1 + Math.abs(close - open) / 40;
    candles.push({ open, close, high, low, vol });
    price = close;
  }
  return candles;
}
function ma(candles, k) {
  return candles.map((_, i) => {
    const from = Math.max(0, i - k + 1);
    const slice = candles.slice(from, i + 1);
    return slice.reduce((s, c) => s + c.close, 0) / slice.length;
  });
}

function chartCandle(spec, W = 720, H = 340) {
  const n = Math.min(64, Math.max(24, spec.bars || 56));
  const candles = genCandles(spec.seed ?? 42, n);
  const o = frame(W, H);
  const highs = candles.map((c) => c.high), lows = candles.map((c) => c.low);
  const min = Math.min(...lows) * 0.995, max = Math.max(...highs) * 1.005;
  const x = (i) => o.l + (o.w * i) / (n - 1);
  const y = (v) => o.t + o.h * (1 - (v - min) / (max - min));
  const bw = Math.max(2.5, (o.w / n) * 0.55);
  let s = head(spec.title || "走势示意") + axis(o, o.l, o.l + o.w, o.t, o.t + o.h) + grid(o, o.l, o.l + o.w, { min, max });
  const volMax = Math.max(...candles.map((c) => c.vol));
  candles.forEach((c, i) => {
    const up = c.close >= c.open;
    const color = up ? "#c0392b" : "#1f8b58";
    const yo = y(c.open), yc = y(c.close);
    const top = Math.min(yo, yc), hgt = Math.max(1.2, Math.abs(yc - yo));
    s += `<line x1="${x(i)}" y1="${y(c.high)}" x2="${x(i)}" y2="${y(c.low)}" stroke="${color}" stroke-width="1"/>`;
    s += `<rect x="${x(i) - bw / 2}" y="${top}" width="${bw}" height="${hgt}" fill="${up ? color : "#fff"}" stroke="${color}" stroke-width="1"/>`;
    const vh = (c.vol / volMax) * 30;
    s += `<rect x="${x(i) - bw / 2}" y="${o.t + o.h - vh}" width="${bw}" height="${vh}" fill="${color}" opacity="0.28"/>`;
  });
  const line = (arr, color) => {
    let d = "";
    arr.forEach((v, i) => { d += (i ? "L" : "M") + x(i) + " " + y(v); });
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1.6" opacity="0.9"/>`;
  };
  s += line(ma(candles, 5), "#b98a2f") + line(ma(candles, 10), "#1c3a5e");
  s += foot(spec.source || "数据为模拟示意", spec.note);
  return s;
}

function seriesData(spec) {
  const rng = mulberry32(hash(String(spec.seed ?? 99) + (spec.title || "")));
  const n = spec.n || 12;
  return Array.from({ length: n }, (_, i) => 40 + rng() * 60 + i * (rng() * 4 - 1.2));
}
function chartLine(spec, W = 720, H = 340) {
  const o = frame(W, H);
  const real = spec.data ? (Array.isArray(spec.data[0]) ? spec.data : [spec.data]) : null;
  const count = real ? real[0].length : (spec.series || (spec.labels ? spec.labels.length : 12));
  const series = real
    ? real.map((d, k) => ({ name: spec.seriesNames?.[k] || ["本期", "对比"][k] || `序列${k + 1}`, data: d.map(Number), color: (spec.colors && spec.colors[k]) || PALETTE[k % PALETTE.length] }))
    : Array.from({ length: Math.min(4, spec.seriesCount || 2) }, (_, k) => {
        const rng = mulberry32(hash(String(spec.seed ?? 5) + k + (spec.title || "")));
        const drift = k === 0 ? 2 : -1;
        const data = Array.from({ length: count }, (_, i) => 50 + rng() * 30 + i * drift * (1 + rng()));
        return { name: spec.seriesNames?.[k] || ["本期", "上期", "参考"][k] || `序列${k + 1}`, data, color: PALETTE[k % PALETTE.length] };
      });
  const all = series.flatMap((s) => s.data);
  const lo = Math.min(...all), hi = Math.max(...all);
  const pad = Math.max(Math.abs(hi) * 0.04, (hi - lo) * 0.12 || 1);
  const min = real ? lo - pad : lo * 0.9;
  const max = real ? hi + pad : hi * 1.05;
  const x = (i) => o.l + (o.w * i) / (count - 1);
  const y = (v) => o.t + o.h * (1 - (v - min) / (max - min));
  let s = head(spec.title || "对比示意") + axis(o, o.l, o.l + o.w, o.t, o.t + o.h) + grid(o, o.l, o.l + o.w, { min, max });
  series.forEach((se, k) => {
    let d = "";
    se.data.forEach((v, i) => { d += (i ? "L" : "M") + x(i) + " " + y(v); });
    if (k === 0 && spec.area !== false) {
      s += `<path d="${d}L${x(count - 1)} ${o.t + o.h} L${x(0)} ${o.t + o.h} Z" fill="${se.color}" opacity="0.07"/>`;
    }
    s += `<path d="${d}" fill="none" stroke="${se.color}" stroke-width="2"/>`;
    s += `<circle cx="${x(count - 1)}" cy="${y(se.data[count - 1])}" r="3.2" fill="${se.color}"/>`;
  });
  (spec.labels || []).forEach((lb, i) => {
    if (!lb || i % Math.max(1, Math.ceil(count / 8)) !== 0) return;
    s += `<text x="${x(i)}" y="${o.t + o.h + 16}" text-anchor="middle" class="ax">${esc(lb)}</text>`;
  });
  const lx = o.l + 4;
  series.forEach((se, k) => {
    s += `<circle cx="${lx}" cy="${o.t + 8 + k * 16}" r="3.5" fill="${se.color}"/>`;
    s += `<text x="${lx + 8}" y="${o.t + 12 + k * 16}" class="lg">${esc(se.name)}</text>`;
  });
  s += foot(spec.source || "数据为模拟示意", spec.note);
  return s;
}

function chartBar(spec, W = 720, H = 340) {
  const o = frame(W, H);
  const labels = spec.labels || ["一季", "二季", "三季度", "四季度"];
  const real = spec.data ? (Array.isArray(spec.data[0]) ? spec.data : [spec.data]) : null;
  const groups = real
    ? real.map((d, k) => ({ name: spec.seriesNames?.[k] || `系列${k + 1}`, data: d.map(Number), color: (spec.colors && spec.colors[k]) || PALETTE[k % PALETTE.length] }))
    : Array.from({ length: Math.min(3, spec.groups || 2) }, (_, k) => {
        const rng = mulberry32(hash(String(spec.seed ?? 11) + k + (spec.title || "")));
        return { name: spec.seriesNames?.[k] || ["今年", "去年"][k] || `组${k + 1}`, data: labels.map(() => 30 + rng() * 70), color: PALETTE[k % PALETTE.length] };
      });
  const allv = groups.flatMap((g) => g.data);
  const max = Math.max(...allv) * 1.1;
  const n = labels.length;
  const slot = o.w / n;
  const bw = Math.min(26, (slot * 0.6) / groups.length);
  let s = head(spec.title || "对比示意") + axis(o, o.l, o.l + o.w, o.t, o.t + o.h) + grid(o, o.l, o.l + o.w, { min: 0, max });
  groups.forEach((g, k) => {
    g.data.forEach((v, i) => {
      const h = (v / max) * o.h;
      const x = o.l + slot * i + slot * 0.2 + k * bw;
      s += `<rect x="${x}" y="${o.t + o.h - h}" width="${bw - 3}" height="${h}" fill="${g.color}" ${k === 1 ? 'opacity="0.55"' : ""}/>`;
      s += `<text x="${x + (bw - 3) / 2}" y="${o.t + o.h - h - 5}" text-anchor="middle" class="ax">${spec.decimals != null ? v.toFixed(spec.decimals) : (Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10)}</text>`;
    });
  });
  labels.forEach((lb, i) => {
    s += `<text x="${o.l + slot * i + slot / 2}" y="${o.t + o.h + 16}" text-anchor="middle" class="ax">${esc(lb)}</text>`;
  });
  groups.forEach((g, k) => {
    s += `<rect x="${o.l + 4 + k * 76}" y="${o.t + 2}" width="9" height="9" fill="${g.color}" ${k === 1 ? 'opacity="0.55"' : ""}/>`;
    s += `<text x="${o.l + 17 + k * 76}" y="${o.t + 11}" class="lg">${esc(g.name)}</text>`;
  });
  s += foot(spec.source || "数据为模拟示意", spec.note);
  return s;
}

function chartHbar(spec, W = 720, H = 340) {
  const o = { l: 110, r: 70, t: 40, b: 20, w: W - 180, h: H - 60 };
  const rng = mulberry32(hash(String(spec.seed ?? 21) + (spec.title || "")));
  let items = (spec.items || []).map((it) => ({ label: it.label, value: Number(it.value) || 0 }));
  if (!items.length) items = ["机械设备", "电子", "化工", "医药", "汽车", "轻工", "钢铁", "食品"].map((label) => ({ label, value: 60 + rng() * 40 }));
  items.sort((a, b) => b.value - a.value);
  const max = items[0].value * 1.05;
  const n = items.length;
  const rh = Math.min(30, o.h / n - 8);
  let s = head(spec.title || "排名示意") + axis(o, o.l, o.l + o.w, o.t, o.t + o.h);
  items.forEach((it, i) => {
    const y = o.t + 12 + (i * o.h) / n;
    const w = (it.value / max) * o.w;
    const color = i < 3 ? "#b3271e" : i < 6 ? "#1c3a5e" : PALETTE[i % PALETTE.length];
    s += `<text x="${o.l - 8}" y="${y + rh / 2 + 4}" text-anchor="end" class="ax">${esc(it.label)}</text>`;
    s += `<rect x="${o.l}" y="${y}" width="${w}" height="${rh}" fill="${color}" opacity="${i < 3 ? 0.92 : 0.68}"/>`;
    s += `<text x="${o.l + w + 6}" y="${y + rh / 2 + 4}" class="ax" fill="#333">${spec.unit ? it.value + (spec.unit === "%" ? "%" : "") : fmt(it.value)}</text>`;
  });
  s += foot(spec.source || "数据为模拟示意", spec.note);
  return s;
}

function chartDonut(spec, W = 720, H = 340) {
  const cx = W / 2 - 40, cy = H / 2 + 8, R = Math.min(W, H) / 2 - 60;
  const rng = mulberry32(hash(String(spec.seed ?? 31) + (spec.title || "")));
  let items = (spec.items || []).map((it) => ({ label: it.label, value: Number(it.value) || 0 }));
  if (!items.length) items = ["主板", "创业板", "科创板", "北交所"].map((label) => ({ label, value: 40 + rng() * 30 }));
  const total = items.reduce((s2, i) => s2 + i.value, 0);
  let a0 = -Math.PI / 2;
  let s = head(spec.title || "结构示意");
  items.forEach((it, i) => {
    const a1 = a0 + (it.value / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const p = (a, r) => `${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`;
    const mid = (a0 + a1) / 2;
    const color = PALETTE[i % PALETTE.length];
    s += `<path d="M${p(a0, R)} A${R} ${R} 0 ${large} 1 ${p(a1, R)} L${p(a1, R * 0.58)} A${R * 0.58} ${R * 0.58} 0 ${large} 0 ${p(a0, R * 0.58)} Z" fill="${color}" opacity="0.88"/>`;
    s += `<text x="${cx + Math.cos(mid) * (R + 18)}" y="${cy + Math.sin(mid) * (R + 18)}" text-anchor="middle" class="ax">${Math.round((it.value / total) * 100)}%</text>`;
    a0 = a1;
  });
  const lx = W - 150;
  items.forEach((it, i) => {
    s += `<rect x="${lx}" y="${cy - 10 + i * 22 - (items.length * 11)}" width="9" height="9" fill="${PALETTE[i % PALETTE.length]}"/>`;
    s += `<text x="${lx + 14}" y="${cy - 2 + i * 22 - (items.length * 11)}" class="lg">${esc(it.label)}</text>`;
  });
  s += foot(spec.source || "数据为模拟示意", spec.note);
  return s;
}

const RENDERERS = { candle: chartCandle, line: chartLine, bar: chartBar, hbar: chartHbar, donut: chartDonut };

export function renderChartSVG(spec = {}) {
  const body = (RENDERERS[spec.type] || chartLine)(spec);
  return `<svg viewBox="0 0 720 340" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(spec.title || "图表")}"><style>.ax{font:10.5px -apple-system,"Segoe UI","Microsoft YaHei",sans-serif;fill:#8a857a}.ct{font:600 13px -apple-system,"Segoe UI","Microsoft YaHei",sans-serif;fill:#33312c}.cs{font:10px -apple-system,"Segoe UI","Microsoft YaHei",sans-serif;fill:#a39e93}.lg{font:10.5px -apple-system,"Segoe UI","Microsoft YaHei",sans-serif;fill:#5f5b52}</style>${body}</svg>`;
}

export function sparkline(seed, w = 90, h = 28) {
  const data = seriesData({ seed, n: 24 });
  const min = Math.min(...data), max = Math.max(...data);
  const x = (i) => (w * i) / (data.length - 1);
  const y = (v) => h - ((v - min) / (max - min)) * (h - 4) - 2;
  let d = "";
  data.forEach((v, i) => { d += (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1); });
  const up = data[data.length - 1] >= data[0];
  const color = up ? "#c0392b" : "#1f8b58";
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="1.5"/></svg>`;
}