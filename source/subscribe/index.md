---
title: 订阅
date: 2026-12-19 15:20:00
type: page
description: 如何用 RSS 阅读器订阅芯领神会，以及为什么纯静态博客无法准确统计 RSS 订阅人数。
---

这个博客通过 **Atom feed** 发布更新。Atom 是 RSS 的同类格式，面向 RSS 阅读器，不是电子邮件订阅。

## 怎么订阅

1. 复制订阅地址：`https://mfxin.github.io/atom.xml`
2. 在 RSS 阅读器中添加这个地址。Feedly、Inoreader、NetNewsWire、Thunderbird 等支持 Atom 的工具都可以。
3. 以后有新文章时，阅读器会自动拉取。

<div class="subscribe-actions">
  <button type="button" class="subscribe-copy" id="copy-feed-url" data-feed-url="https://mfxin.github.io/atom.xml">
    <i class="fa fa-copy fa-fw" aria-hidden="true"></i><span>复制 Atom 地址</span>
  </button>
  <span class="subscribe-status" id="subscribe-copy-status" role="status" aria-live="polite"></span>
</div>

> 直接打开 `/atom.xml` 会看到 XML 源码，这不是故障。浏览器只是把它当普通文本显示；把同一个地址放进 RSS 阅读器，才是真正的订阅。

## 为什么没有“订阅人数”？

本站托管在 GitHub Pages，是一个纯静态网站。RSS 阅读器会直接请求我们发布在 GitHub Pages 上的 `atom.xml`，这里没有“登录”或“关注”按钮，阅读器也不会把读者名单告诉站点。因此：

- 没有统一的“订阅人数”可以读取；
- 第三方阅读器能看到的订阅数只覆盖它自己的用户；
- 用访问量或按钮点击量冒充订阅人数，会得到误导性的结果。

所以本站暂时不展示“订阅人数”。如果希望有可验证的订阅关系，可以接入邮件订阅服务（例如 Buttondown、Follow.it），或自建 RSS 访问网关做近似估算。

## 隐私

Atom feed 是公开的，阅读器可以在不公开身份的情况下拉取它。

<script src="/js/subscribe.js" defer></script>
