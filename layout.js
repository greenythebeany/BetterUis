// UIS layout shim. In December 2026 UIS dropped its old page skeleton
//   .wholepage > #base > #base-right > #stranka > .mainpage
// for
//   .wholepage > #stranka > main
// Every BetterUis stylesheet and script is written against the old one, so
// this puts the two wrappers back around #stranka and gives <main> the
// .mainpage class, as early as the parser creates them (document_start,
// before first paint). On pages that still use the old skeleton it does
// nothing.
(function () {
  'use strict';

  function wrapStranka(stranka) {
    if (stranka.closest('#base')) return;
    const base = document.createElement('div');
    base.id = 'base';
    base.setAttribute('data-betterais-shim', '');
    const right = document.createElement('div');
    right.id = 'base-right';
    stranka.before(base);
    base.append(right);
    right.append(stranka);
  }

  function markMain(main) {
    if (!main.classList.contains('mainpage')) main.classList.add('mainpage');
  }

  function check() {
    const stranka = document.getElementById('stranka');
    if (stranka && !stranka.closest('#base')) wrapStranka(stranka);
    const main = document.querySelector('#stranka > main');
    if (main) markMain(main);
    return Boolean(main);
  }

  if (check()) return;
  // the parser keeps appending into #stranka after it is moved, so wrapping
  // it the moment it exists is safe
  const observer = new MutationObserver(() => {
    if (check()) observer.disconnect();
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', () => {
    check();
    observer.disconnect();
  });
})();
