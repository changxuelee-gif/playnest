# PlayNest 游巢

人工审核的网页小游戏聚合与投稿平台：玩家无需下载即可在线游玩，开发者可提交自有或已获授权的网页游戏。

- 前台：首页推荐 / 游戏库搜索分类排序 / 排行榜（日·周·总）/ 详情页沙箱试玩 / 评分·收藏·评论·举报 / 合规页面
- 投稿：邮箱注册登录 → 表单校验 → URL 安全检测 + 嵌入检测 → 提交审核 → 驳回原因 → 修改重提
- 后台：数据概览 / 审核队列（内嵌试玩 + 四项清单）/ 用户·评论·举报·分类·推荐位管理 / 统计分析 / 审计日志
- 工程：Next.js 15 App Router + React 19 + TypeScript 严格模式 + Tailwind 4 + Prisma 6 + SQLite

---

## 1. 快速开始

### 本地开发

```bash
cp .env.example .env          # 修改 AUTH_SECRET 与管理员密码
npm install
npx prisma migrate deploy     # 应用迁移（首次会创建 SQLite 文件）
npx prisma db seed            # 初始化管理员、分类与示例数据
npm run dev                   # http://localhost:3000
```

> `DATABASE_URL=file:../data/gamehub.db` 中的相对路径以 `prisma/schema.prisma` 所在目录为基准，因此数据库落在项目根的 `data/` 目录（已在 `.gitignore` 中忽略）。

### Docker Compose（一条命令）

```bash
cp .env.example .env          # 至少设置 AUTH_SECRET
docker compose up --build -d  # 默认 http://localhost:3000
```

首次启动时容器会：

1. 创建 `/data` 卷目录
2. 执行 `prisma migrate deploy`
3. 执行幂等种子脚本（创建管理员、分类、示例游戏）
4. 启动独立构建的 Next.js standalone 服务

验证：

```bash
curl -s http://localhost:3000/api/health | jq
# {"data":{"status":"ok","database":"ok",...}}
docker compose logs -f web
```

停止与清理：

```bash
docker compose down            # 保留数据卷
docker compose down -v         # 删除数据卷（数据丢失）
```

---

## 2. 环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `APP_URL` | 是 | 站点地址，用于 canonical / sitemap / OG |
| `AUTH_SECRET` | 是 | 会话签名与安全用途，`openssl rand -hex 32` 生成 |
| `DATABASE_URL` | 是 | SQLite 连接串，Docker 下固定 `file:/data/gamehub.db` |
| `UPLOAD_DIR` | 是 | 截图上传目录，Docker 下固定 `/data/uploads` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | 是 | 首次启动创建的管理员账号 |
| `NEXT_PUBLIC_SITE_NAME` | 否 | 站点名称，默认 `PlayNest 游巢` |
| `CONTACT_EMAIL` | 否 | 页脚与合规页联系邮箱 |
| `SEED_ON_START` | 否 | 容器启动时是否执行种子脚本，默认 `true` |

**首次部署后请立即用初始管理员登录并修改密码**（当前版本通过环境变量重建管理员，生产环境建议直接设置强密码并仅在内网暴露后台）。

---

## 3. 目录结构

```
app/
  (site)/                 公开页与账号页：首页、游戏库、详情、分类、排行、收藏、登录注册、投稿、合规页
  admin/                  后台：概览、审核、用户、评论、举报、分类、推荐、统计
  api/health|track|uploads 健康检查、游玩统计、图片上传与读取
  sitemap.ts robots.ts manifest.ts llms.txt/
components/
  ui/                     按钮、字段、徽章、分页等基础组件
  site/                   页头、页脚、导航、Logo、区块标题
  game/                   封面、卡片、试玩舞台、评分、收藏、评论、举报、投稿表单、上传
  admin/                  后台表单与审核面板
  auth/                   登录注册表单
lib/
  auth/                   密码哈希、数据库会话、匿名标识
  db.ts                   Prisma 单例 + WAL/外键/忙等待
  security/               URL 与 SSRF 校验、嵌入探测、限流、CSRF、内容过滤
  validation/             zod 表单与接口校验
  actions/                Server Actions（auth / submissions / interactions / admin）
  analytics.ts games.ts uploads.ts audit.ts forms/
prisma/                   schema、迁移、种子脚本
tests/                    unit（Vitest）与 e2e（Playwright）
public/                   图标、OG 图、logo.svg
```

