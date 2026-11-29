import { renderChartSVG } from "./charts.mjs";

const W = 1280, H = 720;
const FONTS = { serif: '"Songti SC","STSong","SimSun",serif', sans: '"Microsoft YaHei","PingFang SC",sans-serif' };
const EASE = (t) => 1 - Math.pow(1 - t, 3);
const esc = (s) => String(s == null ? "" : s);

function wrap(ctx, text, maxW) {
  const lines = [];
  let line = "";
  for (const ch of String(text)) {
    if (ctx.measureText(line + ch).width > maxW) { lines.push(line); line = ch; }
    else line += ch;
  }
  if (line) lines.push(line);
  return lines;
}

async function svgImage(spec) {
  const svg = renderChartSVG(spec);
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

export function mountPlayer(container, video, opts = {}) {
  const recipe = video.recipe || video;
  const scenes = recipe.scenes || [];
  const voice = recipe.voice || [];
  const total = scenes.reduce((s, x) => s + (x.dur || 8), 0);
  const stage = document.createElement("div");
  stage.className = "player-stage";
  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const sub = document.createElement("div");
  sub.className = "sub-track";
  sub.innerHTML = "<span></span>";
  stage.append(canvas, sub);
  const bar = document.createElement("div");
  bar.className = "player-bar";
  bar.innerHTML = `<button data-act="toggle">播放</button><button data-act="restart">重播</button><input type="range" min="0" max="1000" value="0" step="1" aria-label="进度"><span class="p-time">0:00 / ${fmtTime(total)}</span><button data-act="voice">旁白 关</button>${opts.exportable ? '<button data-act="export">导出 WebM</button>' : ""}<button data-act="fs">全屏</button>`;
  container.innerHTML = "";
  container.append(stage, bar);
  const ctx = canvas.getContext("2d");

  let chartImg = null;
  let chartScene = scenes.find((s) => s.type === "chart");
  if (chartScene) svgImage(chartScene.chart).then((img) => (chartImg = img)).catch(() => {});

  let t = 0, playing = false, lastTs = 0, speed = 1, ttsOn = false, utter = null;
  const state = { voiceIndex: -1 };

  function fmtTime(sec) { return `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`; }
  function sceneAt(sec) {
    let acc = 0;
    for (let i = 0; i < scenes.length; i++) {
      const d = scenes[i].dur || 8;
      if (sec < acc + d) return { i, p: (sec - acc) / d, scene: scenes[i], start: acc };
      acc += d;
    }
    const i = scenes.length - 1;
    return { i, p: 1, scene: scenes[i], start: acc - (scenes[i].dur || 8) };
  }
  function speak(i) {
    if (state.voiceIndex === i) return;
    state.voiceIndex = i;
    if (ttsOn && "speechSynthesis" in window) {
      try { speechSynthesis.cancel(); } catch {}
      const text = voice[i] || "";
      if (text) {
        utter = new SpeechSynthesisUtterance(text);
        utter.lang = "zh-CN";
        utter.rate = 1.05;
        speechSynthesis.speak(utter);
      }
    }
    sub.firstElementChild.textContent = voice[i] || "";
  }

  function drawBg() {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#1a2946"); g.addColorStop(0.55, "#101a2c"); g.addColorStop(1, "#0c1420");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(120,140,180,0.08)"; ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.fillStyle = "rgba(233,148,141,0.85)";
    ctx.font = `600 20px ${FONTS.sans}`;
    ctx.textAlign = "right";
    ctx.fillText("HUASTOCK · 华股网", W - 46, 48);
    ctx.textAlign = "left";
    ctx.fillStyle = "#b3271e";
    ctx.fillRect(46, 40, 34, 5);
  }

  function fadeText(text, x, y, font, color, p, maxW) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, EASE(Math.min(1, p * 2.4)));
    ctx.font = font; ctx.fillStyle = color;
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 10;
    const lines = wrap(ctx, text, maxW);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * (parseInt(font) * 1.35)));
    ctx.restore();
    return lines.length;
  }

  function drawScene({ scene, p, i }) {
    speak(i);
    const serif = FONTS.serif;
    if (scene.type === "open") {
      drawBg();
      const ea = EASE(Math.min(1, p * 2));
      ctx.save();
      ctx.globalAlpha = ea;
      ctx.fillStyle = "#e8948d"; ctx.font = `600 26px ${FONTS.sans}`;
      ctx.fillText((recipe.keywords || []).join(" · ").toUpperCase(), 100, 240);
      ctx.restore();
      fadeText(scene.title || recipe.title || "解盘", 100, 330, `700 68px ${serif}`, "#eef1f6", p, 1000);
      if (p > 0.45) fadeText(scene.subtitle || recipe.subtitle || "", 100, 420, `400 30px ${FONTS.sans}`, "#8a97b0", (p - 0.45) / 0.55, 900);
      ctx.strokeStyle = "#b3271e"; ctx.lineWidth = 3;
      ctx.globalAlpha = EASE(p);
      ctx.beginPath(); ctx.moveTo(100, 520); ctx.lineTo(100 + 180 * EASE(p), 520); ctx.stroke();
      ctx.globalAlpha = 1;
    } else if (scene.type === "ticker") {
      drawBg();
      const q = scene.quote || { name: "上证指数示意", start: 3200 };
      const target = Number.isFinite(q.pct) ? q.pct : 2.12;
      const price = q.start * (1 + (target / 100) * EASE(Math.min(1, p * 1.6)));
      const pct = (target * EASE(Math.min(1, p * 1.6))).toFixed(2);
      fadeText(scene.head || "实时快照", 100, 170, `700 40px ${serif}`, "#eef1f6", p, 800);
      ctx.font = `700 110px ${serif}`; ctx.fillStyle = "#ff8a80";
      ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 14;
      ctx.fillText(price.toFixed(2), 100, 360);
      ctx.shadowBlur = 0;
      ctx.font = `600 40px ${FONTS.sans}`;
      ctx.fillStyle = "#ff8a80";
      ctx.fillText(`${target >= 0 ? "+" : ""}${pct}%`, 100 + ctx.measureText(price.toFixed(2)).width + 240, 360);
      ctx.fillStyle = "#8a97b0"; ctx.font = `400 26px ${FONTS.sans}`;
      ctx.fillText(q.name + (q.real ? "（数据：交易所行情）" : "（模拟数据）"), 100, 430);
      const bw = 300 * EASE(Math.min(1, p));
      ctx.fillStyle = "rgba(179,39,30,.75)";
      ctx.fillRect(100, 500, bw, 10);
    } else if (scene.type === "points" || scene.type === "action") {
      drawBg();
      fadeText(scene.head || "核心观点", 100, 150, `700 42px ${serif}`, "#eef1f6", p, 800);
      const items = scene.items || [];
      items.forEach((it, idx) => {
        const local = Math.max(0, Math.min(1, (p * (items.length + 0.5) - idx * 0.9)));
        if (local <= 0) return;
        const y = 230 + idx * 118;
        ctx.save();
        ctx.globalAlpha = EASE(local);
        ctx.fillStyle = "#e8948d"; ctx.font = `600 30px ${FONTS.sans}`;
        const h = it.h || "";
        ctx.fillText(`0${idx + 1}  ${h}`, 100, y);
        ctx.fillStyle = "#c3cddd"; ctx.font = `400 28px ${FONTS.sans}`;
        const bodyLines = wrap(ctx, it.b || it, 1020).slice(0, 2);
        bodyLines.forEach((l, li) => ctx.fillText(l, 100, y + 44 + li * 40));
        ctx.restore();
      });
    } else if (scene.type === "chart") {
      drawBg();
      fadeText(scene.head || "数据图解", 100, 150, `700 42px ${serif}`, "#eef1f6", p, 800);
      if (chartImg) {
        const a = EASE(Math.min(1, p * 1.8));
        ctx.save();
        ctx.globalAlpha = a;
        const cw = 1000, chh = 440;
        ctx.drawImage(chartImg, 120, 190, cw, chh);
        if (p > 0.55) {
          const sx = 120 + ((p - 0.55) / 0.45) * 1080;
          const g = ctx.createLinearGradient(sx - 70, 0, sx + 40, 0);
          g.addColorStop(0, "rgba(232,148,141,0)"); g.addColorStop(0.5, "rgba(232,148,141,0.16)"); g.addColorStop(1, "rgba(232,148,141,0)");
          ctx.fillStyle = g;
          ctx.fillRect(sx - 70, 190, 110, chh);
        }
        ctx.restore();
      } else {
        ctx.fillStyle = "#8a97b0"; ctx.font = `400 30px ${FONTS.sans}`;
        ctx.fillText("图表生成中…", 100, 300);
      }
    } else if (scene.type === "risk") {
      drawBg();
      const a = EASE(p);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.strokeStyle = "#e3c98a"; ctx.setLineDash([12, 8]); ctx.lineWidth = 2;
      ctx.strokeRect(140, 200, 1000, 260);
      ctx.setLineDash([]);
      ctx.fillStyle = "#e3c98a"; ctx.font = `600 34px ${FONTS.sans}`;
      ctx.fillText(scene.head || "风险提示", 180, 270);
      ctx.fillStyle = "#c3cddd"; ctx.font = `400 30px ${FONTS.sans}`;
      wrap(ctx, scene.text || "", 920).slice(0, 3).forEach((l, i) => ctx.fillText(l, 180, 330 + i * 48));
      ctx.restore();
    } else if (scene.type === "end") {
      drawBg();
      fadeText(scene.text || "华股网 HUASTOCK.COM", 340, 350, `700 52px ${serif}`, "#eef1f6", p, 800);
      ctx.fillStyle = "#8a97b0"; ctx.font = `400 26px ${FONTS.sans}`;
      ctx.fillText("理性观察 · 价值参考 · www.huastock.com", 340, 420);
    } else {
      drawBg();
    }
    const prog = ctx.createLinearGradient(0, 0, W * (t / total), 0);
    prog.addColorStop(0, "#b3271e"); prog.addColorStop(1, "#e8948d");
    ctx.fillStyle = prog;
    ctx.fillRect(0, H - 6, W * (t / total), 6);
  }

  function frame(ts) {
    if (playing) {
      if (lastTs) t += ((ts - lastTs) / 1000) * speed;
      lastTs = ts;
      if (t >= total) { t = total; playing = false; updateBar(); }
    } else lastTs = ts;
    drawScene(sceneAt(t));
    requestAnimationFrame(frame);
  }
  let raf = 0;
  function loop() { if (!raf) raf = requestAnimationFrame(frame); }

  function updateBar() {
    bar.querySelector(".p-time").textContent = `${fmtTime(t)} / ${fmtTime(total)}`;
    bar.querySelector("input").value = Math.round((t / total) * 1000);
    bar.querySelector('[data-act="toggle"]').textContent = playing ? "暂停" : t >= total ? "重播" : "播放";
  }

  bar.addEventListener("click", async (ev) => {
    const act = ev.target.dataset?.act;
    if (!act) return;
    if (act === "toggle") { if (t >= total) t = 0; playing = !playing; if (playing) { try { speechSynthesis.resume(); } catch {} } else { try { speechSynthesis.pause(); } catch {} } }
    if (act === "restart") { t = 0; playing = true; state.voiceIndex = -1; }
    if (act === "voice") { ttsOn = !ttsOn; ev.target.textContent = `旁白 ${ttsOn ? "开" : "关"}`; if (!ttsOn && "speechSynthesis" in window) { try { speechSynthesis.cancel(); } catch {} } else { state.voiceIndex = -1; } }
    if (act === "fs") {
      if (document.fullscreenElement) document.exitFullscreen();
      else stage.requestFullscreen?.();
    }
    if (act === "export") {
      playing = true;
      const stream = canvas.captureStream(30);
      const rec = new MediaRecorder(stream, { mimeType: MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm" });
      const chunks = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        const blob = new Blob(chunks, { type: "video/webm" });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `${(recipe.title || "huastock").slice(0, 20)}-${Date.now()}.webm`;
        a.click();
      };
      rec.start();
      t = 0; state.voiceIndex = -1;
      const stopAt = setInterval(() => { if (t >= total || !playing) { clearInterval(stopAt); rec.stop(); } }, 400);
    }
    updateBar();
  });
  bar.querySelector("input").addEventListener("input", (ev) => {
    t = (Number(ev.target.value) / 1000) * total;
    state.voiceIndex = -1;
    updateBar();
  });

  loop();
  updateBar();
  if (opts.autoplay) { playing = true; }
  setInterval(updateBar, 300);
  return { play: () => (playing = true), pause: () => (playing = false), seek: (sec) => (t = sec), video, recipe };
}