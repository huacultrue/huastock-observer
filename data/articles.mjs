import { ARTICLES_1 } from "./articles-1.mjs";
import { ARTICLES_2 } from "./articles-2.mjs";
import { ARTICLES_3 } from "./articles-3.mjs";
import { ARTICLES_4 } from "./articles-4.mjs";
import { ARTICLES_5 } from "./articles-5.mjs";
import { ARTICLES_6 } from "./articles-6.mjs";
import { getAuthor } from "./authors.mjs";

export const ARTICLES = [...ARTICLES_1, ...ARTICLES_2, ...ARTICLES_3, ...ARTICLES_4, ...ARTICLES_5, ...ARTICLES_6];

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(s); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function hashSlug(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seededViews(slug) {
  const h = hashSlug(slug);
  const base = 3200 + (h % 78000);
  return base;
}
function calcReadMinutes(a) {
  const text = (a.blocks || []).map((b) => b.text || (b.items || []).join("") || "").join("");
  return Math.max(2, Math.round(text.length / 420) + 2);
}

export function allArticles() {
  return ARTICLES.map((a) => ({
    ...a,
    url: `/article/${a.slug}`,
    authorInfo: getAuthor(a.author),
    views: a.views ?? seededViews(a.slug),
    readMinutes: a.readMinutes ?? calcReadMinutes(a),
    featured: Boolean(a.featured)
  })).sort((x, y) => (x.publishedAt < y.publishedAt ? 1 : -1));
}

export function articleIndex() {
  return allArticles().map((a) => ({
    slug: a.slug,
    title: a.title,
    category: a.category,
    author: a.author,
    authorName: a.authorInfo.name,
    publishedAt: a.publishedAt,
    excerpt: a.excerpt,
    tags: a.tags || [],
    readMinutes: a.readMinutes,
    views: a.views,
    url: a.url
  }));
}