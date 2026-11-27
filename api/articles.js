"use strict";
const { sendJson, readBody, query, str } = require("../lib/http.js");
const { isAdmin } = require("../lib/auth.js");
const gh = require("../lib/github.js");

const EXTRA = "content/extra-articles.json";

function normalize(a) {
  return {
    slug: a.slug,
    title: a.title,
    category: a.category,
    author: a.author || "编辑部",
    publishedAt: a.publishedAt,
    excerpt: a.excerpt || "",
    tags: Array.isArray(a.tags) ? a.tags.slice(0, 6) : [],
    readMinutes: a.readMinutes || 4,
    views: Number.isFinite(a.views) ? a.views : 0,
    hidden: Boolean(a.hidden),
    blocks: Array.isArray(a.blocks) ? a.blocks : [],
    source: a.source || "华股网编辑部",
    dynamic: Boolean(a.dynamic)
  };
}

module.exports = async function handler(req, res) {
  try {
    const q = query(req);
    if (req.method === "GET") {
      const extra = (await gh.readJson(EXTRA, [])).map((a) => ({ ...a, dynamic: true }));
      let list;
      if (q.get("slug")) {
        const slug = q.get("slug");
        const hit = extra.find((a) => a.slug === slug);
        if (hit) return sendJson(res, 200, { article: normalize(hit) });
        return sendJson(res, 404, { error: "not found" });
      }
      const admin = isAdmin(req);
      list = extra.filter((a) => admin || !a.hidden).map(normalize);
      return sendJson(res, 200, { articles: list });
    }
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    if (!isAdmin(req)) return sendJson(res, 401, { error: "需要管理员登录" });
    const body = await readBody(req, 600 * 1024);
    const title = str(body.title, 80);
    if (!title) return sendJson(res, 400, { error: "标题不能为空" });
    const now = new Date(Date.now() + 8 * 3600 * 1000).toISOString().replace("Z", "+08:00").replace(/\.\d{3}/, "");
    const article = normalize({
      slug: body.slug ? str(body.slug, 40).replace(/[^a-z0-9-]/gi, "-") : `n-${Date.now().toString(36)}`,
      title,
      category: str(body.category, 20, "strategy"),
      author: str(body.author, 20, "编辑部"),
      publishedAt: str(body.publishedAt, 40) || now,
      excerpt: str(body.excerpt, 200),
      tags: Array.isArray(body.tags) ? body.tags.map((t) => str(t, 12)).filter(Boolean).slice(0, 6) : [],
      readMinutes: Math.max(1, Math.min(30, parseInt(body.readMinutes, 10) || 4)),
      views: 0,
      blocks: Array.isArray(body.blocks) ? body.blocks : [],
      source: str(body.source, 40, "华股网编辑部")
    });
    const list = await gh.readJson(EXTRA, []);
    if (list.some((a) => a.slug === article.slug)) return sendJson(res, 409, { error: "slug 已存在" });
    list.unshift(article);
    await gh.writeJson(EXTRA, list.slice(0, 500), `content: publish ${article.slug}`);
    return sendJson(res, 200, { ok: true, article });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: String(e.message || e) });
  }
};