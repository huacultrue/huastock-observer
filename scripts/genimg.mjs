import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire("C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/");
const { createCanvas, GlobalFonts } = require("@napi-rs/canvas");

const ROOT = join(import.meta.dirname, "..");
const OUT = join(ROOT, "assets", "img");
mkdirSync(OUT, { recursive: true });

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ridge(ctx, w, h, seed, baseY, amp, color, alpha, width = 2) {
  const rng = mulberry32(seed);
  const n = 6 + Math.floor(rng() * 5);
  const pts = [];
  let v = 0.5;
  for (let i = 0; i <= n; i++) {
    v += (rng() - 0.48) * 0.34;
    v = Math.max(0.05, Math.min(0.95, v));
    pts.push(v);
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(-20, baseY);
  const seg = (w + 40) / n;
  for (let i = 0; i <= n; i++) {
    const x = -20 + seg * i;
    const y = baseY - pts[i] * amp;
    if (i === 0) ctx.lineTo(x, y);
    else {
      const px = -20 + seg * (i - 1);
      const py = baseY - pts[i - 1] * amp;
      ctx.bezierCurveTo(px + seg / 3, py, x - seg / 3, y, x, y);
    }
  }
  ctx.lineTo(w + 20, baseY);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.globalAlpha = Math.min(1, alpha + 0.25);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function grid(ctx, w, h, gap, color, alpha) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1;
  for (let x = 0; x <= w; x += gap) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  for (let y = 0; y <= h; y += gap) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
  ctx.restore();
}

function candles(ctx, x, y, w, h, seed, count, color, alpha) {
  const rng = mulberry32(seed);
  ctx.save();
  ctx.globalAlpha = alpha;
  const bw = w / (count * 1.6);
  let price = 0.5;
  for (let i = 0; i < count; i++) {
    const open = price;
    const close = open + (rng() - 0.42) * 0.16;
    price = close;
    const hi = Math.max(open, close) + rng() * 0.05;
    const lo = Math.min(open, close) - rng() * 0.05;
    const px = x + bw * 0.8 + i * (w / count);
    const up = close >= open;
    ctx.strokeStyle = color;
    ctx.fillStyle = up ? color : "rgba(0,0,0,0)";
    const yO = y + (1 - open) * h, yC = y + (1 - close) * h;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(px, y + (1 - hi) * h);
    ctx.lineTo(px, y + (1 - lo) * h);
    ctx.stroke();
    const top = Math.min(yO, yC);
    ctx.fillRect(px - bw / 2, top, bw, Math.max(1.5, Math.abs(yC - yO)));
    ctx.strokeRect(px - bw / 2, top, bw, Math.max(1.5, Math.abs(yC - yO)));
  }
  ctx.restore();
}

function hero(w, h, seed, label, out) {
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#1c3a5e"); g.addColorStop(0.55, "#16233b"); g.addColorStop(1, "#0f1a2a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  grid(ctx, w, h, Math.round(w / 18), "#7d93b5", 0.06);
  ridge(ctx, w, h, seed + 1, h * 0.72, h * 0.45, "#2c4a6e", 0.5);
  ridge(ctx, w, h, seed + 2, h * 0.84, h * 0.5, "#b3271e", 0.32);
  ridge(ctx, w, h, seed + 3, h * 1.0, h * 0.55, "#0d1522", 0.65);
  candles(ctx, w * 0.06, h * 0.18, w * 0.36, h * 0.5, seed, 14, "#e8948d", 0.5);
  ctx.fillStyle = "#eef1f6";
  ctx.globalAlpha = 0.16;
  ctx.fillRect(0, 0, w, 6);
  ctx.fillRect(0, h - 6, w, 6);
  ctx.globalAlpha = 1;
  if (label) {
    ctx.font = `600 ${Math.round(w / 36)}px "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = "rgba(238,241,246,0.78)";
    ctx.fillText("HUASTOCK · " + label, w * 0.05, h * 0.12);
  }
  ctx.fillStyle = "#b3271e";
  ctx.fillRect(w * 0.05, h * 0.16, 30, 4);
  writeFileSync(join(OUT, out), canvas.toBuffer("image/png"));
  console.log("[img]", out);
}

hero(960, 480, 1127, "策略研判", "hero-lead.png");
hero(560, 373, 1126, "收盘点评", "hero-a49.png");
hero(560, 373, 1126 + 1, "视频解盘", "hero-a48.png");
hero(960, 540, 808, "环球市场", "hero-ext.png");

/* OG 封面 */
{
  const w = 1200, h = 630;
  const canvas = createCanvas(w, h);
  const ctx = canvas.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, "#1c3a5e"); g.addColorStop(0.6, "#16233b"); g.addColorStop(1, "#0e1726");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  grid(ctx, w, h, 60, "#7d93b5", 0.05);
  ridge(ctx, w, h, 551, h * 0.74, h * 0.5, "#2c4a6e", 0.45);
  ridge(ctx, w, h, 552, h * 0.88, h * 0.5, "#b3271e", 0.3);
  candles(ctx, 90, h * 0.2, w - 180, h * 0.42, 551, 22, "#e8948d", 0.45);
  ctx.fillStyle = "#b3271e";
  ctx.fillRect(90, 108, 46, 8);
  ctx.font = '700 88px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = "#eef1f6";
  ctx.fillText("华股网", 90, 220);
  ctx.font = '400 30px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = "#9db0cc";
  ctx.fillText("HUASTOCK.COM · 理性观察 · 价值参考", 94, 268);
  ctx.font = '400 24px "Microsoft YaHei", sans-serif';
  ctx.fillStyle = "#7d8ca9";
  ctx.fillText("A股资讯 · 解盘视频 · 读者问答", 94, 316);
  writeFileSync(join(OUT, "og-cover.png"), canvas.toBuffer("image/png"));
  console.log("[img] og-cover.png");
}

/* 图标 */
for (const size of [192, 512]) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const r = size * 0.13;
  ctx.beginPath();
  ctx.roundRect(0, 0, size, size, r);
  ctx.fillStyle = "#b3271e";
  ctx.fill();
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = size * 0.075;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(size * 0.24, size * 0.62);
  ctx.lineTo(size * 0.42, size * 0.62);
  ctx.lineTo(size * 0.42, size * 0.44);
  ctx.lineTo(size * 0.58, size * 0.44);
  ctx.lineTo(size * 0.58, size * 0.72);
  ctx.lineTo(size * 0.76, size * 0.72);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(size * 0.24, size * 0.24);
  ctx.lineTo(size * 0.76, size * 0.24);
  ctx.lineWidth = size * 0.05;
  ctx.globalAlpha = 0.35;
  ctx.stroke();
  ctx.globalAlpha = 1;
  writeFileSync(join(OUT, `icon-${size}.png`), canvas.toBuffer("image/png"));
  console.log(`[img] icon-${size}.png`);
}

console.log("[img] 完成 ✔");