// Long drop-down lists. UIS renders some choices as one native <select> with
// hundreds or thousands of options - the document server's folder tree
// ("Hľadať v podpriečinkoch od", "Strom od priečinka": ~2 000 folders,
// nesting shown with leading &nbsp;s), attachment types (~120). Scrolling
// those is hopeless, so the select gets a field that opens a panel with
// a search box:
//   - empty search: the tree, top levels open, any folder can be expanded
//   - typing: every match, with its parent path, diacritics ignored
// The <select> stays in the form (hidden), keeps its name and gets the
// chosen value plus a change event, so the form posts exactly as before.
(function () {
  'use strict';

  const MIN_OPTIONS = 80;
  const MAX_RESULTS = 200;
  const NBSP_PER_LEVEL = 4;

  const i18n = window.BetterAisI18n;
  const t = i18n ? i18n.translator(i18n.resolve('auto')) : (key) => key;
  const icon = (name) => (window.BetterAisIcons && window.BetterAisIcons[name]) || '';

  const fold = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  // options -> [{ value, name, depth, parent, path, key, kids }]
  function readOptions(select) {
    const items = [];
    const stack = [];
    const roots = Array.from(select.options)
      .filter((o) => o.value && o.value !== '0' && !/^[\u00a0 ]/.test(o.textContent)).length;
    Array.from(select.options).forEach((option) => {
      const raw = option.textContent;
      const lead = /^[\u00a0 ]*/.exec(raw)[0].length;
      const depth = Math.round(lead / NBSP_PER_LEVEL);
      const name = raw.replace(/[\u00a0\s]+/g, ' ').trim();
      stack.length = depth;
      const parent = depth ? stack[depth - 1] || null : null;
      const item = { option, value: option.value, name, depth, parent, kids: 0 };
      // a single root ("Dokumentový server") is left out of the paths - it
      // would start every one of them
      const named = parent && !(parent.depth === 0 && roots === 1) ? parent.name : '';
      item.path = parent ? [parent.path, named].filter(Boolean).join(' › ') : '';
      item.key = fold(`${item.path} ${name}`);
      item.nameKey = fold(name);
      if (parent) parent.kids += 1;
      stack[depth] = item;
      items.push(item);
    });
    return items;
  }

  function build(select) {
    if (select.dataset.baPick) return;
    select.dataset.baPick = '1';
    const items = readOptions(select);
    const nested = items.some((item) => item.depth > 0);
    const open = new Set(items.filter((item) => item.depth < 1).map((item) => item.value));

    const box = document.createElement('div');
    box.className = 'ba-pick';
    const field = document.createElement('button');
    field.type = 'button';
    field.className = 'ba-pick-field';
    field.setAttribute('aria-haspopup', 'listbox');
    field.setAttribute('aria-expanded', 'false');
    const label = document.createElement('span');
    label.className = 'ba-pick-label';
    field.append(label, window.BetterAisDom.parseMarkup(icon('chevron-down')));

    const panel = document.createElement('div');
    panel.className = 'ba-pick-panel';
    panel.hidden = true;
    const searchRow = document.createElement('label');
    searchRow.className = 'ba-pick-search';
    searchRow.append(window.BetterAisDom.parseMarkup(icon('search')));
    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = t('pickSearch');
    input.autocomplete = 'off';
    input.setAttribute('aria-label', t('pickSearch'));
    searchRow.append(input);
    const list = document.createElement('ul');
    list.className = 'ba-pick-list';
    list.setAttribute('role', 'listbox');
    const note = document.createElement('div');
    note.className = 'ba-pick-note';
    panel.append(searchRow, list, note);
    box.append(field, panel);

    select.classList.add('ba-pick-native');
    select.tabIndex = -1;
    select.setAttribute('aria-hidden', 'true');
    select.after(box);

    let rows = [];
    let active = -1;

    function current() {
      return items.find((item) => item.value === select.value) || items[0];
    }

    function showLabel() {
      const item = current();
      label.replaceChildren();
      if (item && item.path) {
        const path = document.createElement('small');
        path.textContent = item.path;
        label.append(path);
      }
      label.append(item ? item.name : '');
      field.title = item ? [item.path, item.name].filter(Boolean).join(' › ') : '';
    }

    function visibleTree() {
      return items.filter((item) => {
        for (let p = item.parent; p; p = p.parent) if (!open.has(p.value)) return false;
        return true;
      });
    }

    function matches(query) {
      const words = fold(query).split(/\s+/).filter(Boolean);
      const hits = items.filter((item) => words.every((w) => item.key.includes(w)));
      // names that match come before folders that only match by their path
      return hits.filter((item) => words.some((w) => item.nameKey.includes(w)))
        .concat(hits.filter((item) => !words.some((w) => item.nameKey.includes(w))));
    }

    function render() {
      const query = input.value.trim();
      const all = query ? matches(query) : (nested ? visibleTree() : items);
      const shown = all.slice(0, MAX_RESULTS);
      const chosen = select.value;
      list.replaceChildren();
      rows = shown.map((item) => {
        const li = document.createElement('li');
        li.className = 'ba-pick-row';
        li.setAttribute('role', 'option');
        li.dataset.value = item.value;
        if (item.value === chosen) li.setAttribute('aria-selected', 'true');
        if (!query && nested) {
          li.style.setProperty('--depth', item.depth);
          const toggle = document.createElement('span');
          toggle.className = 'ba-pick-toggle';
          if (item.kids) {
            toggle.dataset.toggle = item.value;
            toggle.classList.toggle('is-open', open.has(item.value));
            toggle.append(window.BetterAisDom.parseMarkup(icon('chevron-down')));
          }
          li.append(toggle);
        }
        const text = document.createElement('span');
        text.className = 'ba-pick-text';
        text.append(item.name);
        if (query && item.path) {
          const path = document.createElement('small');
          path.textContent = item.path;
          text.append(path);
        }
        li.append(text);
        list.append(li);
        return li;
      });
      note.textContent = !all.length ? t('pickNone')
        : all.length > shown.length ? t('pickMore', { n: shown.length, total: all.length }) : '';
      note.hidden = !note.textContent;
      active = rows.findIndex((row) => row.dataset.value === chosen);
      mark();
    }

    function mark() {
      rows.forEach((row, i) => row.classList.toggle('is-active', i === active));
      if (rows[active]) rows[active].scrollIntoView({ block: 'nearest' });
    }

    function choose(value) {
      if (select.value !== value) {
        select.value = value;
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
      }
      showLabel();
      close();
      field.focus();
    }

    function openPanel() {
      // the chosen folder's ancestors open, so it shows in the tree
      for (let p = current() && current().parent; p; p = p.parent) open.add(p.value);
      panel.hidden = false;
      box.classList.add('is-open');
      field.setAttribute('aria-expanded', 'true');
      input.value = '';
      render();
      input.focus();
    }

    function close() {
      panel.hidden = true;
      box.classList.remove('is-open');
      field.setAttribute('aria-expanded', 'false');
    }

    field.addEventListener('click', () => (panel.hidden ? openPanel() : close()));
    input.addEventListener('input', render);
    list.addEventListener('mousedown', (event) => event.preventDefault());
    list.addEventListener('click', (event) => {
      const toggle = event.target.closest('[data-toggle]');
      if (toggle) {
        const value = toggle.dataset.toggle;
        if (open.has(value)) open.delete(value); else open.add(value);
        render();
        input.focus();
        return;
      }
      const row = event.target.closest('.ba-pick-row');
      if (row) choose(row.dataset.value);
    });
    panel.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const step = event.key === 'ArrowDown' ? 1 : -1;
        active = Math.max(0, Math.min(rows.length - 1, active + step));
        mark();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        if (rows[active]) choose(rows[active].dataset.value);
      } else if (event.key === 'Escape') {
        event.preventDefault();
        close();
        field.focus();
      }
    });
    document.addEventListener('mousedown', (event) => {
      if (!panel.hidden && !box.contains(event.target)) close();
    });
    // the site (or the browser restoring a form) may set the value itself
    select.addEventListener('change', showLabel);
    window.addEventListener('pageshow', showLabel);

    showLabel();
  }

  function run() {
    document.querySelectorAll('main select:not([multiple]):not([size])').forEach((select) => {
      if (select.options.length >= MIN_OPTIONS) build(select);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
