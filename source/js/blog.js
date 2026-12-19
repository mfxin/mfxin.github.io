(function() {
  'use strict';

  // The stock local-search UI keeps a loading spinner until its index is
  // fetched, and has no useful empty-index message. On a brand-new blog the
  // index has zero entries, so show an intentional empty state instead.
  fetch('/search.xml', { cache: 'no-store' })
    .then(function(response) {
      if (!response.ok) throw new Error('search index unavailable');
      return response.text();
    })
    .then(function(xml) {
      if (/<entry(?:\s|>)/.test(xml)) return;

      var message = '<div class="search-empty-state" role="status">' +
        '<p>还没有文章可搜索</p>' +
        '<span>发布第一篇文章后，再来这里找找。</span>' +
        '</div>';

      function patch(container) {
        if (!container || container.querySelector('.search-empty-state')) return;
        container.innerHTML = message;
      }

      function observe() {
        var container = document.querySelector('.search-result-container');
        if (!container) return;
        patch(container);
        new MutationObserver(function() {
          patch(container);
        }).observe(container, { childList: true });
      }

      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', observe);
      } else {
        observe();
      }
    })
    .catch(function() {
      // If the index cannot be loaded, keep the theme's default error state.
    });
}());
