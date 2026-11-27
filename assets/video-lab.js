const SERIF = '"Noto Serif SC", "Songti SC", STSong, Georgia, serif';
const SANS = '"Noto Sans SC", "Microsoft YaHei", sans-serif';

const topicHints = [
  { keys: ["缩量", "成交", "震荡", "盘面"], focus: "成交结构", thesis: "先看量能是否配合行业扩散，再判断震荡属于等待还是撤退。" },
  { keys: ["制造", "出海", "出口"], focus: "海外经营质量", thesis: "订单之外，要同时验证渠道、回款和区域盈利质量。" },
  { keys: ["财报", "业绩", "利润"], focus: "利润含金量", thesis: "把利润增速拆成主营、非经常损益和现金流三条线。" },
  { keys: ["AI", "算力", "科技"], focus: "订单兑现", thesis: "高景气需要用验收、回款和客户资本开支持续验证。" },
  { keys: ["红利", "股息", "分红"], focus: "现金回报", thesis: "高股息的关键不是数字最高，而是分红来源可持续。" },
  { keys: ["基金", "ETF", "配置"], focus: "组合纪律", thesis: "先确定风险预算，再决定宽基与行业工具的搭配。" },
  { keys: ["黄金", "大宗", "资源"], focus: "价格传导", thesis: "商品价格需要通过成本、产量和资产负债表传导到利润。" },
  { keys: ["消费", "家电", "医药"], focus: "需求验证", thesis: "关注终端销量、渠道库存和产品结构，而不是只看主题热度。" }
];

