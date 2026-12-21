// Pošta on a phone: swipe a message left to uncover big Reply / Forward /
// Delete buttons (the same links as the small icons in the row). The swipe
// itself never does anything - a button still has to be tapped.
(function () {
  'use strict';

  const WIDTH = 216;

  function panel(row) {
    const ops = row.querySelector('td.ba-m-ops');
    if (!ops) return null;
    let box = ops.querySelector('.ba-swipe');
    if (box) return box;
    box = document.createElement('div');
    box.className = 'ba-swipe';
    ops.querySelectorAll('a').forEach((link) => {
      const icon = link.querySelector('.uf-icon');
      if (!icon) return;
      const action = document.createElement('a');
      action.href = link.href;
      if (/menu_akce=vymazat/.test(link.href)) action.className = 'is-delete';
      action.append(icon.cloneNode(true), document.createTextNode(icon.getAttribute('aria-label') || ''));
      box.append(action);
    });
    ops.append(box);
    return box;
  }

  function run() {
    const list = document.querySelector('.ba-mail-list');
    if (!list || !window.matchMedia('(hover: none) and (pointer: coarse)').matches) return;
    list.classList.add('ba-swipes');
    let open = null;
    let drag = null;
    const place = (row, x, smooth) => {
      row.style.transition = smooth ? 'transform .22s var(--ease)' : 'none';
      row.style.transform = x ? `translateX(${x}px)` : '';
    };
    const close = () => { if (open) { place(open, 0, true); open = null; } };

    list.addEventListener('touchstart', (e) => {
      if (e.target.closest('.ba-swipe')) return;
      const row = e.target.closest('tbody > tr');
      if (open && open !== row) close();
      if (!row || e.touches.length !== 1) return;
      const p = e.touches[0];
      drag = { row, x: p.clientX, y: p.clientY, from: open === row ? -WIDTH : 0, at: 0, on: false };
    }, { passive: true });

    list.addEventListener('touchmove', (e) => {
      if (!drag) return;
      const p = e.touches[0];
      const dx = p.clientX - drag.x;
      const dy = p.clientY - drag.y;
      if (!drag.on) {
        if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) { drag = null; return; }
        if (Math.abs(dx) < 12) return;
        if (!panel(drag.row)) { drag = null; return; }
        drag.on = true;
      }
      e.preventDefault();
      drag.at = Math.max(-WIDTH, Math.min(0, drag.from + dx));
      place(drag.row, drag.at, false);
    }, { passive: false });

    const end = () => {
      if (!drag) return;
      const { row, on, at, from } = drag;
      drag = null;
      if (!on) return;
      const show = from ? at < -WIDTH * 0.75 : at < -WIDTH * 0.25;
      place(row, show ? -WIDTH : 0, true);
      open = show ? row : null;
    };
    list.addEventListener('touchend', end);
    list.addEventListener('touchcancel', end);
    // a tap elsewhere puts the row back
    document.addEventListener('click', (e) => {
      if (!open || e.target.closest('.ba-swipe')) return;
      if (open.contains(e.target)) e.preventDefault();
      close();
    }, true);
  }

  // mobile.js marks the list on DOMContentLoaded too, before this file
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
