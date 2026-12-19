/* global hexo */

'use strict';

// GitHub Pages caches CSS/JS for ten minutes at a time. A fresh deployment
// can otherwise mix new HTML with the previous theme's stylesheet. Adding a
// build-scoped query string makes every page load a matching asset set.
const buildId = (process.env.GITHUB_SHA || Date.now().toString(36)).slice(0, 12);

hexo.extend.filter.register('after_render:html', function(html) {
  return html.replace(
    /\b(src|href)="(\/(?:css|js)\/[^"?#]+\.(?:css|js))"/g,
    '$1="$2?v=' + buildId + '"'
  );
});
