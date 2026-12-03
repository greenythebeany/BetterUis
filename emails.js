// UIS writes e-mail addresses as "name [at] domain" everywhere; show them as
// real addresses ("name@domain"). Text only - links already carry their own
// target, so nothing about where they go changes.
(function () {
  'use strict';

  const AT = /\s*\[at\]\s*/gi;

  function fix(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.nodeValue.toLowerCase().includes('[at]')
        && !node.parentElement.closest('script, style, textarea, input')
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => { node.nodeValue = node.nodeValue.replace(AT, '@'); });
  }

  function start() {
    fix(document.body);
    // content added later (tabs, dialogs, suggestion lists)
    new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (node.nodeType === 1) fix(node);
        else if (node.nodeType === 3 && node.parentElement) fix(node.parentElement);
      }));
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
