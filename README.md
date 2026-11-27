# 华股网 HUASTOCK.COM

A股财经资讯门户：50 篇图文资讯、解盘视频、AI 关键词成片、读者问答、联系留言与完整管理后台。零依赖构建，部署于 Vercel（GitHub 同步），域名 www.huastock.com。

## 架构

- **纯静态 + Serverless API**：无需数据库。文章、视频、评论、问答、留言全部以 JSON 文件存于 Git 仓库（`content/` 目录），通过 GitHub Contents API 实时读写；发布内容即提交 Git，Vercel 自动重新部署。
- **构建脚本**（`node scripts/build.mjs`）：把 `data/` 中 50 篇文章生成为静态 HTML（`article/`、`channel/`、首页等），同时生成 sitemap、RSS 与静态索引。Vercel 的 Build Command 已设为该脚本，后台新发的文章约 1 分钟后也会生成静态页。
- **行情快照**：`/api/quotes` 服务端代理腾讯行情接口（qt.gtimg.cn），30 秒缓存，失败时前端显示兜底数据。
- **AI 视频工作室**：`/api/ai-video` 由关键词生成分镜脚本。配置 `AI_BASE_URL` / `OPENAI_API_KEY` / `AI_MODEL` 环境变量后调用大模型生成；未配置时使用内置模板引擎。视频由浏览器 Canvas 渲染（`assets/js/player.mjs`），支持字幕、TTS 旁白、进度拖拽与 WebM 导出，零视频托管成本。
- **管理员登录**：`/admin`，口令为 Vercel 环境变量 `ADMIN_PIN`，会话为 HMAC 签名 Cookie（`SESSION_SECRET`）。

## 本地开发

```powershell
# 用 Codex 自带的 Node（或任意 Node ≥18）
node scripts/build.mjs     # 生成静态页
node scripts/serve.mjs     # 本地预览 http://127.0.0.1:4173
node scripts/qa.mjs        # Playwright DOM 断言（需本机 Chrome/Edge）
node scripts/e2e.mjs       # 端到端流程测试
```

本地模式（未设置 `GH_TOKEN`）时，API 直接读写本地 `content/*.json`，默认口令 `huastock-admin-2026`（见 `lib/auth.js`）。

## 环境变量（Vercel → Settings → Environment Variables）

| 变量 | 说明 |
| --- | --- |
| `GH_TOKEN` | GitHub Fine-grained PAT（仅本仓库 Contents: Read & Write） |
| `GH_REPO` | 仓库全名，默认 `huacultrue/huastock-observer` |
| `ADMIN_PIN` | 后台登录口令（请自行修改强口令） |
| `SESSION_SECRET` | 会话签名密钥（随机长字符串） |
| `OPENAI_API_KEY` / `AI_BASE_URL` / `AI_MODEL` | 可选，接入大模型生成 AI 视频脚本 |

## 内容维护（管理员）

1. **发文章**：后台“文章管理”，支持轻量标记（`## 小标题`、`> 引用`、`- 列表`、`**粗体**`、`[图表:candle]` 图表短代码）。
2. **发解盘视频**：粘贴哔哩哔哩 BV 号 / YouTube 链接即可发布外链视频（流量走对应平台，Vercel 不承担带宽）。
3. **AI 成片**：视频工作室输入关键词 → 生成 → 预览 → 发布或导出 WebM 自行上传视频平台。
4. **问答 / 留言 / 评论**：后台直接回复、隐藏或删除。

## 合规与免责

本站内容仅供信息交流，不构成投资建议；不提供证券投资咨询服务。样稿图表数据均为模拟示意并在文中标注。上线运营前请：确认邮箱（contact@huastock.com 等）已在 Google Workspace 创建；按需补充 ICP 备案（如迁回境内托管）；将页脚备案号替换为真实信息。