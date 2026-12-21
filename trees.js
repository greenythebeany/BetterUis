// Folder trees (Dokumentový server, Výveska, Pracoviská): the site draws a
// Windows-98 tree out of 1px lines and +/- images. Here it becomes a panel
// with a filter box, folder icons, counts as pills and - on top - shortcuts
// to the folders with something new. The site's own nodes stay in place, so
// opening and closing (and remembering it) works exactly as before; the
// filter only hides rows and never touches the remembered state.
// Also the storage quota table under the tree: one bar with three numbers;
// and in the document lists, new documents say "New" (not only a red dot on
// an envelope) and "mark as read" sits above the list, not below it.
(function () {
  'use strict';

  const i18n = window.BetterAisI18n;
  const t = i18n ? i18n.translator(i18n.resolve('auto')) : (key) => key;
  const parse = (markup) => window.BetterAisDom.parseMarkup(markup);
  const fold = (text) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };

  // "(14)" or "(4/5)" (4 new out of 5) behind the folder name -> pills
  const COUNT = /^\s*\(\s*(?:(\d+)\s*\/\s*)?(\d+)\s*\)\s*$/;

  function counts(label) {
    const link = label.querySelector(':scope > a');
    if (!link) return 0;
    const loose = [];
    for (let n = link.nextSibling; n; n = n.nextSibling) {
      if (n.nodeType === 3 || n.nodeName === 'B') loose.push(n);
      else break;
    }
    const m = COUNT.exec(loose.map((n) => n.textContent).join(''));
    if (!m) return 0;
    loose.forEach((n) => n.remove());
    const fresh = Number(m[1] || 0);
    const pills = [];
    if (fresh) pills.push(el('span', 'ba-tree-new', t('treeNew', { n: fresh })));
    if (Number(m[2])) pills.push(el('span', 'ba-tree-n', m[2]));
    link.after(...pills);
    return fresh;
  }

  function filter(tree, box, none) {
    let rows = null;
    const read = () => Array.from(tree.querySelectorAll('li')).map((li) => {
      const label = li.querySelector(':scope > .node-container .node-label');
      return { li, label, text: label ? fold(label.textContent) : '' };
    });
    const apply = () => {
      const words = fold(box.value).split(/\s+/).filter(Boolean);
      rows = rows || read();
      rows.forEach((row) => row.li.classList.remove('ba-on', 'ba-hit'));
      tree.classList.toggle('is-filter', words.length > 0);
      let hits = 0;
      if (words.length) {
        rows.forEach((row) => {
          if (!row.text || !words.every((w) => row.text.includes(w))) return;
          hits += 1;
          row.li.classList.add('ba-hit');
          for (let li = row.li; li && !li.classList.contains('ba-on'); li = li.parentElement.closest('li')) li.classList.add('ba-on');
        });
      }
      none.hidden = !words.length || hits > 0;
    };
    let timer = 0;
    box.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(apply, 120); });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && box.value) { e.preventDefault(); box.value = ''; apply(); }
    });
  }

  function build(tree) {
    if (tree.closest('.ba-tree, .ba-mail-side') || !tree.querySelector('.node-container.active')) return;
    const folders = /\/(dok_server|vyveska)\//.test(location.pathname);
    const panel = el('div', 'ba-tree' + (folders ? ' is-folders' : ''));
    tree.before(panel);

    const bar = el('div', 'ba-tree-bar');
    const field = el('label', 'ba-tree-search');
    const box = document.createElement('input');
    box.type = 'search';
    box.placeholder = t('treeSearch');
    box.setAttribute('aria-label', t('treeSearch'));
    field.append(parse(window.BetterAisIcons.search), box);
    bar.append(field);
    // the site's "open all / close all" buttons, with their own handlers
    ['_open_all', '_close_all'].forEach((end) => {
      const button = document.getElementById(tree.id + end);
      if (button) bar.append(button);
    });

    const fresh = [];
    tree.querySelectorAll('.node-label').forEach((label) => {
      const n = counts(label);
      if (n) fresh.push({ n, link: label.querySelector('a') });
    });
    const none = el('p', 'ba-tree-none', t('pickNone'));
    none.hidden = true;
    panel.append(bar);
    if (fresh.length) {
      const strip = el('div', 'ba-tree-fresh');
      strip.append(el('span', 'ba-tree-fresh-title', t('treeFresh')));
      fresh.slice(0, 8).forEach(({ n, link }) => {
        const chip = el('a', 'ba-tree-chip');
        chip.href = link.href;
        chip.title = link.textContent.trim();
        chip.append(el('span', '', chip.title), el('span', 'ba-tree-new', String(n)));
        strip.append(chip);
      });
      panel.append(strip);
    }
    panel.append(tree, none);
    filter(tree, box, none);
  }

  // Kvóta / Využitých / Voľných + a bordered cell with a coloured div in it
  function quota() {
    document.querySelectorAll('main td[style*="solid 1px"][style*="width"] > div[style*="background"]').forEach((fill) => {
      const bar = fill.closest('table');
      const table = bar.parentElement.closest('table');
      if (!table || table.closest('.ba-mail-side') || table.querySelectorAll('table').length > 1) return;
      const rows = Array.from(table.rows).filter((tr) => !tr.contains(bar) && tr.cells.length > 1);
      if (rows.length < 3) return;
      const total = parseFloat(fill.parentElement.style.width);
      const used = Math.min(100, Math.max(0, 100 * parseFloat(fill.style.width) / total)) || 0;
      const card = el('section', 'ba-quota' + (used >= 90 ? ' is-full' : ''));
      const stats = el('dl', 'ba-quota-stats');
      rows.forEach((tr) => {
        const stat = el('div');
        stat.append(el('dt', '', tr.cells[0].textContent.trim().replace(/:$/, '')),
          el('dd', '', Array.from(tr.cells).slice(1).map((td) => td.textContent.trim()).join(' ').trim()));
        stats.append(stat);
      });
      const track = el('div', 'ba-quota-bar');
      const level = el('span');
      level.style.width = used + '%';
      track.append(level);
      card.append(stats, track);
      table.before(card);
      table.hidden = true;
      table.classList.add('ba-quota-src');
    });
  }

  // ---- documents: new / read -------------------------------------------------
  function documents() {
    if (!/\/dok_server\//.test(location.pathname)) return;
    document.querySelectorAll('main td > [data-sysid="stav-neprecteno"], main td > [data-sysid="stav-precteno"]').forEach((icon) => {
      const row = icon.closest('tr');
      if (!row || !row.closest('table[id^="tmtab_"]')) return;
      icon.classList.add('ba-doc-state');
      if (icon.dataset.sysid !== 'stav-neprecteno') return;
      row.classList.add('ba-doc-new');
      icon.after(el('span', 'ba-tree-new', t('treeFresh')));
    });

    // Nové dokumenty: tick all + the two buttons in one bar over the table
    const some = document.querySelector('main input[name="oznacit_jako_prectene"]');
    const every = document.querySelector('main input[name="oznacit_vse_jako_prectene"]');
    const boxes = Array.from(document.querySelectorAll('main input[type="checkbox"][name="oznacene"]'));
    const table = boxes.length ? boxes[0].closest('table') : null;
    if (!some || !every || !table || some.form !== boxes[0].form) return;
    const bar = el('div', 'ba-doc-bar');
    const label = el('label', 'ba-doc-all');
    const all = document.createElement('input');
    all.type = 'checkbox';
    label.append(all, el('span', '', t('docsAll')));
    bar.append(label, some, every);
    table.before(bar);
    const sync = () => {
      const on = boxes.filter((box) => box.checked).length;
      all.checked = on === boxes.length;
      all.indeterminate = on > 0 && on < boxes.length;
      some.disabled = !on;
    };
    all.addEventListener('change', () => {
      const value = all.checked;
      boxes.forEach((box) => { if (box.checked !== value) box.click(); });
      sync();
    });
    table.addEventListener('change', sync);
    sync();
  }

  function run() {
    if (!document.documentElement.matches('.dark-mode, .light-mode')) return;
    document.querySelectorAll('main .tree').forEach(build);
    quota();
    documents();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
