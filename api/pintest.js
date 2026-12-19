"use strict";
/* 临时诊断接口：仅返回长度与等值判断，不泄露内容。诊断完成后删除。 */
module.exports = async function handler(req, res) {
  const v = process.env.ADMIN_PIN || "";
  res.setHeader("Cache-Control", "no-store");
  res.statusCode = 200;
  res.end(JSON.stringify({ len: v.length, eq572850: v === "572850", eqDefault: v === "huastock-admin-2026", hasSession: Boolean(process.env.SESSION_SECRET) }));
};
