# hhtblog

一个简洁、强大、零外部服务依赖的 Markdown 博客系统。文章是本地文件，写作在浏览器里完成，部署在任何你能想到的地方。

> hhtblog 是独立原创实现：自有品牌、自有设计系统、自有代码结构，不是任何现有博客系统的分支、主题或换皮版本。

---

## 为什么选择 hhtblog

| 痛点 | hhtblog 的做法 |
| :--- | :--- |
| 写作依赖第三方平台与令牌 | 文章就是项目里的 `.md` 文件，随时可拿走、可用 Git 管理 |
| 编辑体验割裂，图片上传麻烦 | 内置功能完整的编辑器：分屏预览、快捷键、拖拽/粘贴上传 |
| 界面花哨，文字被淹没 | 原创极简设计，浅色/深色主题，以排版和留白为核心 |
| 部署平台文件系统只读 | 双模式存储：本地文件系统 / Git 仓库，自动适配 |
| 内容更新后要手动重建 | 动态渲染即时可见 + 自动通知平台重新部署 |
| 备案信息难以维护 | 后台直接填写 ICP 与公安备案号，页脚自动生成合规链接 |

---

## 功能一览

**前台**

- 原创精致界面：渐变品牌视觉、光晕网格背景、卡片悬浮动效、精选文章大卡、站点数据概览
- 首页、文章详情、分类、标签、归档、关于、搜索、404
- Markdown 渲染：GFM 表格、任务列表、代码块高亮、自动锚点
- **代码一键复制**、**图片点击灯箱预览**
- 文章目录（TOC）与滚动高亮、阅读进度条、返回顶部
- **文章互动**：点赞、收藏、复制文章链接、系统分享（浏览器本地持久化，无需后端）
- **相关文章推荐**（按共享标签/分类智能计算）
- **标签云**：按文章数量自动调整字号
- 全文即时搜索（标题 / 摘要 / 正文 / 标签 / 分类）+ **关键词高亮**
- **全局快速搜索**：任意页面 `Ctrl/⌘ + K` 或 `/` 唤起命令面板
- 上一篇 / 下一篇、阅读时长估算、日期倒序
- 深浅双主题（跟随系统 + 本地记忆，无闪烁）
- SEO：Metadata、Open Graph、sitemap.xml、rss.xml、robots.txt

**后台**

- 文章管理：列表、筛选、新建、编辑、删除、草稿标记
- 强大的 Markdown 编辑器：
  - 编辑 / 分屏 / 预览三种模式，滚动同步
  - 工具栏：H1–H3、加粗、斜体、删除线、行内代码、引用、有序/无序/任务列表、链接、表格、代码块、分割线
  - 快捷键：`Ctrl/Cmd+S` 保存、`Ctrl/Cmd+B/I/K` 格式、`Ctrl/Cmd+Z/Y` 撤销重做
  - 图片：点击上传、拖拽上传、`Ctrl+V` 粘贴上传，PNG/JPG/GIF/WebP，5MB 限制
  - 自动保存草稿到浏览器，刷新后提示恢复
  - 字数统计与阅读时长
  - 元数据表单：标题、slug、日期、摘要、标签、分类、封面、草稿状态
- 站点设置：名称、描述、作者、简介、页脚、导航、社交链接
- **备案信息**：ICP 备案号与查询链接、公安备案号与查询链接
- 单密码鉴权（HttpOnly Cookie），写操作全部受保护

---

## 技术栈

| 层面 | 选型 |
| :--- | :--- |
| 框架 | Next.js 15 App Router + React 19 |
| 语言 | TypeScript（严格模式） |
| 样式 | 原生 CSS 变量设计系统，无 UI 框架依赖 |
| Markdown | unified / remark / rehype / gray-matter |
| 内容存储 | 本地文件系统 或 GitHub Contents API |
| 运行时 | Node.js 20.9+ |

---

## 快速开始

