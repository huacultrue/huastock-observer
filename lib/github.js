"use strict";
const fs = require("node:fs");
const path = require("node:path");

const REPO = process.env.GH_REPO || "huacultrue/huastock-observer";
const REF = process.env.GH_REF || "main";
const TOKEN = process.env.GH_TOKEN || "";
const API = `https://api.github.com/repos/${REPO}/contents/`;

const cache = new Map();
const CACHE_TTL = 20000;

function cloudReady() {
  return Boolean(TOKEN);
}

function localFile(rel) {
  return path.join(process.cwd(), rel.split("/").join(path.sep));
}

async function ghFetch(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      "User-Agent": "huastock-site",
      Accept: "application/vnd.github.raw+json",
      ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
      ...(options.headers || {})
    }
  });
  return res;
}

async function readText(rel, { maxAge = CACHE_TTL } = {}) {
  const cached = cache.get(rel);
  if (cached && Date.now() - cached.at < maxAge) return cached.value;
  let text = null;
  if (cloudReady()) {
    const res = await ghFetch(`${API}${rel}?ref=${REF}`, {
      headers: { "If-None-Match": "", "Cache-Control": "no-cache" }
    });
    if (res.status === 200) text = await res.text();
    else if (res.status === 404) text = null;
    else throw new Error(`GitHub read failed: ${res.status}`);
  } else {
    const f = localFile(rel);
    text = fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
  }
  cache.set(rel, { at: Date.now(), value: text });
  return text;
}

async function readJson(rel, fallback) {
  try {
    const text = await readText(rel, { maxAge: 5000 });
    if (text == null) return fallback;
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

async function writeText(rel, text, message) {
  if (!cloudReady()) {
    const f = localFile(rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, text, "utf8");
    cache.set(rel, { at: Date.now(), value: text });
    return { committed: false, local: true };
  }
  let sha;
  const meta = await fetch(`${API}${rel}?ref=${REF}`, {
    headers: { "User-Agent": "huastock-site", ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}) }
  });
  if (meta.status === 200) {
    const j = await meta.json();
    sha = j.sha;
  } else if (meta.status !== 404) {
    throw new Error(`GitHub stat failed: ${meta.status}`);
  }
  const res = await fetch(`${API}${rel}`, {
    method: "PUT",
    headers: {
      "User-Agent": "huastock-site",
      "Content-Type": "application/json",
      Authorization: `Bearer ${TOKEN}`
    },
    body: JSON.stringify({
      message,
      content: Buffer.from(text, "utf8").toString("base64"),
      branch: REF,
      ...(sha ? { sha } : {})
    })
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub write failed: ${res.status} ${body.slice(0, 200)}`);
  }
  cache.set(rel, { at: Date.now(), value: text });
  return { committed: true };
}

async function writeJson(rel, value, message) {
  return writeText(rel, JSON.stringify(value, null, 2) + "\n", message);
}

async function mutateJson(rel, fallback, mutator, message) {
  const text = await readText(rel, { maxAge: 0 });
  const data = text == null ? fallback : JSON.parse(text);
  const result = await mutator(data);
  if (result === undefined) return data;
  await writeJson(rel, result, message);
  return result;
}

module.exports = { REPO, REF, cloudReady, readText, readJson, writeText, writeJson, mutateJson };