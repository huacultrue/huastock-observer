import { articles, categories } from "../assets/data.js";
import { access } from "node:fs/promises";
import { join } from "node:path";

const errors = [];
if (articles.length < 50) errors.push(`文章数量不足：${articles.length}`);
if (new Set(articles.map((item) => item.slug)).size !== articles.length) {
  errors.push("文章 slug 存在重复");
}
if (articles.some((item) => !item.title || !item.excerpt || !item.publishedAt)) {
  errors.push("存在缺少标题、摘要或发布时间的文章");
}
if (new Set(articles.map((item) => item.category)).size < 5) {
  errors.push("文章分类不足");
}
if (!categories.length) errors.push("分类为空");

for (const file of ["index.html", "assets/styles.css", "assets/app.js", "assets/data.js"]) {
  try {
    await access(join(process.cwd(), file));
  } catch {
    errors.push(`缺少文件：${file}`);
  }
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`检查通过：${articles.length} 篇文章，${categories.length} 个分类。`);
