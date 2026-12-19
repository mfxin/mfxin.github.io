(function() {
  'use strict';

  var button = document.getElementById('copy-feed-url');
  if (!button) return;

  var status = document.getElementById('subscribe-copy-status');
  var label = button.querySelector('span');
  var resetTimer;

  function showCopied() {
    label.textContent = '已复制';
    status.textContent = '订阅地址已复制';
    window.clearTimeout(resetTimer);
    resetTimer = window.setTimeout(function() {
      label.textContent = '复制 Atom 地址';
      status.textContent = '';
    }, 3000);
  }

  button.addEventListener('click', function() {
    var url = button.getAttribute('data-feed-url');
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(url).then(showCopied).catch(function() {
        window.prompt('复制下面的订阅地址', url);
      });
    } else {
      window.prompt('复制下面的订阅地址', url);
    }
  });
}());