function escapeCanvasText(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

export function generateStoryboard(keyword, notes = "") {
  const cleanKeyword = escapeCanvasText(keyword || "A股市场观察").slice(0, 30);
  const match = topicHints.find((item) => item.keys.some((key) => cleanKeyword.includes(key)));
  const focus = match?.focus || "市场结构";
  const thesis = escapeCanvasText(notes || match?.thesis || "先确认逻辑，再跟踪数据，最后评估风险与估值是否匹配。");
  const shortThesis = thesis.length > 58 ? `${thesis.slice(0, 57)}…` : thesis;

  return {
    title: `${cleanKeyword}｜三分钟观察`,
    keyword: cleanKeyword,
    frames: [
      {
        kicker: "HUASTOCK VIEW / 01",
        title: cleanKeyword,
        subtitle: "把单日涨跌放回结构里看",
        body: shortThesis,
        label: "观点先导",
        accent: "#d5523f"
      },
      {
        kicker: "SIGNAL / 02",
        title: "先找可验证的信号",
        subtitle: focus,
        body: `观察线索一：${focus}是否出现连续变化。\n观察线索二：订单、价格与现金流能否互相印证。`,
        label: "数据验证",
        accent: "#c58a43"
      },
      {
        kicker: "RISK / 03",
        title: "把风险写在结论前面",
        subtitle: "什么情况说明判断失效",
        body: "若关键数据连续不及预期、交易拥挤度快速抬升，\n或估值已透支改善空间，应重新评估原有假设。",
        label: "风险清单",
        accent: "#5e8491"
      },
      {
        kicker: "NEXT / 04",
        title: "用条件句代替预测句",
        subtitle: "建立可持续的观察框架",
        body: "看数据 → 验证假设 → 更新概率 → 管理仓位。\n本文仅为样例信息梳理，不构成投资建议。",
        label: "行动清单",
        accent: "#16836c"
      }
    ]
  };
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 3) {
  const chars = Array.from(text);
  const lines = [];
  let line = "";
  for (const char of chars) {
    const next = line + char;
    if (ctx.measureText(next).width > maxWidth && line) {
      lines.push(line);
      line = char;
      if (lines.length >= maxLines - 1) break;
    } else {
      line = next;
    }
  }
  if (line && lines.length < maxLines) {
    const consumed = lines.join("").length + line.length;
    lines.push(consumed < chars.length ? `${line.slice(0, -1)}…` : line);
  }
  lines.forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
}

function drawGrid(ctx, width, height, color = "rgba(255,255,255,0.06)") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 80) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 80) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawChart(ctx, width, height, progress, accent) {
  const left = width * 0.58;
  const right = width - 72;
  const top = 120;
  const bottom = height - 118;
  const points = [0.49, 0.44, 0.52, 0.39, 0.42, 0.31, 0.35, 0.24, 0.28, 0.14];
  const count = Math.max(2, Math.floor(points.length * Math.min(1, progress)));
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i += 1) {
    const y = top + ((bottom - top) / 4) * i;
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
  }

  const pathPoints = points.slice(0, count).map((value, index) => ({
    x: left + (index / (points.length - 1)) * (right - left),
    y: top + value * (bottom - top)
  }));

  const gradient = ctx.createLinearGradient(0, top, 0, bottom);
  gradient.addColorStop(0, "rgba(213,82,63,0.35)");
  gradient.addColorStop(1, "rgba(213,82,63,0)");
  ctx.beginPath();
  pathPoints.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  const last = pathPoints.at(-1);
  ctx.lineTo(last.x, bottom);
  ctx.lineTo(pathPoints[0].x, bottom);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  pathPoints.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.shadowColor = `${accent}80`;
  ctx.shadowBlur = 16;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#fbf8f1";
  ctx.beginPath();
  ctx.arc(last.x, last.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export class VideoLab {
  constructor(canvas, onUpdate = () => {}) {
    this.canvas = canvas;
    this.canvas.width = 1280;
    this.canvas.height = 720;
    this.ctx = canvas.getContext("2d");
    this.storyboard = null;
    this.blob = null;
    this.blobUrl = "";
    this.recording = false;
    this.onUpdate = onUpdate;
  }

  generate(keyword, notes) {
    this.storyboard = generateStoryboard(keyword, notes);
    this.blob = null;
    if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
    this.blobUrl = "";
    this.drawFrame(0, 1);
    this.onUpdate({ storyboard: this.storyboard, blob: null, blobUrl: "" });
    return this.storyboard;
  }

  drawFrame(index, progress = 1) {
    if (!this.storyboard) return;
    const frame = this.storyboard.frames[index] || this.storyboard.frames[0];
    const ctx = this.ctx;
    const { width, height } = this.canvas;
    ctx.clearRect(0, 0, width, height);

    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#10283f");
    gradient.addColorStop(0.55, "#0b1f33");
    gradient.addColorStop(1, "#071624");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    drawGrid(ctx, width, height);

    const glow = ctx.createRadialGradient(width * 0.77, height * 0.28, 20, width * 0.77, height * 0.28, 360);
    glow.addColorStop(0, "rgba(86,132,161,0.32)");
    glow.addColorStop(1, "rgba(86,132,161,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = frame.accent;
    ctx.fillRect(70, 52, 9, 56);
    ctx.fillStyle = "rgba(255,255,255,0.54)";
    ctx.font = `600 18px ${SANS}`;
    ctx.fillText(frame.kicker, 98, 73);
    ctx.fillStyle = "rgba(255,255,255,0.86)";
    ctx.font = `700 27px ${SERIF}`;
    ctx.fillText("华股观澜 · 市场简报", 98, 104);

    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.font = `500 16px ${SANS}`;
    ctx.fillText(`${index + 1} / ${this.storyboard.frames.length}`, width - 70, 72);
    ctx.fillText("SAMPLE / 非实时数据", width - 70, 101);
    ctx.textAlign = "left";

    drawChart(ctx, width, height, Math.max(0.08, progress), frame.accent);

    const panelX = 70;
    const panelY = 155;
    const panelW = width * 0.52;
    const panelH = 405;
    ctx.fillStyle = "rgba(5,17,29,0.68)";
    roundedRect(ctx, panelX, panelY, panelW, panelH, 3);
    ctx.fill();

    ctx.fillStyle = frame.accent;
    ctx.font = `600 16px ${SANS}`;
    ctx.fillText(frame.label, panelX + 32, panelY + 42);

    ctx.fillStyle = "#fffdf9";
    ctx.font = `800 ${frame.title.length > 15 ? 42 : 52}px ${SERIF}`;
    drawWrappedText(ctx, frame.title, panelX + 32, panelY + 110, panelW - 64, 62, 2);

    ctx.fillStyle = "rgba(255,255,255,0.62)";
    ctx.font = `500 18px ${SANS}`;
    ctx.fillText(frame.subtitle, panelX + 32, panelY + 246);

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = `400 20px ${SANS}`;
    const bodyLines = frame.body.split("\n");
    bodyLines.forEach((text, lineIndex) => {
      drawWrappedText(ctx, text, panelX + 32, panelY + 291 + lineIndex * 60, panelW - 64, 32, 2);
    });

    ctx.fillStyle = "rgba(255,255,255,0.1)";
    ctx.fillRect(70, height - 75, width - 140, 2);
    ctx.fillStyle = frame.accent;
    ctx.fillRect(70, height - 75, (width - 140) * ((index + Math.min(1, progress)) / this.storyboard.frames.length), 2);

    ctx.fillStyle = "rgba(255,255,255,0.38)";
    ctx.font = `400 14px ${SANS}`;
    ctx.fillText("样例内容 · 不构成投资建议", 70, height - 42);
    ctx.textAlign = "right";
    ctx.fillText("HUASTOCK OBSERVER", width - 70, height - 42);
    ctx.textAlign = "left";
  }

  async record(durationSeconds = 16) {
    if (!this.storyboard) throw new Error("请先生成视频脚本");
    if (!window.MediaRecorder) throw new Error("当前浏览器不支持视频录制，请使用最新版 Chrome 或 Edge");
    if (this.recording) throw new Error("视频正在生成，请稍候");

    const stream = this.canvas.captureStream(30);
    const mimeCandidates = [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm"
    ];
    const mimeType = mimeCandidates.find((item) => MediaRecorder.isTypeSupported(item));
    if (!mimeType) throw new Error("当前浏览器不支持 WebM 视频录制");

    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 3_500_000
    });
    const chunks = [];
    recorder.addEventListener("dataavailable", (event) => {
      if (event.data.size) chunks.push(event.data);
    });

    const stopped = new Promise((resolve, reject) => {
      recorder.addEventListener("stop", resolve, { once: true });
      recorder.addEventListener("error", () => reject(new Error("视频录制失败")), { once: true });
    });

    this.recording = true;
    recorder.start(500);
    const startedAt = performance.now();
    const totalMs = Math.max(8, durationSeconds) * 1000;
    const frameMs = totalMs / this.storyboard.frames.length;

    await new Promise((resolve) => {
      const tick = (now) => {
        const elapsed = now - startedAt;
        const overall = Math.min(1, elapsed / totalMs);
        const frameFloat = Math.min(this.storyboard.frames.length - 0.001, elapsed / frameMs);
        const frameIndex = Math.floor(frameFloat);
        const localProgress = frameFloat - frameIndex;
        this.drawFrame(frameIndex, Math.max(0.08, localProgress));
        this.onUpdate({ progress: overall, activeFrame: frameIndex });
        if (overall >= 1) {
          resolve();
          return;
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    recorder.stop();
    await stopped;
    stream.getTracks().forEach((track) => track.stop());
    this.recording = false;
    this.blob = new Blob(chunks, { type: "video/webm" });
    if (this.blobUrl) URL.revokeObjectURL(this.blobUrl);
    this.blobUrl = URL.createObjectURL(this.blob);
    this.drawFrame(0, 1);
    this.onUpdate({ progress: 1, blob: this.blob, blobUrl: this.blobUrl, storyboard: this.storyboard });
    return { blob: this.blob, url: this.blobUrl, mimeType };
  }

  download() {
    if (!this.blobUrl) return false;
    const link = document.createElement("a");
    link.href = this.blobUrl;
    link.download = `huastock-${Date.now()}.webm`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  }
}

