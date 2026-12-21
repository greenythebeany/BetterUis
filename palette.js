// Quick jump: Ctrl+K (⌘K on a Mac) opens a search box over the page that
// finds any UIS application by name and opens it.
// The list is the site's own menu: every page carries links to its
// applications (home-page cards, portal tiles, the "_m=" menu links), and
// each page visited adds the ones it shows to a list kept in localStorage
// (names and addresses only, on this computer). The first time the list is
// short, the home page - a plain view page - is read once to fill it.
(function () {
  'use strict';

  const KEY = 'ba-apps';
  const MAX = 600;
  const i18n = window.BetterAisI18n;
  const t = i18n ? i18n.translator(i18n.resolve('auto')) : (key) => key;
  const fold = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const icon = (name) => (window.BetterAisIcons && window.BetterAisIcons[name]) || '';

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }

  // an application is its path plus the menu id (_m) - the rest of the
  // query (language, study, term) is the page's state, not the app
  function appKey(url) {
    const m = /[?;&]_m=(\d+)/.exec(url.search);
    return url.pathname + (m ? `#${m[1]}` : '');
  }

  function harvest(root, base) {
    const found = [];
    root.querySelectorAll('a.app-ikona[href], main a[href*="_m="], #menu-popup a[href*="/auth/"]').forEach((a) => {
      let url;
      try { url = new URL(a.getAttribute('href'), base); } catch (e) { return; }
      if (url.origin !== location.origin || !url.pathname.startsWith('/auth/')) return;
      // links that do something rather than show something stay out
      if (/[?;&](zakazat|povolit|vypni|zapni|smazat|odhlasit|logout)=/.test(url.search) || /logout|odhlaseni/.test(url.pathname)) return;
      // the name without count badges ("Dokumentový server 31")
      const label = (a.querySelector('.app-ikona-text') || a).cloneNode(true);
      label.querySelectorAll('.badge, [class*="badge"], [class*="count"]').forEach((b) => b.remove());
      const name = label.textContent.replace(/\s+/g, ' ').trim();
      if (!name || name.length > 80) return;
      found.push({ name, href: url.pathname + url.search, key: appKey(url) });
    });
    return found;
  }

  function save(found) {
    if (!found.length) return load();
    const list = load();
    const byKey = new Map(list.map((item) => [item.key, item]));
    found.forEach((item) => byKey.set(item.key, item));
    const merged = Array.from(byKey.values()).slice(-MAX);
    try { localStorage.setItem(KEY, JSON.stringify(merged)); } catch (e) { /* full */ }
    return merged;
  }

  function fillFromHome() {
    if (load().length >= 15 || sessionStorage.getItem('ba-apps-home')) return;
    sessionStorage.setItem('ba-apps-home', '1');
    fetch('/auth/', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((html) => save(harvest(new DOMParser().parseFromString(html, 'text/html'), location.origin + '/auth/')))
      .catch(() => {});
  }

  let overlay = null;

  function open() {
    if (overlay) return;
    const apps = load();
    overlay = document.createElement('div');
    overlay.className = 'ba-pal';
    const box = document.createElement('div');
    box.className = 'ba-pal-box';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    const row = document.createElement('label');
    row.className = 'ba-pal-search';
    row.append(window.BetterAisDom.parseMarkup(icon('search')));
    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = t('paletteSearch');
    input.setAttribute('aria-label', t('paletteSearch'));
    input.autocomplete = 'off';
    const kbd = document.createElement('kbd');
    kbd.textContent = 'Esc';
    row.append(input, kbd);
    const list = document.createElement('ul');
    list.className = 'ba-pal-list';
    list.setAttribute('role', 'listbox');
    box.append(row, list);
    overlay.append(box);
    document.body.append(overlay);

    let rows = [];
    let active = 0;
    const render = () => {
      const words = fold(input.value.trim()).split(/\s+/).filter(Boolean);
      const hits = apps
        .filter((app) => words.every((w) => fold(app.name).includes(w)))
        .sort((a, b) => {
          const q = words[0] || '';
          return (fold(b.name).startsWith(q) - fold(a.name).startsWith(q)) || a.name.localeCompare(b.name);
        })
        .slice(0, 40);
      list.replaceChildren();
      rows = hits.map((app) => {
        const li = document.createElement('li');
        li.setAttribute('role', 'option');
        const a = document.createElement('a');
        a.href = app.href;
        a.textContent = app.name;
        const path = document.createElement('small');
        path.textContent = app.href.split('?')[0].replace(/^\/auth\//, '');
        a.append(path);
        li.append(a);
        list.append(li);
        return li;
      });
      if (!apps.length) {
        const li = document.createElement('li');
        li.className = 'ba-pal-empty';
        li.textContent = t('paletteEmpty');
        list.append(li);
      }
      active = 0;
      mark();
    };
    const mark = () => {
      rows.forEach((li, i) => li.classList.toggle('is-active', i === active));
      if (rows[active]) rows[active].scrollIntoView({ block: 'nearest' });
    };
    input.addEventListener('input', render);
    box.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        active = Math.max(0, Math.min(rows.length - 1, active + (event.key === 'ArrowDown' ? 1 : -1)));
        mark();
      } else if (event.key === 'Enter' && rows[active]) {
        event.preventDefault();
        rows[active].querySelector('a').click();
      } else if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    });
    overlay.addEventListener('mousedown', (event) => { if (event.target === overlay) close(); });
    render();
    input.focus();
  }

  function close() {
    if (overlay) overlay.remove();
    overlay = null;
  }

  function run() {
    if (!document.documentElement.matches('.dark-mode, .light-mode')) return;
    if (!location.pathname.startsWith('/auth/')) return;
    save(harvest(document, location.href));
    fillFromHome();
    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (overlay) close(); else open();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
