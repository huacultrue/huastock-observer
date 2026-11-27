"use strict";
const { sendJson, readBody, query, str } = require("../lib/http.js");
const { isAdmin } = require("../lib/auth.js");
const gh = require("../lib/github.js");

const FILE = "content/videos.json";

function clean(v) {
  const kind = ["recipe", "bilibili", "youtube"].includes(v.kind) ? v.kind : "recipe";
  return {
    id: v.id,
    kind,
    title: str(v.title, 80),
    desc: str(v.desc, 300),
    author: str(v.author, 20, "林望舒"),
    publishedAt: v.publishedAt,
    durationSec: Math.max(20, Math.min(600, parseInt(v.durationSec, 10) || 75)),
    keywords: Array.isArray(v.keywords) ? v.keywords.map((k) => str(k, 12)).slice(0, 6) : [],
    ai: Boolean(v.ai),
    hidden: Boolean(v.hidden),
    embed: v.kind === "bilibili" || v.kind === "youtube" ? cleanEmbed(v) : null,
    recipe: kind === "recipe" && v.recipe && typeof v.recipe === "object" ? v.recipe : null
  };
}

function cleanEmbed(v) {
  if (v.kind === "bilibili") {
    let bvid = str(v.embed && (v.embed.bvid || v.embed.id || v.embed), 24);
    bvid = (bvid.match(/BV[a-zA-Z0-9]{8,12}/) || [])[0] || bvid;
    if (!bvid) return null;
    return { bvid };
  }
  let yid = str(v.embed && (v.embed.yid || v.embed.id || v.embed), 24);
  yid = (yid.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{6,15})/) || [])[1] || yid;
  if (!/^[a-zA-Z0-9_-]{6,15}$/.test(yid || "")) return null;
  return { yid };
}

module.exports = async function handler(req, res) {
  try {
    const q = query(req);
    if (req.method === "GET") {
      const list = await gh.readJson(FILE, []);
      const admin = isAdmin(req);
      let out = list.filter((v) => admin || !v.hidden);
      if (q.get("id")) {
        const hit = out.find((v) => v.id === q.get("id"));
        if (!hit) return sendJson(res, 404, { error: "视频不存在" });
        return sendJson(res, 200, { video: clean(hit) });
      }
      return sendJson(res, 200, { videos: out.map(clean) });
    }
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    if (!isAdmin(req)) return sendJson(res, 401, { error: "需要管理员登录" });
    const body = await readBody(req, 600 * 1024);
    if (body.action === "hide" || body.action === "delete") {
      const id = str(body.id, 40);
      const result = await gh.mutateJson(FILE, [], async (list) => {
        if (body.action === "delete") return list.filter((v) => v.id !== id);
        return list.map((v) => (v.id === id ? { ...v, hidden: !v.hidden } : v));
      }, `videos: ${body.action} ${id}`);
      return sendJson(res, 200, { ok: true, videos: result.map(clean) });
    }
    const title = str(body.title, 80);
    if (!title) return sendJson(res, 400, { error: "标题不能为空" });
    const kind = ["recipe", "bilibili", "youtube"].includes(body.kind) ? body.kind : "recipe";
    if (kind !== "recipe" && !(body.embed && (body.embed.bvid || body.embed.yid || body.embed.id || body.embed))) {
      return sendJson(res, 400, { error: "请填写视频链接或ID" });
    }
    const now = new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace("Z", "+08:00").replace(/\.\d{3}/, "");
    const video = clean({
      id: `v-${Date.now().toString(36)}`,
      kind,
      title,
      desc: str(body.desc, 300),
      author: str(body.author, 20, "华股网编辑部"),
      publishedAt: str(body.publishedAt, 40) || now,
      durationSec: parseInt(body.durationSec, 10) || 75,
      keywords: body.keywords,
      ai: Boolean(body.ai),
      embed: body.embed,
      recipe: body.recipe
    });
    const result = await gh.mutateJson(FILE, [], async (list) => {
      list.unshift(video);
      return list.slice(0, 300);
    }, `videos: publish ${video.id}`);
    return sendJson(res, 200, { ok: true, video, videos: result.map(clean) });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: String(e.message || e) });
  }
};