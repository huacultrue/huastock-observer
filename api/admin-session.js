"use strict";
const { sendJson, readBody } = require("../lib/http.js");
const auth = require("../lib/auth.js");
const { cloudReady } = require("../lib/github.js");

module.exports = async function handler(req, res) {
  try {
    const url = new URL(req.url, "https://x");
    const action = url.searchParams.get("action") || (req.method === "POST" ? "login" : "me");
    if (req.method === "GET" || action === "me") {
      return sendJson(res, 200, { admin: auth.isAdmin(req), storage: cloudReady() ? "github" : "local" });
    }
    if (req.method !== "POST") return sendJson(res, 405, { error: "method not allowed" });
    if (action === "logout") {
      auth.clearCookie(res);
      return sendJson(res, 200, { ok: true });
    }
    const body = await readBody(req);
    if (!auth.loginPin(body.pin)) return sendJson(res, 401, { error: "口令不正确" });
    const s = auth.makeSession();
    auth.sessionCookie(res, s.token, s.maxAge);
    return sendJson(res, 200, { ok: true });
  } catch (e) {
    return sendJson(res, e.status || 500, { error: String(e.message || e) });
  }
};