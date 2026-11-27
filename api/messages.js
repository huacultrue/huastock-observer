"use strict";
const { sendJson, readBody, str } = require("../lib/http.js");
const { isAdmin } = require("../lib/auth.js");
const gh = require("../lib/github.js");

const FILE = "content/messages.json";

module.exports = async function handler(req, res) {
  try {
    if (req.method === "GET") {
      if (!isAdmin(req)) return sendJson(res, 401, { error: "需要管理员登录" });
      const list = await gh.readJson(FILE, []);
      return sendJson(res, 200, { messages: list });
    }
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    const body = await readBody(req);
    if (body.action === "read" || body.action === "delete") {
      if (!isAdmin(req)) return sendJson(res, 401, { error: "需要管理员登录" });
      const id = str(body.id, 40);
      const result = await gh.mutateJson(FILE, [], async (list) => {
        if (body.action === "delete") return list.filter((m) => m.id !== id);
        return list.map((m) => (m.id === id ? { ...m, read: true } : m));
      }, `messages: ${body.action} ${id}`);
      return sendJson(res, 200, { ok: true, messages: result });
    }
    if (str(body.website, 200)) return sendJson(res, 202, { ok: true, pending: true });
    const name = str(body.name, 24, "匿名访客");
    const contact = str(body.contact, 60);
    const type = str(body.type, 20, "合作咨询");
    const text = str(body.text, 1000);
    if (!contact || !text) return sendJson(res, 400, { error: "请填写联系方式和留言内容" });
    const id = `m${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
    await gh.mutateJson(FILE, [], async (list) => {
      list.unshift({ id, name, contact, type, text, ts: Date.now(), read: false });
      return list.slice(0, 500);
    }, `messages: new ${id}`);
    return sendJson(res, 200, { ok: true, id });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: String(e.message || e) });
  }
};