```bash
# 1. 进入项目
cd hhtblog

# 2. 安装依赖
npm install

# 3. 复制环境变量模板（可选）
cp .env.example .env.local

# 4. 启动开发服务器
npm run dev
```

打开 <http://localhost:3000> 查看博客，访问 <http://localhost:3000/admin> 进入后台，默认密码为 `hhtblog2026`（请尽快通过环境变量修改）。

生产运行：

```bash
npm run build
npm run start        # 默认监听 3000 端口
```

---

## 管理后台使用指南

### 登录

访问 `/admin`，输入 `HHTBLOG_ADMIN_PASSWORD` 配置的密码。若未配置，使用默认密码 `hhtblog2026`。

### 写作与编辑

1. 进入后台 → 点击「+ 写文章」
2. 填写标题与文章标识（slug，决定网址，如 `my-first-post`）
3. 在正文区写作，右侧实时预览；工具栏与快捷键均可使用
4. 图片可直接拖入编辑区或按 `Ctrl/Cmd+V` 粘贴
5. 设置标签、分类、摘要（留空自动提取），勾选「草稿」可暂不发布
6. 点击「保存文章」或按 `Ctrl/Cmd+S`

保存后前台立即可见（动态渲染），若配置了部署 Hook 还会自动通知平台更新。

### 备案信息配置

后台 → **站点设置** → **备案信息**：

| 字段 | 说明 | 页脚行为 |
| :--- | :--- | :--- |
| ICP 备案号 | 如 `粤ICP备12345678号` | 显示可点击文字，链接到工信部备案系统 |
| ICP 查询链接 | 可留空 | 留空默认 `https://beian.miit.gov.cn/` |
| 公安备案号 | 如 `粤公网安备 44030002000001号` | 前置公安备案小图标，显示可点击文字 |
| 公安备案查询链接 | 可留空 | 留空时从备案号提取编码，自动指向全国互联网安全管理服务平台 |

留空任一项则页脚不显示对应备案信息。公安备案号中的数字编码会自动用于生成查询链接，无需手动填写完整地址。

### 存储状态

后台保存成功后会提示实际动作，例如「已保存到本地」「已提交到 Git 仓库，已通知部署平台更新」，方便确认内容落到了哪里。

---

## Markdown 写作速查

```markdown
# 一级标题（正文不建议使用）
## 二级标题（进入目录）
### 三级标题（进入目录）

**加粗** *斜体* ~~删除线~~ `行内代码`

- 无序列表
- [ ] 任务列表

1. 有序列表
2. 第二项

> 引用文字

| 列一 | 列二 |
| :--- | :--- |
| 内容 | 内容 |

```js
console.log('代码块高亮');
```

![图片说明](/uploads/example.png)
```

原始 HTML 不会被渲染，避免脚本注入风险。

---

## 存储与自动更新机制

### 两种存储模式

| 模式 | 环境变量 | 适用场景 | 写操作 |
| :--- | :--- | :--- | :--- |
| `local`（默认） | `HHTBLOG_STORAGE=local` | 本地开发、Windows/Linux 服务器、宝塔面板 | 直接写入 `content/` 与 `public/uploads/` |
| `git` | `HHTBLOG_STORAGE=git` | Vercel、EdgeOne 等 Serverless 平台 | 通过 GitHub API 提交到仓库 |

**Git 模式的安全设计**：写操作会先尝试写本地（只读环境自动忽略），再提交到远端仓库；同时写入内存覆盖层，因此当前运行实例无需等待重新部署就能看到新内容。重启后由新构建接管。

### 自动更新

- 本地模式：所有页面采用动态渲染，写文件后刷新即见新内容，无需重启服务
- Git 模式：
  1. 保存时提交到 GitHub，Git push 本身会触发所连接平台的自动构建
  2. 若配置了 `HHTBLOG_REDEPLOY_HOOK`，保存后会立即向该地址发送 POST 请求，主动触发重新部署
- 未配置 Hook 时不影响保存，仅少了主动通知这一步

