"use strict";
const { sendJson, readBody, query, str } = require("../lib/http.js");
const { isAdmin } = require("../lib/auth.js");
const gh = require("../lib/github.js");

const FILE = "content/comments.json";
const RATE = 30000;

function spamGuard(body) {
  if (str(body.website, 200)) return "spam";
  return null;
}

module.exports = async function handler(req, res) {
  try {
    const q = query(req);
    if (req.method === "GET") {
      const slug = q.get("slug") || "";
      const data = await gh.readJson(FILE, {});
      const admin = isAdmin(req);
      if (slug) {
        const list = data[slug] || [];
        return sendJson(res, 200, { comments: admin ? list : list.filter((c) => !c.hidden) });
      }
      const out = {};
      for (const [k, v] of Object.entries(data)) out[k] = admin ? v : v.filter((c) => !c.hidden);
      return sendJson(res, 200, { comments: out });
    }
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    const body = await readBody(req);
    const admin = isAdmin(req);
    if (body.action === "reply" || body.action === "hide" || body.action === "delete") {
      if (!admin) return sendJson(res, 401, { error: "需要管理员登录" });
      const slug = str(body.slug, 60);
      const id = str(body.id, 40);
      const result = await gh.mutateJson(FILE, {}, async (data) => {
        const list = data[slug] || [];
        const i = list.findIndex((c) => c.id === id);
        if (i < 0) return data;
        if (body.action === "delete") list.splice(i, 1);
        else if (body.action === "reply") {
          const r = str(body.text, 500);
          if (r) {
            list[i] = { ...list[i], reply: { text: r, at: new Date().toISOString(), by: "华股网编辑部" } };
          }
        } else list[i] = { ...list[i], hidden: !list[i].hidden };
        data[slug] = list;
        return data;
      }, `comments: ${body.action} ${slug}/${id}`);
      return sendJson(res, 200, { ok: true, comments: result[slug] || [] });
    }
    const slug = str(body.slug, 60);
    const name = str(body.name, 24, "匿名读者");
    const text = str(body.text, 600);
    if (!slug || !text) return sendJson(res, 400, { error: "留言内容不能为空" });
    if (spamGuard(body)) return sendJson(res, 202, { ok: true, pending: true });
    const id = `c${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
    const result = await gh.mutateJson(FILE, {}, async (data) => {
      const list = data[slug] || [];
      const last = list[list.length - 1];
      if (last && Date.now() > last.ts && Date.now() - last.ts < RATE) return data;
      list.push({ id, name, text, ts: Date.now() });
      data[slug] = list.slice(-300);
      return data;
    }, `comments: ${id} on ${slug}`);
    const stored = (result[slug] || []).some((c) => c.id === id);
    if (!stored) return sendJson(res, 429, { error: "评论太频繁，请稍后再试" });
    return sendJson(res, 200, { ok: true, id, comments: result[slug] });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: String(e.message || e) });
  }
};