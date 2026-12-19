/* global hexo */

'use strict';

const EMPTY_HOME = `
<section class="empty-state" aria-labelledby="empty-state-title">
  <img class="empty-state-icon" src="/images/favicon-source.png" width="64" height="64" alt="">
  <h2 id="empty-state-title">第一篇文章，正在路上</h2>
  <p>这里还没有文章。等第一篇写下来，它会出现在这里。</p>
  <p class="empty-state-links">
    <a class="empty-state-primary" href="/about/">关于本站</a>
    <a href="https://github.com/mfxin">GitHub</a>
  </p>
</section>`;

// The stock generators stay silent when there are zero posts. Keep the blog
// usable (and linkable) before its first article is written.
hexo.extend.generator.register('empty-blog-home', function(locals) {
  if (locals.posts.length !== 0) return;

  return {
    path: '',
    layout: ['index', 'archive'],
    data: {
      __index: true,
      base: '',
      total: 1,
      current: 1,
      current_url: '',
      posts: locals.posts,
      prev: 0,
      prev_link: '',
      next: 0,
      next_link: ''
    }
  };
});

hexo.extend.generator.register('empty-blog-archive', function(locals) {
  if (locals.posts.length !== 0) return;

  return {
    path: 'archives/',
    layout: ['page'],
    data: {
      title: '归档',
      toc: { enable: false },
      content: `
<section class="empty-state empty-state-compact" aria-label="归档状态">
  <h2>还没有归档</h2>
  <p>发布第一篇文章后，这里会按时间整理所有内容。</p>
  <p class="empty-state-links"><a class="empty-state-primary" href="/">返回首页</a></p>
</section>`
    }
  };
});

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// hexo-generator-feed deliberately skips empty sites. Keep a valid feed
// endpoint so the RSS links stay usable until the first post is published.
hexo.extend.generator.register('empty-blog-feed', function(locals) {
  if (locals.posts.length !== 0) return;

  const config = hexo.config;
  const siteUrl = config.url.replace(/\/+$/, '') + '/';
  const feedPath = String(config.feed.path || 'atom.xml').replace(/^\/+/, '');
  const title = escapeXml(config.title);
  const subtitle = escapeXml(config.subtitle || config.description);
  const author = escapeXml(config.author);
  const updated = new Date().toISOString();

  return {
    path: feedPath,
    data: `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${title}</title>
  <subtitle>${subtitle}</subtitle>
  <link href="${escapeXml(siteUrl)}" rel="alternate"/>
  <link href="${escapeXml(siteUrl + feedPath)}" rel="self"/>
  <id>${escapeXml(siteUrl)}</id>
  <updated>${updated}</updated>
  <author><name>${author}</name></author>
  <generator uri="https://hexo.io/">Hexo</generator>
</feed>
`
  };
});

hexo.extend.filter.register('after_render:html', function(html) {
  const main = '<div class="main-inner index posts-expand">';

  if (!html.includes(main) || html.includes('class="post-block"')) return html;

  return html.replace(main, main + EMPTY_HOME);
});