---

## 环境变量

复制 `.env.example` 为 `.env.local` 后填写。所有变量都是可选项。

| 变量 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `HHTBLOG_SITE_URL` | `http://localhost:3000` | 站点对外地址，用于 sitemap/RSS |
| `HHTBLOG_ADMIN_PASSWORD` | `hhtblog2026` | 后台密码，务必修改 |
| `HHTBLOG_STORAGE` | `local` | 存储模式：`local` 或 `git` |
| `HHTBLOG_GITHUB_REPO` | — | Git 模式的 `owner/repo` |
| `HHTBLOG_GITHUB_BRANCH` | `main` | Git 模式的目标分支 |
| `HHTBLOG_GITHUB_TOKEN` | — | 具有 Contents 读写权限的 Token |
| `HHTBLOG_REDEPLOY_HOOK` | — | 平台部署 Hook 地址 |

**Token 权限建议**：使用 Fine-grained token，仅勾选目标仓库的 `Contents: read and write`，不要授予整个账号权限。

---

## 部署指南

### 1. Vercel

1. 将项目推送到 GitHub 仓库
2. Vercel → Add New → Project，导入该仓库
3. Framework Preset 选择 **Next.js**，Build Command 为 `npm run build`，Output Directory 保持默认 `.next`
4. 在 Environment Variables 中添加：
   - `HHTBLOG_ADMIN_PASSWORD`（必改）
   - `HHTBLOG_SITE_URL=https://你的域名`
   - `HHTBLOG_STORAGE=git`
   - `HHTBLOG_GITHUB_REPO=你的用户名/你的仓库`
   - `HHTBLOG_GITHUB_BRANCH=main`
   - `HHTBLOG_GITHUB_TOKEN=...`
5. 在 Vercel 项目 Settings → Git → Deploy Hook 创建一个 Hook，将其 URL 填入 `HHTBLOG_REDEPLOY_HOOK`
6. 部署完成后访问 `/admin` 登录写作，保存即自动提交并触发重新部署

> 验证方法：后台新建一篇文章 → 在 GitHub 仓库 `content/posts/` 看到对应 `.md` → Vercel 出现新的 Deployment → 前台可见新文章。

### 2. 腾讯云 EdgeOne Pages

1. 在 EdgeOne Pages 中连接 Git 仓库，选择 Node.js / Next.js 项目类型
2. 构建命令：`npm install && npm run build`；运行命令：`npm run start`；端口：`3000`
3. 按上面「Vercel」第 4 步配置相同的环境变量（`HHTBLOG_STORAGE=git`）
4. 开启「推送到分支时自动部署」，使 Git 提交触发构建
5. 若平台提供部署 Hook，填入 `HHTBLOG_REDEPLOY_HOOK`

> 说明：本工程包含 API 路由，需要 Node.js 运行时。若某环境仅提供静态托管，可以将前台静态化后部署，但管理后台需运行在本地或可写服务器，并通过 `git` 模式同步内容。

### 3. Linux 服务器（Ubuntu / CentOS 等）

```bash
# 安装 Node.js 20+（以 nvm 为例）
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.0/install.sh | bash
source ~/.bashrc
nvm install 22

# 部署项目
cd /var/www
git clone <你的仓库> hhtblog
cd hhtblog
npm install
cp .env.example .env.local   # 编辑配置，修改密码
npm run build

# 使用 PM2 常驻
npm install -g pm2
pm2 start npm --name hhtblog -- start
pm2 save && pm2 startup
```

Nginx 反向代理示例：

```nginx
server {
    listen 80;
    server_name example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

证书可使用 `certbot --nginx` 配置 HTTPS。

### 4. Windows 服务器

1. 安装 Node.js 20+ LTS（官网 MSI 安装包）
2. 在项目目录执行：
   ```powershell
   npm install
   copy .env.example .env.local
   npm run build
   npm run start
   ```
3. 如需开机自启，可用 [nssm](https://nssm.cc/) 将 `npm run start` 注册为服务，或使用 IIS + URL Rewrite 反向代理到 `http://127.0.0.1:3000`
4. 确保运行账户对 `content/`、`public/uploads/` 有写权限

