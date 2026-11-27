# 华股观澜｜A股财经门户样例站

一个无需构建步骤的静态财经门户，包含 50 篇原创样例资讯、文章详情、动态图表、视频频道、关键词动态成片、管理员发布流程、读者问答和联系模块。

## 已实现

- 新闻门户首页、8 个内容分类、搜索、筛选和分页。
- 50 篇样例资讯，发布时间分布在 2026-09 至 2026-11，正文包含 SVG 图表和风险提示。
- 文章详情、相关阅读、文章留言和公开问答。
- 视频频道、动态 Canvas 样片播放、管理员视频发布。
- 关键词生成四段式分镜，并可在 Chrome/Edge 中录制、下载 WebM 视频。
- Supabase 邮箱密码管理员登录、视频上传、问答审核与联系消息存储。
- 未配置 Supabase 时的本地演示模式，便于先验收界面与流程。
- 桌面、手机和平板响应式布局。

## 本地预览

当前环境已安装 Node.js，但没有把 Node 加入系统 PATH。可以直接使用 Codex 检测到的 Node 路径：

```powershell
& "C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe" scripts\serve.mjs
```

打开 `http://127.0.0.1:4173`。本地演示管理台地址为 `/admin`，默认演示口令为 `20261127`。该口令只保护本地预览，不能用于云端发布。

检查命令：

```powershell
node scripts\check.mjs
node scripts\visual-check.mjs
```

`visual-check.mjs` 依赖当前 Codex 环境内附带的 Playwright 和本机 Chrome。

## 免费发布方案

前端部署到 GitHub + Vercel，静态文件不收取服务器常驻费用。Vercel 会自动提供 HTTPS、全球 CDN 和预览部署。

1. 在 GitHub 新建空仓库，例如 `huastock-observer`。
2. 在项目目录初始化 Git，提交并推送到仓库。
3. 在 Vercel 选择 **Add New > Project**，导入该 GitHub 仓库。
4. Framework Preset 选择 **Other**，Build Command 和 Output Directory 留空。
5. 部署完成后，在 Vercel 项目 **Settings > Domains** 添加正式域名和无 `www` 版本。
6. 按 Vercel 页面当前给出的 DNS 值，在 Google Workspace 域名 DNS 管理中添加记录。

Vercel 常见提示为：

| 主机 | 类型 | 目标 |
| --- | --- | --- |
| `@` | `A` | 以 Vercel Domains 页面显示的当前 IP 为准 |
| `www` | `CNAME` | 以 Vercel Domains 页面显示的当前 CNAME 为准 |

请以 Vercel 部署后在 **Domains** 页面显示的值为准，DNS 服务商可能随平台调整记录。不要在 DNS 中保留冲突的旧 A 或 CNAME 记录。完成解析后，Vercel 会自动签发 HTTPS 证书。

## 开启云端留言和视频发布

Vercel 免费静态托管不能持久保存用户上传的视频，也不能让不同用户共享留言。本项目使用 Supabase 免费层补齐：

1. 在 Supabase 新建项目。
2. 打开 **SQL Editor**，执行 [supabase/schema.sql](supabase/schema.sql) 全部内容。
3. 在 **Authentication > Users** 创建管理员邮箱和密码。
4. 复制管理员用户 UUID，执行：

```sql
insert into public.admins (user_id)
values ('在此粘贴管理员UUID');
```

5. 在 **Project Settings > API** 复制 Project URL 与 anon public key。
6. 修改 [assets/config.js](assets/config.js) 中的 `supabaseUrl` 和 `supabaseAnonKey`，提交到 GitHub。anon key 可公开，绝不能把 service_role key 写入前端。
7. 重新部署。管理员页面会切换为云端登录。

读者问题默认不可见，管理员在 Supabase 表编辑器中将 `is_visible` 改为 `true` 后才会公开。联系方式字段不会通过公开视图泄露。

## 域名与 Google Workspace

在 Google Workspace 管理控制台依次进入 **应用 > Google Workspace > 域名 > 管理域名**，找到域名后进入 DNS 管理。Vercel 提供的 A、CNAME 或 TXT 记录应逐条添加。

完成后在 Vercel 中点击 **Refresh** 或 **Verify**。建议同时配置：

- 根域名与 `www` 域名并设置 301 跳转到首选版本。
- Vercel 自动 HTTPS。
- Google Workspace 原有 MX 邮件记录保持不变。

如果域名是通过 Google Workspace 注册页购买的，实际 DNS 面板可能由 Squarespace 或其他注册服务商提供。以 Google 管理控制台显示的“管理 DNS”入口为准。

## “AI 视频”能力边界

当前生成器是一个完全免费、在浏览器端运行的关键词成片工具：根据关键词匹配观察框架，生成四段式文案、动态图表和字幕，并录制为 WebM。它不需要服务器或 API Key，但并非大模型文生视频，也没有 AI 配音。

若要做到写实文生视频、数字人口播和专业配音，需要接入可商用 AI 视频/语音服务，并配置 API Key、额度、异步任务回调和审核。免费 Vercel 函数不适合承担长视频转码。推荐：

- 视频文件：Supabase Storage、Cloudflare R2、Mux 或 Bunny Stream。
- AI 文案：Vercel Serverless Function 调用大模型 API。
- 配音与数字人：选择提供国内商用授权和内容审核能力的供应商。
- 正式合规：AI 生成内容标识、人工审核、版权与肖像授权。

## 上线前必须替换

- 品牌名、Logo、域名与联系邮箱：修改 [assets/config.js](assets/config.js)。
- 50 篇样例资讯：正式站点应使用原创、获授权且经过合规审核的内容；当前内容明确标注为虚构/示意。
- 行情数据：接入持牌数据源后替换静态演示值，并保留更新时间与数据来源。
- 备案信息与隐私政策：按网站主体和部署地区完成相应备案、隐私政策、用户协议与内容审核流程。
- 管理员演示口令：配置 Supabase 后不要让演示模式承担正式权限。

## 内容与风险声明

本项目中的市场观点、指标和发布时间均为功能演示样例，不构成证券推荐或投资建议。金融资讯站正式运营前应建立事实核查、版权授权、广告标识、风险提示、个人信息保护和内容安全审核机制。