---

## 4. 关键设计

### 账号与会话
- 自实现数据库会话（不使用 Auth.js，避免两套鉴权混用）：随机 32 字节 token，仅存 SHA-256 哈希
- Cookie `pn_session`：`HttpOnly`、`SameSite=Lax`、生产环境 `Secure`、30 天有效
- 密码 bcrypt（cost 11）加盐哈希，绝不落明文
- 登录 8 次 / 5 分钟、注册 5 次 / 10 分钟、评论 6 次 / 10 分钟、举报 5 次 / 30 分钟的进程内限流

### 安全边界
- **URL 校验**：仅 http/https（生产要求 HTTPS），阻断内网 IPv4/IPv6、`localhost`、`.local/.internal`、凭据 URL、非标准协议；服务端 DNS 解析后再次校验，防止 DNS 指向内网
- **嵌入探测**：手动跟随最多 3 次重定向并逐跳复验，读取 `X-Frame-Options` 与 `Content-Security-Policy: frame-ancestors` 记录可嵌入性（仅辅助判断，不代替人工试玩）
- **iframe 沙箱**：`sandbox="allow-scripts allow-same-origin allow-forms allow-pointer-lock allow-fullscreen"`，不授予 `allow-top-navigation`，`referrerPolicy="no-referrer"`
- **XSS**：用户输入统一走纯文本渲染，服务端 `sanitizeText` 剔除控制字符；结构化数据使用静态 JSON
- **上传**：仅 PNG/JPEG/WEBP，校验 MIME + 文件头魔数，≤5MB，随机重命名，`X-Content-Type-Options: nosniff` 响应
- **CSRF**：Server Actions 由框架内置同源校验；Route Handler 额外调用 `assertSameOrigin`
- **响应头**：CSP、`X-Frame-Options`、`Referrer-Policy`、`Permissions-Policy`、HSTS（生产）
- **越权**：所有写操作先校验身份 → 角色 → 资源归属（`authorId` / `userId`）

### 统计与去重
- `PlayEvent` 以「游戏 + 会话哈希 + 日期 + 类型」唯一，刷新不会重复计数
- 不保存 IP 原文；游客通过 `pn_anon` Cookie（哈希后入库）去重
- 排行榜日榜/周榜基于真实事件聚合，总榜基于累计 `playCount`

### 审核工作流
`draft → pending → approved | rejected`，`approved → removed → approved（恢复）`
- 提交时自动执行 URL 校验与嵌入探测
- 通过必须勾选四项清单（内容、截图、版权、外链安全），驳回必须填写 ≥5 字原因
- 未上架游戏不出现在列表、搜索、排行、sitemap，直接访问返回 404
- 所有后台操作写入 `AuditLog`

---

## 5. 数据库与备份

```bash
# 结构变更（开发）
npx prisma migrate dev --name <change>

# 生产应用迁移
npx prisma migrate deploy

# 备份（SQLite 在线安全备份）
sqlite3 data/gamehub.db ".backup 'backup-$(date +%F).db'"

# Docker 环境备份数据卷
docker run --rm -v gamehub-data:/data -v "$PWD":/backup alpine \
  sh -c "tar czf /backup/gamehub-$(date +%F).tgz -C /data ."

# 恢复
docker compose down
docker run --rm -v gamehub-data:/data -v "$PWD":/backup alpine \
  sh -c "rm -rf /data/* && tar xzf /backup/gamehub-YYYY-MM-DD.tgz -C /data"
docker compose up -d
```

