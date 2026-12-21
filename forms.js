// Form helpers that keep the site's own fields and only change how you get
// to them.
//  - long tick lists (Ľudia: pracoviská, Záverečné práce: obdobia, Katalóg):
//    a header that says how many are ticked, "all / none" and a search box;
//    on a phone the list stays folded until you open it. Ticking goes
//    through a click on the box, so the page's own scripts see it
//  - study / period picker (Portál študenta): choosing from the list is
//    enough, no "Vybrať" button; the portal's first page, which only has a
//    grey bullet in a table for it, gets the same picker
(function () {
  'use strict';

  const i18n = window.BetterAisI18n;
  const t = i18n ? i18n.translator(i18n.resolve('auto')) : (key) => key;
  const parse = (markup) => window.BetterAisDom.parseMarkup(markup);
  const fold = (text) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const clean = (node) => (node ? node.textContent.replace(/\s+/g, ' ').trim() : '');
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const button = (cls, text) => {
    const node = el('button', cls, text);
    node.type = 'button';
    return node;
  };

  // ---- tick lists ----------------------------------------------------------
  const MIN = 8;

  function tickList(boxes) {
    let holder = boxes[0].parentElement;
    while (holder && !holder.contains(boxes[boxes.length - 1])) holder = holder.parentElement;
    if (!holder || holder.closest('.ba-ticks')) return;
    const items = boxes.map((box) => {
      let node = box;
      while (node.parentElement !== holder) node = node.parentElement;
      return node;
    });
    // one line per box - not a data table with a tick in every row
    if (new Set(items).size !== boxes.length) return;
    if (items.some((node) => node.querySelectorAll('td').length > 1 || node === node.querySelector('input'))) return;
    if (items.some((node) => !clean(node))) return;

    const inTable = holder.tagName === 'TBODY';
    const bar = el('div', 'ba-ticks-bar');
    const state = button('ba-ticks-state');
    const label = el('span');
    state.append(label, parse(window.BetterAisIcons['chevron-down']));
    const all = button('ba-ticks-act', t('ticksAll'));
    const none = button('ba-ticks-act', t('ticksNone'));
    bar.append(state, all, none);
    let search = null;
    if (boxes.length >= 10) {
      search = document.createElement('input');
      search.type = 'search';
      search.className = 'ba-ticks-search';
      search.placeholder = t('pickSearch');
      search.setAttribute('aria-label', t('pickSearch'));
      bar.append(search);
    }
    if (inTable) {
      const row = el('tr', 'ba-ticks-row');
      const cell = el('td');
      cell.colSpan = 9;
      cell.append(bar);
      row.append(cell);
      items[0].before(row);
    } else {
      items[0].before(bar);
    }
    holder.classList.add('ba-ticks');
    items.forEach((node) => {
      node.classList.add('ba-tick');
      const br = node.nextElementSibling;
      if (br && br.tagName === 'BR') br.classList.add('ba-tick-br');
    });

    const texts = items.map((node) => fold(clean(node)));
    const count = () => {
      const on = boxes.filter((box) => box.checked).length;
      label.textContent = on === boxes.length ? t('ticksEvery', { n: on }) : t('ticksSome', { n: on, all: boxes.length });
    };
    const open = (yes) => {
      holder.classList.toggle('is-shut', !yes);
      state.setAttribute('aria-expanded', String(yes));
    };
    const shown = () => boxes.filter((box, i) => !items[i].classList.contains('ba-tick-off') && !box.disabled);
    const set = (value) => {
      shown().forEach((box) => { if (box.checked !== value) box.click(); });
      count();
    };
    state.addEventListener('click', () => open(holder.classList.contains('is-shut')));
    all.addEventListener('click', () => set(true));
    none.addEventListener('click', () => set(false));
    holder.addEventListener('change', count);
    if (search) {
      search.addEventListener('input', () => {
        const words = fold(search.value).split(/\s+/).filter(Boolean);
        items.forEach((node, i) => node.classList.toggle('ba-tick-off', !words.every((w) => texts[i].includes(w))));
        if (words.length) open(true);
      });
      // Enter in the search box must not send the whole form
      search.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
    }
    count();
    open(!window.matchMedia('(max-width: 760px)').matches);
  }

  // "Pracovisko", "Jazyk": the title row of a column of ticks was taken for
  // an empty spacer row
  function tickTitles() {
    document.querySelectorAll('main table.form-edit > tbody > tr:first-child').forEach((row) => {
      const next = row.nextElementSibling;
      if (row.cells.length === 1 && clean(row) && next && next.querySelector('input[type="checkbox"], input[type="radio"]')) {
        row.classList.add('ba-tick-title');
      }
    });
  }

  function tickLists() {
    document.querySelectorAll('main form').forEach((form) => {
      const groups = new Map();
      form.querySelectorAll('input[type="checkbox"][name]').forEach((box) => {
        if (!groups.has(box.name)) groups.set(box.name, []);
        groups.get(box.name).push(box);
      });
      groups.forEach((boxes) => {
        if (boxes.length >= MIN && boxes.every((box) => box.offsetParent)) tickList(boxes);
      });
    });
  }

  // ---- study / period picker -------------------------------------------------
  function autoPick() {
    const title = document.getElementById('titulek');
    const selects = title ? title.querySelectorAll('select') : [];
    if (!selects.length) return;
    const submit = Array.from(title.querySelectorAll('input[type="submit"], button[type="submit"]')).pop();
    if (!submit) return;
    submit.classList.add('ba-pick-go');
    // arrow keys fire "change" on every step: with the keyboard it waits
    // for Enter or for leaving the field
    selects.forEach((select) => {
      const start = select.value;
      let keys = false;
      const go = () => { if (select.value !== start) submit.click(); };
      select.addEventListener('keydown', (e) => {
        keys = true;
        if (e.key === 'Enter') { e.preventDefault(); go(); }
      });
      select.addEventListener('pointerdown', () => { keys = false; });
      select.addEventListener('change', () => { if (!keys) go(); });
      select.addEventListener('blur', go);
    });
  }

  // Portál študenta, first page: the studies are rows with a bullet link
  function portalPick() {
    if (!/\/student\/moje_studium\.pl$/.test(location.pathname)) return;
    const line = document.querySelector('#titulek > div');
    if (!line || line.querySelector('select')) return;
    const table = Array.from(document.querySelectorAll('main table[id^="tmtab_"]'))
      .find((node) => node.querySelector('a[href*="moje_studium.pl?"][href*="studium="] [data-sysid="stav-neaktivni"]'));
    if (!table) return;
    const now = clean(line.querySelector('b'));
    const select = el('select', 'ba-study-pick');
    select.setAttribute('aria-label', t('studyPick'));
    Array.from(table.tBodies[0].rows).forEach((row) => {
      const link = row.querySelector('a[href*="moje_studium.pl?"][href*="studium="]');
      const cells = Array.from(row.cells).filter((td) => !td.querySelector('.uf-icon') && clean(td));
      // "robotika a kybernetika<br>denná prezenčná<br>5": the first line only
      const line1 = (td) => {
        const text = document.createTreeWalker(td, NodeFilter.SHOW_TEXT);
        while (text.nextNode()) { if (clean(text.currentNode)) return clean(text.currentNode); }
        return '';
      };
      const name = cells.slice(0, 3).map(line1).filter(Boolean).join(' · ');
      const active = row.querySelector('[data-sysid="stav-aktivni"]');
      if (!link && !active) return;
      const option = new Option(active && now ? now : name, active ? '' : link.href, Boolean(active), Boolean(active));
      select.append(option);
    });
    if (select.options.length < 2) return;
    select.addEventListener('change', () => { if (select.value) location.href = select.value; });
    const first = line.querySelector('b');
    if (first) first.replaceWith(select);
  }

  function run() {
    if (!document.documentElement.matches('.dark-mode, .light-mode')) return;
    tickTitles();
    tickLists();
    autoPick();
    portalPick();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
