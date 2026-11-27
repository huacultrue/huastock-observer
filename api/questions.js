"use strict";
const { sendJson, readBody, query, str } = require("../lib/http.js");
const { isAdmin } = require("../lib/auth.js");
const gh = require("../lib/github.js");

const FILE = "content/questions.json";
const RATE = 60000;

module.exports = async function handler(req, res) {
  try {
    if (req.method === "GET") {
      const admin = isAdmin(req);
      let list = await gh.readJson(FILE, []);
      if (!admin) list = list.filter((x) => !x.hidden);
      const order = { answered: 0, pending: 1 };
      list.sort((a, b) => (order[a.status] ?? 2) - (order[b.status] ?? 2) || b.ts - a.ts);
      return sendJson(res, 200, { questions: list });
    }
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    const body = await readBody(req);
    const admin = isAdmin(req);
    if (body.action === "answer" || body.action === "hide" || body.action === "delete") {
      if (!admin) return sendJson(res, 401, { error: "需要管理员登录" });
      const id = str(body.id, 40);
      const result = await gh.mutateJson(FILE, [], async (list) => {
        const i = list.findIndex((x) => x.id === id);
        if (i < 0) return list;
        if (body.action === "delete") list.splice(i, 1);
        else if (body.action === "answer") {
          const text = str(body.text, 2000);
          if (text) list[i] = { ...list[i], status: "answered", answer: text, answeredAt: new Date().toISOString() };
        } else list[i] = { ...list[i], hidden: !list[i].hidden };
        return list;
      }, `questions: ${body.action} ${id}`);
      return sendJson(res, 200, { ok: true, questions: result });
    }
    if (str(body.website, 200)) return sendJson(res, 202, { ok: true, pending: true });
    const name = str(body.name, 24, "匿名用户");
    const text = str(body.text, 1000);
    const contact = str(body.contact, 60);
    if (!text) return sendJson(res, 400, { error: "问题描述不能为空" });
    const id = `q${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
    let stored = false;
    const result = await gh.mutateJson(FILE, [], async (list) => {
      const last = list[list.length - 1];
      if (last && Date.now() - last.ts < RATE && !admin) return list;
      const item = { id, name, text, contact, status: "pending", ts: Date.now() };
      if (admin && str(body.answer, 2000)) {
        item.status = "answered";
        item.answer = str(body.answer, 2000);
        item.answeredAt = new Date().toISOString();
      }
      list.unshift(item);
      stored = true;
      return list.slice(0, 500);
    }, `questions: new ${id}`);
    if (!stored) return sendJson(res, 429, { error: "提问太频繁，请稍后再试" });
    return sendJson(res, 200, { ok: true, id, questions: result });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: String(e.message || e) });
  }
};