- SQLite 已开启 WAL / 外键 / `busy_timeout=5000`
- 上传目录与数据库同卷（`/data`），备份时一并打包
- 用户禁用保留内容：评论优先隐藏；投稿不物理删除

---

## 6. 测试

```bash
npm run lint          # ESLint
npm run typecheck     # tsc --noEmit
npm test              # Vitest 单元测试（URL 安全、校验、工具函数）
npm run build && npm run test:e2e   # Playwright 核心闭环
```

E2E 覆盖：未登录拦截 → 注册（弱密码/重复邮箱）→ 投稿（未勾选授权被拒）→ 管理员四项确认通过 → 前台 iframe/评分/收藏/评论/举报 → 收藏页 → 未上架 404 → 健康检查。

首次运行 E2E 需要浏览器：

```bash
npx playwright install chromium
```

---

## 7. 部署

### Docker（推荐）
见上文 `docker compose up --build -d`。生产环境需在反向代理（Nginx / Caddy）后启用 HTTPS，并把 `APP_URL` 设置为真实域名。

### 无 Docker（Node 20+）

```bash
npm ci
npx prisma generate
npm run build
npx prisma migrate deploy && npx prisma db seed
PORT=3000 node .next/standalone/server.js
```

`.next/standalone` 为空时需补齐静态资源：

```bash
cp -R .next/static .next/standalone/.next/static
cp -R public .next/standalone/public
```

### 运行日志与排障

| 现象 | 排查 |
| --- | --- |
| `/api/health` 返回 503 | 检查 `DATABASE_URL` 目录是否存在、卷是否挂载、文件权限 |
| 启动报 `P1001` / 表不存在 | 未执行 `prisma migrate deploy` |
| 页面 500 且日志有 Prisma 错误 | 数据卷被删除导致迁移丢失，重新执行迁移 |
| 游戏区域长时间白屏 | 第三方站点通过 X-Frame-Options/CSP 禁止嵌入，使用「新窗口打开」；属于预期兜底 |
| 提交投稿提示「域名无法解析」 | 当前网络无法解析该域名，或在私有网络环境；生产环境请确认 DNS |
| 登录后立刻掉线 | `APP_URL` 与访问域名不一致，或 `AUTH_SECRET` 变更导致旧会话失效 |
| 上传图片 400 | 仅支持 PNG/JPEG/WEBP 且 ≤5MB，检查 `UPLOAD_DIR` 写权限 |

日志：`docker compose logs -f web`（容器 stdout）；非 Docker 环境重定向到文件并由 systemd/journald 收集。

---

## 8. SEO / GEO

- `/sitemap.xml` 仅含静态页、有内容的分类与已上架游戏；`/robots.txt` 屏蔽 `/admin`、`/account`、`/api`、搜索结果与收藏页
- 每页独立 title / description / canonical / OG；游戏页输出 `SoftwareApplication`（有真实评分才输出 `aggregateRating`）
- 全站 `WebSite`（含 SearchAction）与 `Organization`；首页与收录说明页输出 `FAQPage`
- `/llms.txt` 提供品牌一句话、核心页面、URL 规则、审核说明与引用限制

## 9. 图标

`public/` 下由脚本生成，可随时重跑：

```bash
npm run icons
```

产物：`icon-1024/512/192/32/16.png`、`apple-touch-icon-180.png`、`icon-maskable-512/192.png`、`favicon.ico`、`og-default.png`、`logo.svg`

---

## 10. 已知边界

- 单实例部署：限流与统计在进程内/单库内完成，多实例需替换共享存储
- 不接入邮件、OAuth、对象存储与自动绕过第三方 `X-Frame-Options`
- 平台不托管游戏文件，第三方游戏版权归原作者所有；移动端是否可玩由该游戏本身决定
- 部署演示环境使用临时磁盘保存 SQLite，实例重建会重置数据；需要持久化请使用 Docker Compose 的 `/data` 卷或外部数据库
