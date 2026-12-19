---
title: 订阅
date: 2026-12-19 15:20:00
type: page
description: 通过邮件或 RSS 订阅芯领神会。邮件订阅由 Buttondown 提供。
---

两种方式任选：**邮件订阅**会在有新文章时收到邮件；**RSS / Atom** 则交给 RSS 阅读器。两种都免费，也都可以随时取消。

## 邮件订阅

把邮箱留在下面。新文章发布后，Buttondown 会发送邮件。提交后请到邮箱里点击确认链接。

<div id="email" class="email-subscribe-card">
  <form class="email-subscribe-form" action="https://buttondown.com/api/emails/embed-subscribe/mfxin" method="post">
    <label for="subscribe-email">邮箱地址</label>
    <input id="subscribe-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required>
    <button type="submit">邮件订阅</button>
  </form>
  <p class="email-subscribe-note">表单由 Buttondown 提供。邮箱仅用于发送「芯领神会」的文章更新，可随时退订。</p>
</div>

页脚会显示通过 Buttondown **确认的邮件订阅人数**，约每小时更新一次。这个数字只统计邮件订阅者，不包含 RSS 阅读器读者，也不会公开你的邮箱地址。

## RSS / Atom 订阅

这个博客通过 **Atom feed** 发布更新。Atom 是 RSS 的同类格式，面向 RSS 阅读器。

1. 复制订阅地址：`https://mfxin.github.io/atom.xml`
2. 在 RSS 阅读器中添加这个地址。Feedly、Inoreader、NetNewsWire、Thunderbird 等支持 Atom 的工具都可以。
3. 以后有新文章时，阅读器会自动拉取。

<div class="subscribe-actions">
  <button type="button" class="subscribe-copy" id="copy-feed-url" data-feed-url="https://mfxin.github.io/atom.xml">
    <i class="fa fa-copy fa-fw" aria-hidden="true"></i><span>复制 Atom 地址</span>
  </button>
  <span class="subscribe-status" id="subscribe-copy-status" role="status" aria-live="polite"></span>
</div>

> 直接打开 `/atom.xml` 会看到 XML 源码，这不是故障。浏览器只是把它当普通文本显示；把同一个地址放进 RSS 阅读器，才是真正的 RSS 订阅。

## 为什么 RSS 订阅没有“人数”？

RSS 和邮件订阅的工作方式不同。RSS 阅读器会直接请求我们发布的 `atom.xml`，这里没有“登录”或“关注”按钮，阅读器也不会把读者名单告诉站点。因此：

- 没有统一的“RSS 订阅人数”可以读取；
- 第三方阅读器能看到的订阅数只覆盖它自己的用户；
- 页面访问量、按钮点击量都不能冒充 RSS 订阅人数。

所以页脚显示的是 Buttondown 的**邮件订阅人数**，不是 RSS 订阅人数。

## 隐私

Atom feed 是公开的，阅读器可以在不公开身份的情况下拉取它。通过邮件订阅表单提交的邮箱由 Buttondown 处理，仅用于发送「芯领神会」的文章更新，可以随时退订。

<script src="/js/subscribe.js" defer></script>
