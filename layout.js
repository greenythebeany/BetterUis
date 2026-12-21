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

// Cells that spill over their neighbours. A table whose columns can't grow
// (fixed layout, set widths) with text UIS keeps on one line (nowrap, &nbsp;
// between words, nowrap children) draws that text straight over the next
// column - e.g. subject names over "Úloha" in a teacher's "Výučba" table.
// Find such tables by measuring and let their cells wrap (style.css,
// table.ba-cells-wrap). Only tables that actually overflow are touched.
(function () {
  'use strict';

  function overflowing(cell) {
    // a cell that clips or scrolls on purpose (ellipsis, scroller) is fine
    return cell.clientWidth > 0 && cell.scrollWidth > cell.clientWidth + 2
      && getComputedStyle(cell).overflowX === 'visible';
  }

  function scan() {
    document.querySelectorAll('table:not(.ba-cells-wrap)').forEach((table) => {
      for (const row of table.rows) {
        for (const cell of row.cells) {
          if (cell.querySelector('table') || !overflowing(cell)) continue;
          table.classList.add('ba-cells-wrap');
          return;
        }
      }
    });
  }

  let timer = 0;
  function later() {
    clearTimeout(timer);
    timer = setTimeout(scan, 150);
  }

  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later);
  window.addEventListener('resize', later);
})();

// A checkbox and its "&nbsp;Label" are loose siblings in a cell, so a line
// could break between them - the box ended one line, its text began the
// next (Vyhľadávanie, Projekty, Katalóg knižnice, Katalóg predmetov). Wrap
// each pair in a <label class="ba-pair"> (clicking the text ticks the box
// too); a <br>-separated list becomes td.ba-pair-list (style.css).
(function () {
  'use strict';

  const STOP = new Set(['INPUT', 'BR', 'TABLE', 'DIV', 'P', 'UL', 'OL', 'SELECT', 'TEXTAREA', 'LABEL']);

  function pair(input) {
    const first = input.nextSibling;
    if (!first || !/\S/.test((first.textContent || '').replace(/\u00a0/g, ' '))) return false;
    const label = document.createElement('label');
    label.className = 'ba-pair';
    input.before(label);
    label.append(input);
    let next = label.nextSibling;
    while (next && !(next.nodeType === 1 && STOP.has(next.tagName))) {
      const move = next;
      next = next.nextSibling;
      label.append(move);
    }
    const texts = Array.from(label.childNodes).filter((n) => n.nodeType === 3);
    texts.forEach((n) => { n.textContent = n.textContent.replace(/\u00a0/g, ' '); });
    if (texts.length) {
      texts[0].textContent = texts[0].textContent.replace(/^\s+/, '');
      const last = texts[texts.length - 1];
      last.textContent = last.textContent.replace(/\s+$/, '');
    }
    label.after(document.createTextNode(' '));
    return true;
  }

  function run() {
    if (/\/lide\//.test(location.pathname)) return; // people.js builds its own
    document.querySelectorAll('.mainpage td > input[type="checkbox"]').forEach((input) => {
      if (input.closest('label, [data-ba-people]')) return;
      const cell = input.parentElement;
      if (pair(input) && cell.querySelectorAll(':scope > br').length >= 2
        && cell.querySelectorAll(':scope > label.ba-pair').length >= 3) {
        cell.classList.add('ba-pair-list');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
