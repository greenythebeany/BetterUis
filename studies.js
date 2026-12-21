// Study overview pages (E-index and percentile pruchod_studiem.pl, Registrácie
// registrace.pl, Kontrola plánu
// studijni_povinnosti.pl). Runs after the site's own table script (tm) and
// mobile.js have tagged the tables. Everything is read from the page's
// markup, never from its wording, so it works in every UIS language:
//  - subject-type / teaching-mode icons -> labelled pills (aria-label text)
//  - "veľmi dobre (B)" results -> a coloured grade square + the word
//  - period labels (<b>LS 2025/2026 - FEI:</b>) -> section headings
//  - two-column statistics tables, "Label: | value" tables and one-row
//    tables (percentile) -> a grid of number tiles
//  - Kontrola plánu: one card per subject group, semester headings, status
//    pills, the summary checks as banners and the study facts as tiles
(function () {
  'use strict';

  const dom = window.BetterAisDom;
  const main = document.querySelector('.mainpage');
  if (!main) return;

  const TYPE_CLASS = {
    'predmet-povinny': 'is-req',
    'predmet-povinne-volitelny': 'is-opt',
    'predmet-volitelny': 'is-free',
  };
  const CHECK_ICON =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm4.3 7.7-5 5a1 1 0 0 1-1.4 0l-2.2-2.2a1 1 0 1 1 1.4-1.4l1.5 1.5 4.3-4.3a1 1 0 1 1 1.4 1.4z"/></svg>';

  const text = (el) => el.textContent.replace(/\s+/g, ' ').trim();

  function capitalize(value) {
    const s = value.trim();
    return s.charAt(0).toLocaleUpperCase() + s.slice(1);
  }

  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function pill(label, tone) {
    return el('span', 'ba-pill' + (tone ? ' ' + tone : ''), capitalize(label));
  }

  // ---- shared: pills, grades, period headings, statistics tiles ----------

  function iconPills() {
    main.querySelectorAll('td .uf-icon[data-sysid^="predmet-"], td .uf-icon[data-sysid^="vyuka-"]').forEach((icon) => {
      if (icon.closest('.uisLegendContent')) return;
      const label = icon.getAttribute('aria-label') || icon.getAttribute('title') || '';
      if (!label) return;
      icon.replaceWith(pill(label, TYPE_CLASS[icon.dataset.sysid]));
    });
  }

  // "veľmi dobre (B)" -> [B] Veľmi dobre; the letter picks the colour
  function grades() {
    main.querySelectorAll('td .uf-icon[data-sysid^="vysledek-"]').forEach((icon) => {
      const box = icon.closest('.flex-container') || icon.parentElement;
      const match = /^(.*?)\s*\(([^)]+)\)$/.exec(text(box));
      if (!match) return;
      const letter = match[2].trim().toUpperCase();
      const grade = el('span', 'ba-grade');
      grade.dataset.grade = /^(A|B|C|D|E|FX|F|Z)$/.test(letter) ? letter : 'other';
      if (/neuspes|neusp/.test(icon.dataset.sysid)) grade.dataset.fail = '';
      grade.append(el('b', '', letter), capitalize(match[1]));
      box.replaceWith(grade);
    });
  }

  // bold labels sitting directly in the form ("LS 2025/2026 - FEI:",
  // "Uznané predmety za celé štúdium") are section titles
  function headings() {
    main.querySelectorAll(':scope form > b, :scope > b, .perc_divy > b').forEach((b) => {
      const title = text(b).replace(/:\s*$/, '');
      if (!title) return;
      b.replaceWith(el('h2', 'ba-study-heading', title));
    });
  }

  // credits: UIS lists "credits enrolled", "credits obtained", "credits not
  // obtained" first; the "obtained" tile gets a ring with the share of the
  // enrolled ones and "/ N" (the label check is "kredit" - sk, cz and en)
  function creditRing(rows, grid) {
    const credit = rows.map((cells, i) => ({ cells, i })).filter(({ cells }) => /kredit|credit/i.test(text(cells[0])));
    if (credit.length < 2) return;
    const total = parseInt(text(credit[0].cells[1]), 10);
    const got = parseInt(text(credit[1].cells[1]), 10);
    if (!Number.isFinite(got) || !Number.isFinite(total) || total <= 0 || got > total) return;
    const share = got / total;
    const tile = grid.children[credit[1].i];
    tile.classList.add('ba-stat-ring');
    tile.querySelector('b').append(el('small', '', ` / ${total}`));
    const r = 18;
    const c = 2 * Math.PI * r;
    tile.prepend(dom.parseMarkup(
      `<svg class="ba-ring" viewBox="0 0 44 44" width="52" height="52" role="img" aria-label="${Math.round(share * 100)} %">` +
      `<circle cx="22" cy="22" r="${r}" fill="none" stroke-width="5" class="ba-ring-track"/>` +
      `<circle cx="22" cy="22" r="${r}" fill="none" stroke-width="5" stroke-linecap="round" class="ba-ring-fill" ` +
      `stroke-dasharray="${(c * share).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 22 22)"/>` +
      `<text x="22" y="26" text-anchor="middle">${Math.round(share * 100)}%</text></svg>`));
  }

  // a table whose only header is one cell spanning two columns, over
  // label | value rows
  function statTables() {
    main.querySelectorAll('table').forEach((table) => {
      const heads = Array.from(table.querySelectorAll(':scope > thead th.zahlavi'))
        .filter((th) => !th.classList.contains('UISTMNumberCell'));
      if (heads.length !== 1 || heads[0].colSpan !== 2) return;
      const rows = Array.from(table.querySelectorAll(':scope > tbody > tr'))
        .map((tr) => tr.querySelectorAll(':scope > td.odsazena'))
        .filter((cells) => cells.length === 2);
      if (!rows.length) return;
      const section = el('section', 'ba-stats');
      section.append(el('h3', '', text(heads[0])));
      const grid = el('div', 'ba-stats-grid');
      rows.forEach((cells, i) => {
        const tile = el('div', 'ba-stat' + (i < 2 ? ' is-key' : ''));
        tile.append(el('b', '', text(cells[1])), el('span', '', text(cells[0])));
        grid.append(tile);
      });
      creditRing(rows, grid);
      section.append(grid);
      const toolbox = table.previousElementSibling;
      if (toolbox && toolbox.classList.contains('jstm-toolbox')) toolbox.remove();
      table.replaceWith(section);
    });
  }

  // "Ročník: | 3" rows (no header) -> small fact tiles
  function factTables() {
    main.querySelectorAll('table:not(.portal_menu)').forEach((table) => {
      if (table.querySelector('.zahlavi') || table.closest('.uisLegendContent')) return;
      const rows = Array.from(table.rows);
      if (!rows.length || !rows.every((tr) => tr.cells.length === 2 && /:\s*$/.test(text(tr.cells[0])))) return;
      const grid = el('div', 'ba-stats-grid ba-facts');
      rows.forEach((tr) => {
        const tile = el('div', 'ba-stat');
        tile.append(el('span', '', text(tr.cells[0]).replace(/:\s*$/, '')), el('b', '', text(tr.cells[1])));
        grid.append(tile);
      });
      table.replaceWith(grid);
    });
  }

  // a header row over exactly one plain data row (percentile: Poradie,
  // Percentil, Priemer, ...) -> one tile per column
  function singleRowTables() {
    main.querySelectorAll('table').forEach((table) => {
      const head = Array.from(table.querySelectorAll(':scope > thead > tr.zahlavi'));
      const body = Array.from(table.querySelectorAll(':scope > tbody > tr'));
      if (head.length !== 1 || body.length !== 1) return;
      const labels = Array.from(head[0].querySelectorAll('th.zahlavi:not(.UISTMNumberCell)'));
      const cells = Array.from(body[0].querySelectorAll(':scope > td.odsazena'));
      if (labels.length < 2 || labels.length !== cells.length) return;
      if (body[0].querySelector('a, .uf-icon, input, .ba-pill, .ba-grade')) return;
      const grid = el('div', 'ba-stats-grid');
      cells.forEach((cell, i) => {
        const tile = el('div', 'ba-stat' + (i < 2 ? ' is-key' : ''));
        tile.append(el('b', '', text(cell)), el('span', '', text(labels[i])));
        grid.append(tile);
      });
      const toolbox = table.previousElementSibling;
      if (toolbox && toolbox.classList.contains('jstm-toolbox')) toolbox.remove();
      table.replaceWith(grid);
    });
  }

  // headings keep room for the table toolbar (tm) under them; the rest
  // sit close to what they title
  function tightenHeadings() {
    main.querySelectorAll('.ba-study-heading').forEach((h) => {
      let next = h.nextElementSibling;
      while (next && /^(P|BR|SCRIPT)$/.test(next.tagName)) next = next.nextElementSibling;
      if (!next || !next.classList.contains('jstm-toolbox')) h.classList.add('is-tight');
    });
  }

  function markCourseTables() {
    main.querySelectorAll('table').forEach((table) => {
      if (table.querySelector('.ba-pill, .ba-grade')) table.classList.add('ba-course-table');
    });
  }

  // ---- Kontrola plánu ------------------------------------------------------

  function statusPill(node) {
    const raw = text(node);
    const match = /^(.*?)\s*\(([^)]+)\)$/.exec(raw);
    const colour = (node.closest('font[color]') || node).getAttribute('color') || '';
    const style = node.getAttribute('style') || '';
    const tone = /green/i.test(colour) ? 'is-ok' : /red/i.test(colour + style) ? 'is-bad' : '';
    const p = pill((match ? match[1] : raw).toLocaleLowerCase(), tone);
    if (match) p.append(el('small', '', match[2]));
    return p;
  }

  function planSummary() {
    Array.from(main.querySelectorAll(':scope > table')).forEach((table) => {
      if (table.id || table.querySelector('.zahlavi')) return;
      const rows = Array.from(table.rows);
      // status lines: an icon cell and one bold sentence
      const checks = rows.filter((tr) => tr.querySelector('.uf-icon[data-sysid^="stav-"]') && tr.querySelector('b'));
      if (checks.length) {
        const box = el('div', 'ba-plan-checks');
        checks.forEach((tr) => {
          const ok = tr.querySelector('.uf-icon[data-sysid="stav-splneno"]');
          const line = el('div', 'ba-plan-check' + (ok ? '' : ' is-open'));
          line.append(dom.parseMarkup(CHECK_ICON), text(tr.querySelector('b')));
          box.append(line);
        });
        table.replaceWith(box);
        return;
      }
    });
  }

  function planTable() {
    const table = Array.from(main.querySelectorAll('table')).find((t) =>
      t.querySelector(':scope > tbody > tr.zahlavi') && t.querySelector('td[colspan="5"]'));
    if (!table) return;
    const out = document.createDocumentFragment();
    let header = null;
    let body = null;
    Array.from(table.querySelectorAll(':scope > tbody > tr')).forEach((tr) => {
      const cells = Array.from(tr.querySelectorAll(':scope > td.odsazena'));
      if (!cells.length || cells.every((c) => !text(c))) return;
      if (tr.classList.contains('zahlavi')) {
        header = tr;
        return;
      }
      const group = cells.find((c) => c.colSpan === 5);
      if (cells.length === 1) {
        out.append(el('h2', 'ba-study-heading', text(cells[0])));
        return;
      }
      if (group) {
        const card = el('section', 'ba-plan-group');
        const head = el('div', 'ba-plan-head');
        const status = group.querySelector('font[color] b, font[color]');
        let name = text(group);
        if (status) name = name.replace(text(status), '').replace(/\s*-\s*$/, '').trim();
        head.append(name);
        if (status) head.append(statusPill(status));
        const t = el('table', table.className);
        t.classList.add('ba-course-table');
        body = document.createElement('tbody');
        if (header) body.append(header.cloneNode(true));
        t.append(body);
        card.append(head, t);
        out.append(card);
        return;
      }
      if (!body) return;
      tr.querySelectorAll('font[color]').forEach((f) => f.replaceWith(statusPill(f)));
      tr.querySelectorAll('span.small[style*="color"]').forEach((s) => s.replaceWith(statusPill(s)));
      body.append(tr);
    });
    if (!out.childNodes.length) return;
    const toolbox = table.previousElementSibling;
    if (toolbox && toolbox.classList.contains('jstm-toolbox')) toolbox.remove();
    table.replaceWith(out);
  }

  function run() {
    if (/studijni_povinnosti\.pl/.test(location.pathname)) {
      planSummary();
      planTable();
    }
    iconPills();
    grades();
    headings();
    statTables();
    factTables();
    singleRowTables();
    markCourseTables();
    tightenHeadings();
    document.documentElement.classList.add('ba-study-page');
  }

  // tm() builds its toolbars on jQuery ready; let it finish first
  if (document.readyState === 'complete') setTimeout(run, 0);
  else window.addEventListener('load', () => setTimeout(run, 0));
})();