### 5. 宝塔面板

1. 软件商店安装 **Node.js 版本管理器**，选择 Node.js 20 或 22
2. 安装 **PM2 管理器**
3. 上传项目到 `/www/wwwroot/hhtblog`，打开终端执行：
   ```bash
   cd /www/wwwroot/hhtblog
   npm install
   cp .env.example .env.local
   npm run build
   ```
4. PM2 管理器 → 添加 Node 项目：
   - 项目目录：`/www/wwwroot/hhtblog`
   - 启动文件：`./node_modules/next/dist/bin/next`
   - 参数：`start`
   - 端口：`3000`
5. 网站 → 添加站点 → 设置 → 反向代理 → 目标 URL 填 `http://127.0.0.1:3000`
6. 确认 `content/` 与 `public/uploads/` 目录可写（存储模式保持 `local`）

---

## 目录结构

```
hhtblog/
├── content/
│   ├── posts/            # 所有文章（.md + frontmatter）
│   └── site.json         # 站点配置，后台可编辑
├── public/
│   ├── favicon.svg       # 原创站点图标
│   └── uploads/          # 后台上传的图片
├── src/
│   ├── app/
│   │   ├── page.tsx                  # 首页
│   │   ├── post/[slug]/              # 文章详情
│   │   ├── tags/ categories/ archive/ about/ search/
│   │   ├── admin/                    # 后台与登录
│   │   ├── api/                      # 文章/图片/站点/鉴权/预览接口
│   │   ├── sitemap.ts rss.xml robots.ts
│   │   └── globals.css               # 原创设计系统
│   ├── components/                   # 前台组件
│   │   └── admin/                    # 后台组件与编辑器
│   └── lib/
│       ├── posts.ts markdown.ts site.ts
│       ├── storage.ts                # 本地/Git 双模式存储
│       ├── auth.ts client-api.ts types.ts
├── .env.example
└── README.md
```

---

## 安全建议

- 首次部署立即修改 `HHTBLOG_ADMIN_PASSWORD`
- Git 模式使用最小权限的 Fine-grained Token，并妥善保管
- 不要把 `.env.local` 提交到仓库（已在 `.gitignore` 中忽略）
- 后台上传仅允许位图格式，已拒绝 SVG 以避免脚本注入
- 对公网部署建议启用 HTTPS，并在 Nginx/平台侧限制管理路径的访问频率

---

## 常见问题

**Q：为什么后台保存后前台没有立即变化？**
A：本地模式应为即时可见。若是 Git 模式且未配置 Hook，需等待平台完成自动构建；也可手动在平台触发部署。

**Q：可以不用 Git 模式部署到 Vercel 吗？**
A：可以自由浏览，但平台文件系统只读，后台写入无法持久化。建议使用 Git 模式。

**Q：文章存在哪里？我可以迁移吗？**
A：`content/posts/*.md`，标准 frontmatter + Markdown，可直接迁移到任何静态站点生成器。

**Q：Git 模式下上传的图片打不开？**
A：图片使用 GitHub raw 链接。若仓库是私有仓库，raw 链接需要登录才能访问。建议使用公开仓库，或把图片托管到图床后在文章中直接写入外部图片地址。

**Q：如何修改默认密码？**
A：设置环境变量 `HHTBLOG_ADMIN_PASSWORD`，重启服务后生效。

**Q：公安备案图标是真实的公安徽标吗？**
A：不是。页脚使用的是本项目原创的盾牌与星形标识，用于提示「公安备案」；备案号链接指向官方查询平台。

---

## 许可

本项目为独立原创实现，可自由用于个人学习和合法站点建设。请遵守所在地区的法律法规，备案信息请如实填写。
