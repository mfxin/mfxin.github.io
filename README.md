# 芯领神会

Fanxin Meng 的个人博客，使用 **Hexo + NexT + GitHub Pages** 搭建。布局参考 [pdpeng.github.io](https://pdpeng.github.io)：顶部导航、左侧文章目录与站点概览、标签/归档和本地搜索。

![首页桌面预览](docs/preview-desktop.png)

<img src="docs/preview-mobile.png" alt="首页手机预览" width="320">

- 线上地址：<https://mfxin.github.io/>
- 源码仓库：<https://github.com/mfxin/mfxin.github.io>
- 当前状态：已发布 [LPDDR6 总览](https://mfxin.github.io/2026/12/19/lpddr6-overview/) 和 [LPDDR 中的 CAS](https://mfxin.github.io/2026/12/19/lpddr-cas-role/)
- 订阅与邮件订阅人数：<https://mfxin.github.io/subscribe/>

## 技术栈

- [Hexo 8](https://hexo.io/zh-cn/) 静态站点生成
- [NexT 8](https://theme-next.js.org/) 的 Muse 方案
- GitHub Actions 自动构建并部署到 GitHub Pages
- 本地搜索（`hexo-generator-searchdb`）、Atom、Sitemap、robots.txt
- 跟随系统的浅色 / 深色模式
- 无统计脚本、无评论系统；图标样式来自 Font Awesome CDN

## 本地运行

需要 Node.js 22 或更高版本。

```bash
npm ci
npm run server
```

打开 <http://localhost:4000>。构建静态文件用 `npm run build`，产物在 `public/`。

## 写一篇新文章

```bash
npm run new -- "我的第一篇文章"
```

Hexo 会在 `source/_posts/` 生成带日期的 Markdown 文件，填写 front matter 和正文即可：

```markdown
---
title: 我的第一篇文章
date: 2026-12-19 20:00:00
categories:
  - 随笔
tags:
  - 开始
description: 一句话摘要，会用于摘要和分享卡片。
---

正文从这里开始。

<!-- more -->

“阅读全文”之后的内容。
```

有了文章后，Hexo 自带的首页、归档、分类、标签和 Atom 生成器会自动接管；`scripts/empty-blog.js` 里给零文章状态准备的兜底页面会自动退出，无需手动删除。

## 订阅说明

侧栏的 RSS 图标、关于页的“RSS / Atom”和页脚的“订阅”都指向 `/subscribe/`，而不是直接打开 XML。订阅页提供两种方式：

- **邮件订阅**：表单提交到 Buttondown（`https://buttondown.com/api/emails/embed-subscribe/mfxin`）；读者确认后，新文章会通过邮件送达。页脚显示 Buttondown 的确认订阅人数。
- **RSS / Atom**：真正的 feed 地址仍是 `/atom.xml`，`<link rel="alternate">` 保持指向它，RSS 阅读器可以正常自动发现；订阅页提供“复制 Atom 地址”按钮。

订阅人数由 `npm run build` 之前的 `tools/fetch-subscriber-count.mjs` 读取 Buttondown API 生成到 `source/_data/subscriber_count.json`。GitHub Actions 的 `BUTTONDOWN_API_KEY` secret 提供 API 凭证；工作流每小时也会重新构建一次，更新页脚数字。若本地没有该环境变量，脚本会保留上次的计数文件，不阻塞构建。当前 secret 使用 Buttondown 自动生成的 Primary Key；更稳妥的做法是在 Buttondown 后台新建一个只授予 `Subscribers: Read` 权限的 Key 并替换 secret。

RSS 读者直接拉取 `atom.xml`，没有登录或关注关系，站点无法知道他们是谁。因此页脚的“邮件订阅 N 人”**只统计 Buttondown 的确认邮件订阅者**，不包含 RSS 读者，也不展示邮箱地址。不要把页面访问量或点击量当成订阅数。

## 发布到 GitHub Pages

1. 把改动提交并推送到 `main` 分支。
2. `.github/workflows/pages.yml` 会执行 `npm ci`、`npm run build`，再把 `public/` 上传为 Pages artifact。
3. 在仓库的 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。

工作流使用 Node.js 24，权限只包含读取仓库、写入 Pages 和 OIDC。无需 `gh-pages` 分支，也不要提交 `public/`。

## 常用配置

| 想改什么 | 文件 |
| --- | --- |
| 站点标题、副标题、简介、作者、网址 | `_config.yml` |
| 菜单、头像、社交链接、配色、搜索、代码块 | `_config.next.yml` |
| 全站细节样式 | `source/css/custom.css` |
| 头像、favicon、空状态芯片图标 | `source/images/` |
| “关于”页内容 | `source/about/index.md` |
| 零文章时的首页 / 归档 / Atom 兜底 | `scripts/empty-blog.js` |
| 本地搜索的零文章提示 | `source/js/blog.js` |
| 部署后的 CSS / JS 缓存刷新 | `scripts/asset-version.js` |
| 订阅页、邮件表单与复制按钮 | `source/subscribe/index.md`、`source/js/subscribe.js` |
| 页脚订阅入口与人数 | `source/_data/footer.njk` |
| 从 Buttondown 更新订阅人数 | `tools/fetch-subscriber-count.mjs`、`source/_data/subscriber_count.json` |
| 新文章模板 | `scaffolds/post.md` |

头像来自 GitHub 账号 `mfxin`，已下载到本地，运行时不会请求 GitHub。当前社交链接只有 GitHub 和本站 RSS；如需修改，编辑 `_config.next.yml` 的 `social`。

## 目录

```text
.
├── .github/workflows/pages.yml   # GitHub Pages 构建与部署
├── docs/                         # README 预览截图
├── scaffolds/                    # 新建文章 / 页面模板
├── scripts/empty-blog.js         # 空站兜底（有文章后自动失效）
├── scripts/asset-version.js      # 给 CSS / JS 加构建版本，避免旧缓存混用
├── tools/fetch-subscriber-count.mjs # 构建前更新 Buttondown 订阅人数
├── source/
│   ├── _posts/                   # 文章目录（LPDDR6 总览、LPDDR 中的 CAS）
│   ├── _data/head.njk            # 自定义样式与 RSS 发现链接
│   ├── about/                    # 关于页
│   ├── categories/               # 分类总览页
│   ├── css/custom.css            # 自定义样式
│   ├── _data/footer.njk          # 页脚订阅入口与订阅人数
│   ├── _data/subscriber_count.json # 最近一次更新的订阅人数
│   ├── images/                   # 头像与图标
│   ├── js/blog.js                # 零文章时的搜索提示
│   ├── js/subscribe.js           # 订阅页的复制按钮
│   ├── subscribe/                # 友好的订阅说明页
│   ├── tags/                     # 标签总览页
│   ├── 404.md                    # 404 页面源文件
│   └── robots.txt
├── _config.yml                   # Hexo 配置
├── _config.next.yml              # NexT 主题配置（自 NexT 默认配置调整）
├── package.json
└── package-lock.json
```

## 空站兜底

Hexo 自带生成器在零文章时不会输出首页、归档页和 Atom。现在已有文章，所以下面这些兜底不会被触发；如果以后把文章全部移走，它们会再次生效。`scripts/empty-blog.js` 只在文章数为 0 时补上：

- 带空状态说明的首页 `/`
- 带空状态说明的归档页 `/archives/`
- 一个合法的空 Atom feed `/atom.xml`

分类、标签页面由普通页面生成，没有内容时会显示空状态。本地搜索索引会随站点预加载：零文章时显示“还没有文章可搜索”，发布文章后则按文章内容返回结果。

GitHub Pages 会缓存 CSS / JS 约 10 分钟。`scripts/asset-version.js` 会为当次构建的本地 CSS / JS 链接自动追加 `?v=构建版本`，避免刷新后出现新 HTML 配旧样式的问题。

## 设计说明

- 首页保持参考站的克制排版：居中站点标题、图标导航、简洁正文区域。
- 文章页 / 页面使用参考站的左侧深色栏结构，含目录和站点概览切换。
- 视觉上用深墨色 + 芯片青绿色强调，配合本地生成的芯片图标和 favicon，让“芯领神会”有自己的识别度。
- 动效默认关闭，内容不依赖 JavaScript 才能显示；屏幕尺寸 320px 到桌面宽度均已验证。
