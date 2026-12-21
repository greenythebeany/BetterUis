// Phone layout (max-width 760px, touch tablets up to 1180px, in style.css). The UIS header (logo, name
// day, date, icon row, user name) and the breadcrumb bar took ~230px before
// any content; here they become:
//   - a slim sticky bar: back, the page's own name, search, menu
//   - a drawer behind the menu button with everything the header held
//     (profile, mail, documents, storage, settings, language, sign-out) plus
//     the full breadcrumb path
//   - a bottom bar with the five places used most (home, timetable, student
//     portal, the teacher's record sheet - attendance and points - and
//     documents); mail is the drawer's first row
// Every page's explanatory UIS paragraphs (div.small) fold into one "Help"
// line, and the Portál študenta study / period picker into one summary line.
// All of it is built always and only shown by the phone media block in
// style.css; the help folds stay open on a wider window.
(function () {
  'use strict';

  const PHONE = window.matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse) and (max-width: 1180px)');

  const TEXT = {
    sk: { home: 'Domov', timetable: 'Rozvrh', portal: 'Portál', records: 'Záznamník', docs: 'Dokumenty', back: 'Späť', search: 'Hľadať', menu: 'Menu', close: 'Zavrieť', help: 'Nápoveda', where: 'Kde som', language: 'Jazyk', study: 'Štúdium', settings: 'BetterUis', view: 'Zobraziť', signin: 'Prihlásenie', now: 'Prebieha', today: 'Dnes', logical: 'Patrí logicky', other: 'Iné obdobie', inDays: 'o {n} d.', tomorrow: 'zajtra' },
    cz: { home: 'Domů', timetable: 'Rozvrh', portal: 'Portál', records: 'Záznamník', docs: 'Dokumenty', back: 'Zpět', search: 'Hledat', menu: 'Menu', close: 'Zavřít', help: 'Nápověda', where: 'Kde jsem', language: 'Jazyk', study: 'Studium', settings: 'BetterUis', view: 'Zobrazit', signin: 'Přihlášení', now: 'Probíhá', today: 'Dnes', logical: 'Patří logicky', other: 'Jiné období', inDays: 'za {n} d.', tomorrow: 'zítra' },
    en: { home: 'Home', timetable: 'Timetable', portal: 'Portal', records: 'Records', docs: 'Documents', back: 'Back', search: 'Search', menu: 'Menu', close: 'Close', help: 'Help', where: 'You are here', language: 'Language', study: 'Study', settings: 'BetterUis', view: 'View', signin: 'Sign in', now: 'Ongoing', today: 'Today', logical: 'Logically here', other: 'Other term', inDays: 'in {n} d', tomorrow: 'tomorrow' },
  };

  const SVG = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6l6 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    portal: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 13.431v2.569c0 2.398 -3.205 4 -7 4s-7 -1.602 -7 -4v-2.569l5.886 2.354a3 3 0 0 0 2.011 .078l.217 -.078zm2 -2.955l-8.629 3.452a1 1 0 0 1 -.742 0l-10 -4c-.839 -.335 -.839 -1.521 0 -1.856l10 -4a1 1 0 0 1 .245 -.064l.126 -.008l.126 .008a1 1 0 0 1 .245 .064l10.032 4.013l.108 .055l.099 .068l.088 .076l.075 .082l.035 .044l.073 .115l.052 .115l.034 .102l.025 .135l.006 .058l.002 6.065a1 1 0 0 1 -2 0z"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
    chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6l6 -6"/></svg>',
  };

  // Apple tab bar: inactive tabs in outline, the active one filled (Tabler)
  const TAB_OUTLINE = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l-2 0l9 -9l9 9l-2 0"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7"/><path d="M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12"/><path d="M16 3v4"/><path d="M8 3v4"/><path d="M4 11h16"/></svg>',
    portal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 9l-10 -4l-10 4l10 4l10 -4v6"/><path d="M6 10.6v5.4a6 3 0 0 0 12 0v-5.4"/></svg>',
    notes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2l0 -14"/><path d="M9 7l6 0"/><path d="M9 11l6 0"/><path d="M9 15l4 0"/></svg>',
    'file-description': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2"/><path d="M9 17h6"/><path d="M9 13h6"/></svg>',
  };

  // usermenu ids -> icons.js glyph (window.BetterAisIcons)
  const MENU_ICONS = {
    'usermenu-email': 'mail',
    'usermenu-ds': 'file-description',
    'usermenu-storage': 'folder',
    'usermenu-nastaveni': 'settings',
    'usermenu-logout': 'logout',
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function markup(node, html) {
    node.append(window.BetterAisDom.parseMarkup(html));
    return node;
  }

  function icon(name) {
    return (window.BetterAisIcons || {})[name] || '';
  }

  function clean(node) {
    return node ? node.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  function pageLang() {
    const m = location.search.match(/[?;&]lang=([a-z]+)/);
    const lang = (m ? m[1] : document.documentElement.lang || 'sk').slice(0, 2).toLowerCase();
    return TEXT[lang] ? lang : lang === 'cs' ? 'cz' : 'sk';
  }

  // ---- help paragraphs -------------------------------------------------------
  // UIS explains every application in div.small paragraphs, several per page,
  // each 3-15 lines on a phone. A run of them (only <br> / empty <p> in
  // between) becomes one <details>, closed on a phone.
  function isHelp(node) {
    return node.nodeType === 1 && node.matches('div.small') &&
      !node.querySelector('input, select, textarea, button, table, img') &&
      clean(node).length > 40;
  }

  function isGap(node) {
    if (node.nodeType === 3) return !node.textContent.trim();
    return node.nodeType === 1 && (node.tagName === 'BR' || (node.tagName === 'P' && !clean(node) && !node.children.length));
  }

  function foldHelp(t) {
    const main = document.querySelector('.mainpage');
    if (!main) return;
    main.querySelectorAll('div.small').forEach((first) => {
      if (!first.isConnected || first.closest('.ba-help') || !isHelp(first)) return;
      const prev = first.previousSibling;
      if (prev && prev.nodeType === 1 && prev.classList.contains('ba-help')) return;
      const run = [first];
      let next = first.nextSibling;
      let gaps = [];
      while (next) {
        if (isGap(next)) gaps.push(next);
        else if (isHelp(next)) { run.push(...gaps, next); gaps = []; }
        else break;
        next = next.nextSibling;
      }
      const fold = el('details', 'ba-help');
      const summary = markup(el('summary', 'ba-help-summary'), SVG.help);
      summary.append(el('span', 'ba-help-label', t.help), markup(el('span', 'ba-help-chevron'), SVG.chevron));
      const body = el('div', 'ba-help-body');
      first.before(fold);
      // where the text stood (desktop keeps it there; phone moves the fold
      // under the element it explains, placeHelp)
      fold.before(document.createComment('ba-help'));
      run.forEach((node) => body.append(node));
      gaps.forEach((node) => node.remove());
      fold.append(summary, body);
    });
  }

  // ---- study / period picker (Portál študenta) --------------------------------
  // "Štúdium [select] obdobie [select] [Vybrať]" in #titulek, ~200px on every
  // portal page: one line naming the current choice, opening the picker.
  function foldStudyPicker(t) {
    const title = document.getElementById('titulek');
    const selects = title ? title.querySelectorAll('select') : [];
    if (!selects.length || title.querySelector('.ba-study')) return;
    const holder = selects[0].parentElement;
    const form = title.closest('form');
    const submit = form && Array.from(form.querySelectorAll('input[type="submit"], button[type="submit"]'))
      .find((b) => !b.closest('table') || b.closest('#titulek'));
    const chosen = Array.from(selects).map((s) => clean(s.options[s.selectedIndex])).filter(Boolean);
    const fold = el('details', 'ba-study');
    const summary = el('summary', 'ba-study-summary');
    summary.append(el('span', 'ba-study-label', t.study), el('span', 'ba-study-value', chosen.join(' · ')),
      markup(el('span', 'ba-study-chevron'), SVG.chevron));
    const body = el('div', 'ba-study-body');
    holder.before(fold);
    body.append(holder);
    if (submit) body.append(submit);
    fold.append(summary, body);
  }

  // ---- term schedule (Harmonogram akademického roka) -------------------------
  // table.strom draws an axis: term start/end and today on its left, events
  // (dates + name) on its right, in four fixed-width columns that a phone
  // cuts off. Read into a list: date markers on a rail, each event a card
  // (name, from - to, "ongoing" when today falls inside). Italic events
  // (above the black line) belong to the term logically, grey ones to
  // another term - the site's own legend text says so. style.css shows the
  // list on a phone and the table on a wider window.
  const DAY = /(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})(?:\s+(\d{1,2}:\d{2}))?/g;

  function scheduleDates(text) {
    return Array.from(text.matchAll(DAY)).map((m) => ({
      day: `${m[1]}. ${m[2]}. ${m[3]}`,
      time: m[4] || '',
      at: new Date(+m[3], +m[2] - 1, +m[1], ...(m[4] ? m[4].split(':').map(Number) : [0, 0])),
    }));
  }

  function buildSchedule(t) {
    if (!/^\/auth\/student\/harmonogram\.pl/.test(location.pathname)) return;
    const table = document.querySelector('.mainpage table.strom');
    if (!table || table.classList.contains('ba-sched-src')) return;
    const list = el('div', 'ba-sched');
    const now = new Date();
    table.querySelectorAll(':scope > tbody > tr').forEach((tr) => {
      const cells = tr.cells;
      if (tr.querySelector(':scope > td[bgcolor]')) {
        list.append(el('div', 'ba-sched-sep'));
        return;
      }
      if (cells.length < 4) return;
      const mark = cells[0].querySelector('.flex-container');
      if (mark) {
        const today = Boolean(mark.querySelector('font[color]'));
        const row = el('div', 'ba-sched-mark' + (today ? ' is-today' : ''));
        const chip = el('span', 'ba-sched-chip');
        if (today) chip.append(el('b', '', t.today + ' · '));
        chip.append(clean(mark));
        row.append(chip);
        list.append(row);
      }
      const when = cells[2].querySelector('.flex-container');
      const name = clean(cells[3]);
      if (!when || !name) return;
      const dates = scheduleDates(clean(when));
      if (!dates.length) return;
      const style = (cells[2].getAttribute('style') || '').toLowerCase();
      const logical = /italic/.test(style);
      const other = /color:\s*#727272/.test(style);
      const end = dates[dates.length - 1];
      const endAt = end.time ? end.at : new Date(end.at.getTime() + 864e5 - 1);
      const live = dates.length > 1 && dates[0].at <= now && now <= endAt;
      const past = endAt < now;
      const card = el('div', 'ba-sched-ev' + (logical ? ' is-logical' : '') + (other ? ' is-other' : '') + (live ? ' is-live' : '') + (past ? ' is-past' : ''));
      const top = el('div', 'ba-sched-top');
      top.append(el('span', 'ba-sched-name', name));
      if (live) top.append(el('span', 'ba-sched-tag is-live', t.now));
      else if (other) top.append(el('span', 'ba-sched-tag', t.other));
      else if (logical) top.append(el('span', 'ba-sched-tag', t.logical));
      else if (dates[0].at > now) {
        // how soon it starts, for the next six weeks
        const days = Math.round((new Date(dates[0].at).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 864e5);
        if (days <= 42) top.append(el('span', 'ba-sched-tag is-soon', days === 1 ? t.tomorrow : t.inDays.replace('{n}', days)));
      }
      const range = el('div', 'ba-sched-date');
      dates.forEach((d, i) => {
        if (i) range.append(el('span', 'ba-sched-dash', '–'));
        const part = el('span', 'ba-sched-day', d.day);
        range.append(part);
        if (d.time) range.append(el('span', 'ba-sched-time', d.time));
      });
      card.append(top, range);
      list.append(card);
    });
    if (!list.querySelector('.ba-sched-ev')) return;
    table.classList.add('ba-sched-src');
    table.before(list);
  }

  // ---- compact cards ---------------------------------------------------------
  // List tables where the stacked label/value card is mostly air: Moje štúdium
  // (studies) and the document server's new-document list. style.css lays a
  // row out as title (select box in its corner), one meta line, and the
  // row's actions as small buttons. Cells are tagged by what they hold, not
  // by header text, so it works in every UIS language.
  const COMPACT = [
    { path: /^\/auth\/student\/moje_studium\.pl/, first: true, labels: true },
    { path: /^\/auth\/dok_server\/(nove_dok|slozka)\.pl/, noPick: true },
  ];

  function compactCards(t) {
    const page = COMPACT.find((c) => c.path.test(location.pathname));
    if (!page) return;
    const tables = Array.from(document.querySelectorAll('.mainpage table.betterais-cards'));
    (page.first ? tables.slice(0, 1) : tables).forEach((table) => {
      if (table.classList.contains('ba-compact')) return;
      table.classList.add('ba-compact');
      if (page.labels) table.classList.add('ba-compact-labels');
      if (page.noPick) table.classList.add('ba-compact-nopick');
      table.querySelectorAll(':scope > tbody > tr').forEach((tr) => {
        const cells = Array.from(tr.cells).filter((td) => !td.classList.contains('UISTMNumberCell'));
        cells.forEach((td, i) => {
          if (td.classList.contains('betterais-cell-title') || td.classList.contains('betterais-cell-blank')) return;
          const iconLink = td.querySelector('a :is(img, svg, .uf-icon)') && clean(td).length <= 6;
          if (td.querySelector('input[type="checkbox"], input[type="radio"]') || (page.first && i === 0)) td.classList.add('ba-c-pick');
          else if (td.querySelector('input[type="button"][onclick*="stahni_android"]')) td.classList.add('ba-c-action', 'ba-c-file', 'ba-c-android');
          else if (iconLink) {
            td.classList.add('ba-c-action');
            // the file's own icon is the download: shown bare and large;
            // the bare magnifier says nothing, so it gets a word
            if (td.querySelector('.uf-icon[data-sysid^="mime-"]')) td.classList.add('ba-c-file');
            else if (td.querySelector('.uf-icon[data-sysid="prohlizeni-info"]') && !td.querySelector('.ba-c-word')) {
              td.classList.add('ba-c-view');
              td.querySelector('a').append(el('span', 'ba-c-word', t.view));
            }
          }
          else td.classList.add('ba-c-meta');
          if (page.noPick) docCell(td);
        });
      });
    });
  }

  // document cards: person · subject code / date on the left, Zobraziť and
  // a file + download capsule on the right (style.css)
  const DOWNLOAD_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10l5 5l5 -5M5 20h14"/></svg>';

  function docCell(td) {
    if (td.classList.contains('ba-c-android')) {
      const btn = td.querySelector('input[type="button"]');
      if (!td.querySelector('.ba-c-dl')) btn.after(markup(el('span', 'ba-c-dl'), DOWNLOAD_SVG));
      td.addEventListener('click', (e) => { if (e.target !== btn) btn.click(); });
      return;
    }
    if (td.classList.contains('ba-c-file')) {
      const link = td.querySelector('a');
      if (link && !link.querySelector('.ba-c-dl')) link.append(markup(el('span', 'ba-c-dl'), DOWNLOAD_SVG));
      return;
    }
    if (!td.classList.contains('ba-c-meta')) return;
    if (td.querySelector('a[href*="clovek.pl"]')) td.classList.add('ba-c-person');
    else if (td.querySelector('a[href*="slozka.pl"]')) {
      td.classList.add('ba-c-subject');
      const link = td.querySelector('a[href*="slozka.pl"]');
      const full = clean(link);
      const code = full.split(' ')[0];
      // phone shows "I-RNS" of "I-RNS Riadenie nelineárnych systémov"
      // (style.css, data-ba-code); desktop keeps the full name
      if (code !== full && /[-\d]|^[A-Z]{2,}$/.test(code)) link.setAttribute('data-ba-code', code);
    } else if (/^\d{1,2}\.\s?\d{1,2}\.\s?\d{4}/.test(clean(td))) td.classList.add('ba-c-date');
  }

  // Document server: the "Aktualizovať dokumenty" row (a full-width table of
  // icon + link) becomes one button beside the paginator (1–10, 11–20 …).
  // ... and its "Nasledujúca tabuľka zobrazuje dokumenty (1 - 10 z 30)"
  // line goes: the paginator already says which ones are shown. Same for
  // the timetable's "Nasledujúca tabuľka zobrazuje HTML náhľad" (the PDF
  // export has its own button). On a phone the timetable's options form
  // under it is hidden too (style.css) - it stays in the page, the export
  // buttons read it.
  function dropTableNote() {
    if (/^\/auth\/katalog\/rozvrhy_view\.pl/.test(location.pathname) && (/[?;&]zobraz=1/.test(location.search) || document.querySelector('table[data-betterais-tt], .betterais-ics'))) {
      const form = document.querySelector('.mainpage form.ba-opts');
      if (form) {
        form.classList.add('ba-tt-opts');
        const head = form.previousElementSibling;
        if (head && head.tagName === 'SPAN') head.classList.add('ba-tt-opts');
      }
    } else if (!/^\/auth\/dok_server\//.test(location.pathname)) return;
    document.querySelectorAll('.mainpage .small').forEach((node) => {
      if (/^(Nasledujúca tabuľka|Následující tabulka|The following table)/i.test(clean(node))) node.remove();
    });
  }

  function docRefresh() {
    if (!/^\/auth\/dok_server\//.test(location.pathname)) return;
    const icon = document.querySelector('.mainpage table .uf-icon[data-sysid="aktualizace-zaznamu"]');
    const table = icon && icon.closest('table');
    const pager = document.querySelector('.mainpage ul.paginator');
    if (!table || !pager || table.rows.length !== 1) return;
    const links = Array.from(table.querySelectorAll('a[href]'));
    const label = links.map(clean).find(Boolean);
    if (!label) return;
    const button = el('a', 'ba-refresh');
    button.href = links[0].href;
    button.title = label;
    button.append(icon.cloneNode(true), el('span', 'ba-refresh-label', label));
    const row = el('div', 'ba-pagerow');
    pager.before(row);
    row.append(pager, button);
    table.remove();
    // the dropped table note leaves its line break behind
    while (row.previousSibling && (row.previousSibling.nodeName === 'BR' || (row.previousSibling.nodeType === 3 && !row.previousSibling.textContent.trim()))) row.previousSibling.remove();
  }

  // Phone: each "ⓘ Nápoveda" sits under the element it explains, so the
  // page starts with the content; desktop puts the text back where it was.
  function helpTarget(anchor) {
    let node = anchor.nextSibling;
    while (node) {
      const skip = node.nodeType !== 1 || isGap(node) ||
        node.matches('script, style, input[type="hidden"], details.ba-help') || !node.getClientRects().length;
      // a section heading isn't the element: the fold goes under what it heads
      const heading = !skip && (/^H[1-6]$/.test(node.tagName) ||
        (/^(SPAN|B|STRONG)$/.test(node.tagName) && !node.querySelector('input, select, textarea, table, a')));
      if (!skip && !heading) return node;
      node = node.nextSibling;
    }
    return null;
  }

  function placeHelp() {
    document.querySelectorAll('details.ba-help').forEach((fold) => {
      let anchor = fold.previousSibling;
      if (!fold._baAnchor) {
        if (!anchor || anchor.nodeType !== 8 || anchor.data !== 'ba-help') return;
        fold._baAnchor = anchor;
      }
      anchor = fold._baAnchor;
      if (!anchor.isConnected) return;
      if (!PHONE.matches) {
        if (anchor.nextSibling !== fold) anchor.after(fold);
        return;
      }
      let target = helpTarget(anchor);
      if (!target) return;
      // a row of buttons stays together (Nové dokumenty: "Vybrané" and
      // "Všetky označiť ako prečítané"): the fold goes under the last one
      const BUTTON = 'input[type="submit"], input[type="button"], button';
      if (target.matches(BUTTON)) {
        for (let n = target.nextSibling; n; n = n.nextSibling) {
          if (n === fold || n.nodeType === 8 || (n.nodeType === 3 && !n.textContent.replace(/[\s ]/g, ''))) continue;
          if (n.nodeType !== 1 || !n.matches(BUTTON)) break;
          target = n;
        }
      }
      target.after(fold);
      // spacing (&nbsp;) the site put between two buttons stays with the
      // first one, or it would indent the next line
      const gap = fold.nextSibling;
      if (gap && gap.nodeType === 3 && !gap.textContent.replace(/[\s ]/g, '')) fold.before(gap);
    });
  }

  function syncFolds() {
    placeHelp();
    // wider window: everything shows, as before
    document.querySelectorAll('details.ba-help, details.ba-study').forEach((d) => {
      if (!PHONE.matches) d.open = true;
      else if (!d.hasAttribute('data-ba-touched')) d.open = false;
    });
  }

  // ---- top bar, drawer, bottom bar --------------------------------------------
  function crumbs() {
    return Array.from(document.querySelectorAll('nav ol.breadcrumb > li.breadcrumb-item'));
  }

  function pageName() {
    const items = crumbs();
    const last = items[items.length - 1];
    return clean(last) || clean(document.querySelector('#titulek h1')) || document.title;
  }

  function parentHref() {
    const items = crumbs();
    for (let i = items.length - 2; i >= 0; i--) {
      const a = items[i].querySelector('a[href]');
      if (a) return a.href;
    }
    return '';
  }

  function buildBar(t, home) {
    const bar = el('header', '');
    bar.id = 'ba-pbar';
    const parent = parentHref();
    const atHome = /^\/auth\/(index\.pl)?$/.test(location.pathname);
    if (!atHome) {
      const back = markup(el('a', 'ba-pbar-btn ba-pbar-back'), SVG.back);
      back.href = parent || home;
      back.setAttribute('aria-label', t.back);
      back.addEventListener('click', (e) => {
        // came from another UIS page: go back there (keeps its scroll and
        // form state); opened directly: up one level
        let same = false;
        try { same = document.referrer && new URL(document.referrer).origin === location.origin; } catch (_) { /* no referrer */ }
        if (same && history.length > 1) {
          e.preventDefault();
          history.back();
        }
      });
      bar.append(back);
    } else {
      // home: the UIS | STU logo from the header instead of a page name
      bar.append(brandLogo(home));
    }
    bar.append(el('h1', 'ba-pbar-title' + (atHome ? ' is-home' : ''), pageName()));

    const search = document.querySelector('.searchinbreadcrumbs');
    if (search) {
      const button = markup(el('button', 'ba-pbar-btn ba-pbar-search'), icon('search'));
      button.type = 'button';
      button.setAttribute('aria-label', t.search);
      button.addEventListener('click', () => (search.querySelector('.uf-icon') || search).click());
      bar.append(button);
    }

    const menu = markup(el('button', 'ba-pbar-btn ba-pbar-menu'), SVG.menu);
    menu.type = 'button';
    menu.setAttribute('aria-label', t.menu);
    menu.setAttribute('aria-controls', 'ba-pdrawer');
    menu.setAttribute('aria-expanded', 'false');
    bar.append(menu);
    return { bar, menu };
  }

  function drawerRow(href, label, iconName, badge) {
    const a = el('a', 'ba-pd-row');
    a.href = href;
    if (iconName) markup(a.appendChild(el('span', 'ba-pd-icon')), icon(iconName));
    a.append(el('span', 'ba-pd-label', label));
    if (badge) a.append(el('span', 'ba-pd-badge', badge));
    return a;
  }

  function buildDrawer(t, popup) {
    const drawer = el('nav', '');
    drawer.id = 'ba-pdrawer';
    drawer.setAttribute('aria-label', t.menu);
    drawer.setAttribute('aria-hidden', 'true');
    drawer.inert = true;

    const top = el('div', 'ba-pd-top');
    const userLink = popup.querySelector('.user-info a[href]');
    const who = el(userLink ? 'a' : 'div', 'ba-pd-user');
    if (userLink) who.href = userLink.href;
    const name = clean(userLink);
    // initials, covered by the profile photo when the "Profilová fotka"
    // switch is on (html[data-pfp], style.css) and the photo loads
    const avatar = el('span', 'ba-pd-avatar');
    avatar.append(el('span', 'ba-pd-initials', name ? name.split(' ').map((w) => w[0]).slice(0, 2).join('') : 'U'));
    const photo = document.querySelector('#header #pfp img[src]');
    if (photo) {
      const img = el('img', 'ba-pd-photo');
      img.alt = '';
      img.addEventListener('error', () => img.remove());
      img.src = photo.src;
      avatar.append(img);
    }
    who.append(avatar);
    const names = el('span', 'ba-pd-names');
    names.append(el('span', 'ba-pd-name', name));
    const ident = clean(popup.querySelector('.user-info .ident'));
    if (ident) names.append(el('span', 'ba-pd-ident', ident));
    who.append(names);
    const close = markup(el('button', 'ba-pbar-btn ba-pd-close'), icon('x'));
    close.type = 'button';
    close.setAttribute('aria-label', t.close);
    top.append(who, close);
    drawer.append(top);

    // date and name day, as the header shows them
    const date = document.querySelector('#header .betterais-date');
    const dateText = date ? Array.from(date.children).map(clean).filter(Boolean).join(' ') || clean(date) : '';
    const day = [dateText, clean(document.querySelector('#header .betterais-nameday-text'))]
      .filter(Boolean).join(' · ');
    if (day) drawer.append(el('div', 'ba-pd-day', day));

    const main = el('div', 'ba-pd-group');
    let logout = null;
    popup.querySelectorAll('.items > a.item').forEach((a) => {
      const sysid = (a.querySelector('[data-sysid]') || {}).getAttribute?.('data-sysid') || '';
      const label = clean(a.querySelector(':scope > span:not(.uf-icon):not(.badge)')) || clean(a);
      const row = drawerRow(a.href, label, MENU_ICONS[sysid], clean(a.querySelector('.badge')));
      if (sysid === 'usermenu-logout') { row.classList.add('is-logout'); logout = row; } else main.append(row);
    });
    if (main.children.length) drawer.append(main);

    const settings = settingsRow(t, drawer);
    if (settings) {
      const group = el('div', 'ba-pd-group');
      group.append(settings);
      drawer.append(group);
    }

    const trail = crumbs().map((li, i) => {
      const a = li.querySelector('a[href]');
      const label = clean(li) || (i === 0 ? t.home : '');
      if (!label) return null;
      const row = a ? drawerRow(a.href, label) : el('span', 'ba-pd-row is-current', label);
      return row;
    }).filter(Boolean);
    if (trail.length > 1) {
      const group = el('div', 'ba-pd-group ba-pd-trail');
      group.append(el('div', 'ba-pd-heading', t.where), ...trail);
      drawer.append(group);
    }

    const langs = Array.from(popup.querySelectorAll('.lang-switcher a[href]'));
    if (langs.length) {
      const group = el('div', 'ba-pd-group ba-pd-langs');
      group.append(el('div', 'ba-pd-heading', t.language));
      const row = el('div', 'ba-pd-langrow');
      langs.forEach((a) => {
        const link = el('a', 'ba-pd-lang');
        link.href = a.href;
        const flag = a.querySelector('img[src]');
        if (flag) {
          const img = el('img', 'ba-pd-flag');
          img.alt = '';
          img.src = flag.src;
          link.append(img);
        }
        link.append(el('span', '', a.title || clean(a)));
        row.append(link);
      });
      group.append(row);
      drawer.append(group);
    }
    if (logout) {
      const group = el('div', 'ba-pd-group');
      group.append(logout);
      drawer.append(group);
    }
    return drawer;
  }

  // ---- BetterUis settings in the drawer ---------------------------------------
  // The toolbar popup (popup.html) is out of reach on a phone browser, so the
  // drawer gets it as a second page: a row opens it, a back arrow returns.
  // Its frame is created once the page has loaded, so it is ready - not
  // loading - by the time the drawer opens. In the app (app_settings.js puts
  // its own settings button in the header) the row opens the app's sheet.
  function settingsRow(t, drawer) {
    // the app's chrome shim (BetterUis-App) has a runtime but no popup.html:
    // there the row opens the app's own settings sheet instead
    const ext = typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id && chrome.runtime.getURL &&
      Boolean(chrome.runtime.getURL('popup.html'));
    const row = el('button', 'ba-pd-row ba-pd-settings-row');
    row.type = 'button';
    const mark = row.appendChild(el('span', 'ba-pd-icon'));
    if (ext) {
      const img = mark.appendChild(el('img', 'ba-pd-logo'));
      img.src = chrome.runtime.getURL('icons/icon32.png');
      img.alt = '';
    } else {
      markup(mark, icon('settings'));
    }
    row.append(el('span', 'ba-pd-label', t.settings), markup(el('span', 'ba-pd-next'), SVG.back));

    const appButton = () => document.querySelector('.ba-app-settings');
    let page = null;
    if (ext) {
      page = el('div', 'ba-pd-page');
      const head = el('div', 'ba-pd-pagehead');
      const back = markup(el('button', 'ba-pbar-btn'), SVG.back);
      back.type = 'button';
      back.setAttribute('aria-label', t.back);
      back.addEventListener('click', () => drawer.classList.remove('is-settings'));
      head.append(back, el('span', 'ba-pd-pagetitle', 'BetterUis'));
      page.append(head);
      const load = () => {
        if (page.querySelector('iframe')) return;
        const frame = el('iframe', 'ba-pd-frame');
        frame.title = 'BetterUis';
        frame.src = chrome.runtime.getURL('popup.html?embed');
        page.append(frame);
      };
      if (document.readyState === 'complete') setTimeout(load, 300);
      else window.addEventListener('load', () => setTimeout(load, 300), { once: true });
      drawer.append(page);
      row.addEventListener('click', () => { load(); drawer.scrollTop = 0; drawer.classList.add('is-settings'); });
    } else {
      row.addEventListener('click', () => {
        const button = appButton();
        if (button) {
          document.documentElement.classList.remove('ba-pdrawer-open');
          button.click();
        }
      });
    }
    if (!ext && !appButton() && !window.flutter_inappwebview) return null;
    return row;
  }

  function timetableHref(popup, lang) {
    const profile = popup.querySelector('.user-info a[href*="clovek.pl"]');
    const id = profile && (profile.getAttribute('href').match(/[?;&]id=(\d+)/) || [])[1];
    if (!id) return `/auth/katalog/rozvrhy_view.pl?lang=${lang}`;
    return `/auth/katalog/rozvrhy_view.pl?rozvrh_student_obec=1?zobraz=1;format=html;rozvrh_student=${id};lang=${lang}`;
  }

  function buildTabbar(t, popup, lang, home) {
    const docs = popup.querySelector('a.item[href*="/dok_server/"]');
    const path = location.pathname;
    const items = [
      { label: t.home, href: home, icon: icon('home'), glyph: 'home', on: /^\/auth\/(index\.pl)?$/.test(path) },
      { label: t.timetable, href: timetableHref(popup, lang), icon: icon('calendar'), glyph: 'calendar', on: /^\/auth\/katalog\/rozvrhy_view\.pl/.test(path) },
      { label: t.portal, href: `/auth/student/moje_studium.pl?lang=${lang}`, icon: SVG.portal, glyph: 'portal', on: /^\/auth\/(student|studijni|elis\/student|ca)\//.test(path) && !/^\/auth\/student\/list\.pl/.test(path) },
      { label: t.records, href: `/auth/student/list.pl?lang=${lang}`, icon: icon('notes'), glyph: 'notes', on: /^\/auth\/student\/list\.pl/.test(path) },
      { label: t.docs, href: docs ? docs.href : `/auth/dok_server/?lang=${lang}`, icon: icon('file-description'), glyph: 'file-description', on: /^\/auth\/dok_server\//.test(path), badge: docs && clean(docs.querySelector('.badge')) },
    ];
    const apple = document.documentElement.getAttribute('data-platform') === 'apple';
    const bar = el('nav', '');
    bar.id = 'ba-ptabs';
    bar.setAttribute('aria-label', t.menu);
    items.forEach((item) => {
      const a = el('a', 'ba-ptab' + (item.on ? ' is-on' : ''));
      a.href = item.href;
      if (item.on) a.setAttribute('aria-current', 'page');
      const ico = markup(el('span', 'ba-ptab-icon'), apple && !item.on ? TAB_OUTLINE[item.glyph] : item.icon);
      if (item.badge && item.badge !== '0') ico.append(el('span', 'ba-ptab-badge', item.badge));
      a.append(ico, el('span', 'ba-ptab-label', item.label));
      bar.append(a);
    });
    return bar;
  }

  function buildChrome(t, popup) {
    if (document.getElementById('ba-pbar')) return;
    const lang = pageLang();
    const home = `/auth/?lang=${lang}`;
    const { bar, menu } = buildBar(t, home);
    const drawer = buildDrawer(t, popup);
    const scrim = el('div', '');
    scrim.id = 'ba-pscrim';

    const setOpen = (open) => {
      document.documentElement.classList.toggle('ba-pdrawer-open', open);
      menu.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      drawer.inert = !open;
      if (!open) setTimeout(() => drawer.classList.remove('is-settings'), 250);
    };
    menu.addEventListener('click', () => setOpen(true));
    drawer.querySelector('.ba-pd-close').addEventListener('click', () => setOpen(false));
    scrim.addEventListener('click', () => setOpen(false));
    drawer.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
    PHONE.addEventListener('change', () => { if (!PHONE.matches) setOpen(false); });

    const wholepage = document.querySelector('.wholepage') || document.body;
    wholepage.prepend(bar);
    document.body.append(scrim, drawer, buildTabbar(t, popup, lang, home));
    document.documentElement.classList.add('ba-phone-chrome');

    preload();
  }

  // A cross-document slide only plays when the next page renders soon
  // after the tap; UIS takes ~0.7 s per page. Speculation rules let Chrome
  // fetch the tab-bar and back targets ahead (prefetch as soon as they're
  // on screen, a full prerender once a tap starts), so the tap swaps in a
  // ready page and the slide runs. Only these links: they are plain GET
  // pages with no side effects (never logout or action links).
  function preload() {
    if (!PHONE.matches || !HTMLScriptElement.supports || !HTMLScriptElement.supports('speculationrules')) return;
    // the other tabs are rendered ahead in the background (a tap only
    // reveals them, so the slide doesn't wait for UIS); the back target is
    // fetched ahead and rendered once a tap starts
    const tabs = { selector_matches: '#ba-ptabs a.ba-ptab[href]:not(.is-on)' };
    const back = { selector_matches: '#ba-pbar a.ba-pbar-back[href]' };
    const rules = document.createElement('script');
    rules.type = 'speculationrules';
    rules.textContent = JSON.stringify({
      prerender: [
        { source: 'document', where: tabs, eagerness: 'eager' },
        { source: 'document', where: back, eagerness: 'moderate' },
      ],
      prefetch: [{ source: 'document', where: back, eagerness: 'eager' }],
    });
    document.head.append(rules);
  }

  // ---- login page --------------------------------------------------------------
  // Signed out there's no menu to build the bars from. On a phone the page
  // gets the home bar's UIS | STU logo with the language flags beside it, a
  // "Prihlásenie" title over the form, and the site's "if you can't sign
  // in…" note folded under the links instead of above the form.
  function brandLogo(home) {
    const logo = el('a', 'ba-pbar-brand');
    logo.href = home;
    logo.setAttribute('aria-label', 'UIS');
    const left = document.querySelector('#header .left');
    const mark = left && left.querySelector('.betterais-wordmark');
    if (!mark) {
      logo.textContent = 'UIS';
      return logo;
    }
    logo.append(mark.cloneNode(true));
    const schoolLogo = left.querySelector('.ba-school-logo');
    const mask = getComputedStyle(left, '::after').maskImage || getComputedStyle(left, '::after').webkitMaskImage;
    if (schoolLogo) {
      logo.append(schoolLogo.cloneNode(true));
    } else if (mask && mask !== 'none') {
      const stu = el('span', 'ba-pbar-stu');
      stu.style.setProperty('-webkit-mask-image', mask);
      stu.style.setProperty('mask-image', mask);
      logo.append(stu);
    } else {
      const school = window.BetterAisHosts && window.BetterAisHosts.school(location.hostname);
      if (school) logo.append(el('span', 'ba-pbar-school', school.short));
    }
    return logo;
  }

  function buildLogin(t) {
    const form = document.getElementById('loginform');
    if (!form || document.getElementById('ba-pbar')) return;
    const bar = el('header', 'is-login');
    bar.id = 'ba-pbar';
    bar.append(brandLogo('/'));
    const langs = el('div', 'ba-pbar-langs');
    document.querySelectorAll('#header .lang-switcher a[href]').forEach((a) => {
      const link = el('a', 'ba-pbar-lang');
      link.href = a.href;
      const flag = a.querySelector('img[src]');
      if (flag) {
        const img = el('img', '');
        img.alt = '';
        img.src = flag.src;
        link.append(img);
      }
      link.append(el('span', '', (flag && (flag.title || flag.alt)) || clean(a)));
      langs.append(link);
    });
    bar.append(langs);
    (document.querySelector('.wholepage') || document.body).prepend(bar);

    const box = form.closest('form') || form;
    box.before(el('h1', 'ba-login-title', t.signin));

    const note = document.querySelector('.login-vypisek');
    const text = note && note.querySelector('.uis_msg .text');
    if (text) {
      const fold = el('details', 'ba-help ba-login-help');
      const summary = markup(el('summary', 'ba-help-summary'), SVG.help);
      summary.append(el('span', 'ba-help-label', t.help), markup(el('span', 'ba-help-chevron'), SVG.chevron));
      const body = el('div', 'ba-help-body');
      body.append(text.cloneNode(true));
      fold.append(summary, body);
      const links = document.querySelector('.loginform_infobox');
      (links || box).after(fold);
    }
    document.documentElement.classList.add('ba-phone-login');
  }

  // Firefox for Android's password autofill fills the "Prihlásiť sa" button
  // (an <input type=submit>) with the password, so the label turns into
  // dots. The button is marked as not a field to fill, and its label is put
  // back whenever the form is filled, focused or sent, and twice a second
  // while the sign-in page is open (autofill can run without an event).
  function guardLoginButton() {
    const btn = document.getElementById('login-btn');
    if (!btn || btn.hasAttribute('data-ba-label')) return;
    const label = btn.value;
    btn.setAttribute('data-ba-label', label);
    btn.setAttribute('autocomplete', 'off');
    const fix = () => { if (btn.value !== label) btn.value = label; };
    const later = () => { fix(); setTimeout(fix, 150); };
    const form = btn.form || document;
    ['input', 'change', 'focusin', 'focusout', 'submit'].forEach((type) => form.addEventListener(type, later, true));
    btn.addEventListener('pointerdown', fix);
    const timer = setInterval(() => {
      if (!btn.isConnected) clearInterval(timer);
      else fix();
    }, 500);
  }

  function start() {
    rememberPhone();
    guardLoginButton();
    const t = TEXT[pageLang()];
    buildLogin(t);
    dropTableNote();
    foldHelp(t);
    foldStudyPicker(t);
    compactCards(t);
    buildSchedule(t);
    docRefresh();
    syncFolds();
    document.addEventListener('toggle', (e) => {
      if (e.target.matches && e.target.matches('details.ba-help, details.ba-study')) e.target.setAttribute('data-ba-touched', '');
    }, true);
    PHONE.addEventListener('change', () => {
      document.querySelectorAll('details[data-ba-touched]').forEach((d) => d.removeAttribute('data-ba-touched'));
      syncFolds();
    });

    // signed in only: the site's user menu (#menu-popup) is what the drawer
    // and the bottom bar are built from; it can arrive after DOMContentLoaded
    const ready = () => {
      const popup = document.querySelector('#menu-popup .items .user-info') && document.getElementById('menu-popup');
      if (popup) buildChrome(t, popup);
      return Boolean(popup);
    };
    if (ready()) return;
    const observer = new MutationObserver(() => { if (ready()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 8000);
  }

  // ---- page transitions ------------------------------------------------------
  function moving() {
    return PHONE.matches && document.documentElement.getAttribute('data-motion') !== 'off';
  }

  // Page slide, done by hand: the browser's cross-document transition needs
  // an @view-transition opt-in the extension's stylesheet can't reliably
  // give, and UIS answers in 0.5-1.3 s, so a slide that waits for the next
  // page feels like nothing happened. On tap the content leaves at once (the
  // bars stay, loader.js shows a slim line meanwhile); the next page reads
  // the direction from sessionStorage at document_start and slides its
  // content in. Downloads and form posts are left alone - they may not
  // replace this page.
  const SLIDE_KEY = 'ba-phone-slide';
  const PHONE_KEY = 'ba-phone-last';
  // UIS's cookie bar wipes localStorage on every page once cookies are
  // declined (the Android app always declines): keep a copy in
  // sessionStorage, which it leaves alone, and read whichever survived
  function keep(key, value) {
    [window.localStorage, window.sessionStorage].forEach((store) => {
      try { store.setItem(key, value); } catch (_) { /* full or disabled */ }
    });
  }

  function kept(key) {
    for (const store of [window.localStorage, window.sessionStorage]) {
      try {
        const value = store.getItem(key);
        if (value !== null) return value;
      } catch (_) { /* disabled */ }
    }
    return null;
  }

  const rememberPhone = () => keep(PHONE_KEY, PHONE.matches ? '1' : '0');
  PHONE.addEventListener('change', rememberPhone);
  const DOWNLOAD = /[?;&](format|typ|vystup)=(pdf|xls|xlsx|csv|ics|doc|docx|zip|rtf)\b|download|stahnout|export|\.(pdf|zip|docx?|xlsx?|csv|ics|rar|7z)(\?|$)/i;
  let leaveTimer = null;

  // Bottom bar: a tab left of the current one slides like going back
  // (content out to the right, the page in from the left), one to the
  // right like going forward.
  let tabDir = null;
  document.addEventListener('click', (event) => {
    const link = event.target.closest && event.target.closest('#ba-ptabs a.ba-ptab');
    if (!link) return;
    const tabs = Array.from(document.querySelectorAll('#ba-ptabs a.ba-ptab'));
    const current = tabs.findIndex((a) => a.classList.contains('is-on'));
    tabDir = current > -1 && tabs.indexOf(link) < current ? 'back' : 'forward';
    setTimeout(() => { tabDir = null; }, 1000);
  }, true);

  // Skeleton (style.css): a heading and a few cards in outline with a
  // shimmer, shown under the bars while the content is gone - after the
  // old page slid out and until the next one is built - instead of an
  // empty screen. On <html>, so it can go in at document_start.
  // The outline follows the page being opened (timetable, Portál,
  // Záznamník, documents, home), so the real content lands where its
  // placeholder was.
  // A page once seen leaves its real layout behind (snapSkeleton): the
  // skeleton is then drawn from it - its cards, lines of text, icons and
  // buttons where they really are. The drawn layouts below are for a page
  // not seen yet.
  const SNAP_KEY = 'ba-skel:';
  const BAR_TOP = 54;

  function snapSkeleton() {
    if (!PHONE.matches || document.documentElement.classList.contains('ba-arrive-wait')) return;
    const items = [];
    const bottom = BAR_TOP + window.innerHeight;
    const pageBg = getComputedStyle(document.body).backgroundColor;
    const seen = (c) => c && c !== 'transparent' && !/rgba\([^)]*,\s*0\)$/.test(c);
    const r = Math.round;
    const add = (k, rect, extra) => {
      const y = rect.top + window.scrollY;
      if (y > bottom || rect.bottom + window.scrollY < BAR_TOP || items.length > 700) return;
      items.push([k, r(rect.left), r(y), r(rect.width), r(rect.height), ...(extra || [])]);
    };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT, {
      acceptNode(node) {
        const cs = getComputedStyle(node);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed' || cs.position === 'sticky' || +cs.opacity === 0) return NodeFilter.FILTER_REJECT;
        if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(node.tagName)) return NodeFilter.FILTER_REJECT;
        const rect = node.getBoundingClientRect();
        if (rect.top + window.scrollY > bottom) return NodeFilter.FILTER_REJECT;
        // hairlines (<hr>, a header's bottom rule) are thinner than a box
        if (rect.height <= 3 && rect.width > 20 && (seen(cs.backgroundColor) ||
          ['Top', 'Bottom'].some((s) => parseFloat(cs[`border${s}Width`]) > 0 && seen(cs[`border${s}Color`])))) {
          add('l', { left: rect.left, top: rect.top, width: rect.width, height: 1, bottom: rect.top + 1 });
          return NodeFilter.FILTER_REJECT;
        }
        if (rect.width < 2 || rect.height < 2) return NodeFilter.FILTER_SKIP;
        // list bullets are ::marker, not an element
        if (cs.display === 'list-item' && cs.listStyleType !== 'none' && cs.listStylePosition === 'outside') {
          const line = Math.min(rect.height, parseFloat(cs.lineHeight) || 20);
          add('b', { left: rect.left - 15, top: rect.top + line / 2 - 3, width: 6, height: 6, bottom: rect.top + line }, [3, '']);
        }
        const icon = /^(IMG|svg|CANVAS|VIDEO)$/.test(node.tagName) || node.classList.contains('uf-icon');
        const control = /^(INPUT|BUTTON|SELECT|TEXTAREA)$/.test(node.tagName);
        const bg = seen(cs.backgroundColor) && cs.backgroundColor !== pageBg ? cs.backgroundColor : '';
        const bw = ['Top', 'Right', 'Bottom', 'Left'].map((s) => (seen(cs[`border${s}Color`]) ? parseFloat(cs[`border${s}Width`]) || 0 : 0));
        const radius = parseFloat(cs.borderTopLeftRadius) || 0;
        const sides = bw.filter(Boolean).length;
        // an outlined button or field (Kalendár / PDF / Tlač, Zobraziť,
        // the search box) is drawn as itself with its label; a filled chip,
        // badge or small button as one shimmer block
        const framed = (sides >= 3 || cs.boxShadow !== 'none') && rect.width >= 60 && rect.height >= 30;
        if (icon || ((control || (bg && rect.width <= 140 && rect.height <= 80)) && !framed)) {
          add('b', rect, [r(radius), '']);
          return NodeFilter.FILTER_REJECT;
        }
        if (bg || sides >= 3 || cs.boxShadow !== 'none') add('c', rect, [r(radius), bg || 'transparent']);
        if (control && node.tagName !== 'BUTTON') {
          const label = (node.value || node.placeholder || '').trim();
          if (label) {
            const w = Math.min(rect.width * 0.6, label.length * 7.5);
            const centred = /^(submit|button|reset)$/.test(node.type);
            add('t', { left: centred ? rect.left + (rect.width - w) / 2 : rect.left + 14, top: rect.top + rect.height / 2 - 5, width: w, height: 10, bottom: rect.bottom });
          }
          return NodeFilter.FILTER_REJECT;
        }
        if (sides && sides < 3 && !bg && cs.boxShadow === 'none') {
          if (bw[0]) add('l', { left: rect.left, top: rect.top, width: rect.width, height: 1, bottom: rect.top + 1 });
          if (bw[2]) add('l', { left: rect.left, top: rect.bottom - 1, width: rect.width, height: 1, bottom: rect.bottom });
          if (bw[3] > 2) add('a', { left: rect.left, top: rect.top, width: bw[3], height: rect.height, bottom: rect.bottom }, [0, cs.borderLeftColor]);
        }
        node.childNodes.forEach((t) => {
          if (t.nodeType !== 3 || !t.textContent.trim()) return;
          const range = document.createRange();
          range.selectNodeContents(t);
          Array.from(range.getClientRects()).forEach((line) => {
            if (line.width < 3) return;
            const h = Math.min(14, Math.max(8, line.height * 0.6));
            add('t', { left: line.left, top: line.top + (line.height - h) / 2, width: line.width, height: h, bottom: line.bottom });
          });
        });
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    while (walker.nextNode());
    keep(SNAP_KEY + location.pathname, JSON.stringify({ w: window.innerWidth, i: items }));
  }

  // at document_start the width can't be trusted yet (a phone still lays
  // out ~980px, an emulator reports the desktop screen): the page that sent
  // us here already checked it, so the snapshot is used as is
  function viewWidth() {
    return window.screen && screen.width ? Math.min(window.innerWidth, screen.width) : window.innerWidth;
  }

  function snapItems(skel, path) {
    let snap = null;
    try { snap = JSON.parse(kept(SNAP_KEY + path)); } catch (_) { snap = null; }
    if (!snap || !Array.isArray(snap.i) || !snap.i.length || (document.readyState !== 'loading' && Math.abs(snap.w - viewWidth()) > 24)) return false;
    const kinds = { c: 'ba-skel-box', b: 'ba-skel-bar ba-skel-blk', t: 'ba-skel-bar ba-skel-txt', l: 'ba-skel-hr', a: 'ba-skel-hr' };
    skel.classList.add('ba-skel-snap');
    snap.i.forEach(([k, x, y, w, h, radius, color]) => {
      const node = el('div', kinds[k] || 'ba-skel-box');
      node.style.cssText = `left:${x}px;top:${y - BAR_TOP}px;width:${w}px;height:${h}px;border-radius:${k === 't' ? 6 : radius || 0}px`;
      if (k === 'c' && color) node.style.background = color;
      if (k === 'a' && color) node.style.background = color;
      skel.append(node);
    });
    return true;
  }

  function skeleton(path = location.pathname) {
    const old = document.getElementById('ba-skel');
    if (old && old.dataset.path === path) return;
    if (old) old.remove();
    const skel = el('div', '');
    skel.dataset.path = path;
    skel.id = 'ba-skel';
    skel.setAttribute('aria-hidden', 'true');
    if (snapItems(skel, path)) {
      document.documentElement.append(skel);
      return;
    }
    const box = (cls, ...kids) => { const b = el('div', cls); b.append(...kids); return b; };
    const bar = (width, cls) => {
      const b = el('div', `ba-skel-bar${cls ? ` ${cls}` : ''}`);
      if (width) b.style.width = width;
      return b;
    };
    const card = (cls, ...kids) => box(`ba-skel-card${cls ? ` ${cls}` : ''}`, ...kids);
    const row = (...kids) => box('ba-skel-row', ...kids);
    const times = (n, make) => Array.from({ length: n }, (_, i) => make(i));
    const select = () => card('ba-skel-select', bar('52%'));
    if (/^\/auth\/katalog\/rozvrhy_view\.pl/.test(path)) {
      skel.append(row(...times(3, () => card('ba-skel-seg', bar('48%')))));
      times(2, (d) => skel.append(bar('', 'ba-skel-day'), ...times(2 - d % 2 + 1, () =>
        card('ba-skel-accent', row(bar('34%'), bar('', 'ba-skel-chip')), bar('72%', 'ba-skel-head'), bar('54%')))));
    } else if (/^\/auth\/dok_server\//.test(path)) {
      skel.append(select(), row(card('ba-skel-pager', bar('64%')), card('ba-skel-sq-box')));
      times(4, () => skel.append(card('ba-skel-doc',
        box('ba-skel-col', bar('76%', 'ba-skel-head'), bar('58%'), bar('34%')),
        box('ba-skel-end', bar('', 'ba-skel-pill'), bar('', 'ba-skel-pill')))));
    } else if (/^\/auth\/student\/list\.pl/.test(path)) {
      // Štúdium picker, the view menu, then subject cards: name + icon
      // buttons, schedule lines (the last with the attendance count) and,
      // on some, the week grid
      skel.append(
        card('ba-skel-select', bar('', 'ba-skel-label'), bar('62%')),
        card('ba-skel-select', bar('', 'ba-skel-menu'), bar('48%', 'ba-skel-head')));
      [true, false, true].forEach((weeks, i) => skel.append(card('ba-skel-rec',
        row(box('ba-skel-col', bar(i === 1 ? '64%' : '78%', 'ba-skel-head'), ...(i === 1 ? [bar('56%', 'ba-skel-head')] : [])),
          box('ba-skel-icons', ...times(3, () => bar('', 'ba-skel-sq')))),
        box('ba-skel-rule'), bar('78%', 'ba-skel-line'),
        row(bar('76%', 'ba-skel-line'), ...(weeks ? [bar('', 'ba-skel-count')] : [])),
        ...(weeks ? [box('ba-skel-nums', ...times(14, () => bar('', 'ba-skel-num')))] : []))));
    } else if (/^\/auth\/(student|studijni|elis\/student|ca)\//.test(path)) {
      skel.append(bar('62%'), bar('46%', 'ba-skel-line'), select(),
        card('', bar('48%', 'ba-skel-head'), bar('40%', 'ba-skel-head'), bar('36%', 'ba-skel-line'),
          row(bar('', 'ba-skel-pill'), bar('', 'ba-skel-pill')), bar('', 'ba-skel-day')),
        card('', bar('44%', 'ba-skel-head'), bar('38%', 'ba-skel-line'), row(bar('', 'ba-skel-pill')), bar('', 'ba-skel-day')));
    } else if (/^\/auth\/(index\.pl)?$/.test(path)) {
      const head = (w) => [row(bar('', 'ba-skel-icon'), bar(w, 'ba-skel-head')), box('ba-skel-rule')];
      skel.append(card('ba-skel-select ba-skel-btn', bar('34%')));
      ['58%', '42%', '50%'].forEach((w) => skel.append(card('ba-skel-list', ...head(w),
        ...times(5, (i) => box('ba-skel-row ba-skel-bullet', box('ba-skel-dot'), bar(`${[44, 58, 66, 38, 50][i]}%`))))));
    } else {
      skel.append(bar('', 'ba-skel-title'));
      times(4, () => skel.append(card('ba-skel-plain', bar(), bar(), bar())));
    }
    document.documentElement.append(skel);
  }

  function stay() {
    clearTimeout(leaveTimer);
    document.documentElement.classList.remove('ba-leaving', 'ba-leaving-back');
    try { sessionStorage.removeItem(SLIDE_KEY); } catch (_) { /* ignore */ }
  }

  if (window.navigation) {
    window.navigation.addEventListener('navigate', (event) => {
      if (!moving() || event.hashChange || event.destination.sameDocument) return;
      if (event.navigationType === 'reload') return;
      if (event.downloadRequest !== null || event.formData || DOWNLOAD.test(event.destination.url)) return;
      if (new URL(event.destination.url).origin !== location.origin) return;
      const back = tabDir ? tabDir === 'back' : event.navigationType === 'traverse' && navigation.currentEntry &&
        event.destination.index > -1 && event.destination.index < navigation.currentEntry.index;
      tabDir = null;
      // a page whose layout was never kept (shown prerendered, or left
      // before it settled) keeps it now, before it slides away
      if (!kept(SNAP_KEY + location.pathname)) snapSkeleton();
      skeleton(new URL(event.destination.url).pathname);
      document.documentElement.classList.add(back ? 'ba-leaving-back' : 'ba-leaving');
      try { sessionStorage.setItem(SLIDE_KEY, back ? 'back' : 'forward'); } catch (_) { /* ignore */ }
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(stay, 10000);
    });
    window.navigation.addEventListener('navigateerror', stay);
  }
  // back/forward cache brings this page back as it was left - slid out
  window.addEventListener('pageshow', (event) => { if (event.persisted) stay(); });

  // arriving: slide in, then drop the class so later content isn't animated
  (function arrive() {
    // rendered ahead (preload): nothing to hold back - it's built by the
    // time it's shown; slide it in when the tap reveals it
    if (document.prerendering) {
      document.addEventListener('prerenderingchange', () => {
        setTimeout(() => (window.requestIdleCallback || setTimeout)(snapSkeleton), 1200);
        let dir = null;
        try {
          dir = sessionStorage.getItem(SLIDE_KEY);
          sessionStorage.removeItem(SLIDE_KEY);
        } catch (_) {
          dir = null;
        }
        if (!dir || !moving()) return;
        const cls = dir === 'back' ? 'ba-arriving-back' : 'ba-arriving';
        document.documentElement.classList.add(cls);
        setTimeout(() => document.documentElement.classList.remove(cls), 700);
      }, { once: true });
      return;
    }
    let dir = null;
    try {
      dir = sessionStorage.getItem(SLIDE_KEY);
      sessionStorage.removeItem(SLIDE_KEY);
    } catch (_) {
      dir = null;
    }
    // not moving() here: at document_start a phone still measures ~980px
    // (viewport meta not parsed yet); the page that set dir already checked.
    // A reload or a direct visit has no dir: then the screen width, or the
    // last page having been a phone page, says whether to hold the content
    // back (without a slide).
    let phone = false;
    phone = kept(PHONE_KEY) === '1';
    if (!dir && !phone && !(window.screen && (screen.width <= 760 || (screen.width <= 1180 && matchMedia('(hover: none) and (pointer: coarse)').matches)))) return;
    if (document.documentElement.getAttribute('data-motion') === 'off') dir = null;
    // the content stays hidden until the cards, folds and bars are built
    // (no half-styled first paint), then slides in
    const root = document.documentElement;
    const cls = dir === 'back' ? 'ba-arriving-back' : dir ? 'ba-arriving' : 'ba-arrive-plain';
    root.classList.add(cls, 'ba-arrive-wait');
    skeleton();
    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      // the skeleton fades out over the built page instead of blinking off
      const skel = document.getElementById('ba-skel');
      if (skel) {
        skel.classList.add('ba-skel-out');
        setTimeout(() => skel.classList.remove('ba-skel-out'), 820);
      }
      root.classList.remove('ba-arrive-wait');
      setTimeout(() => root.classList.remove(cls), 700);
      setTimeout(() => (window.requestIdleCallback || setTimeout)(snapSkeleton), 1200);
    };
    // after every DOMContentLoaded handler (cards, folds, bars) has run and
    // the page has stopped changing size (fonts, images, late cards - the
    // Portál cards grew a bit after being shown): the skeleton goes only
    // over a finished page. Timers, not rAF, so a background tab gets there.
    const settle = () => {
      let timer = 0;
      const done = () => { observer.disconnect(); show(); };
      const observer = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(done, 220); });
      observer.observe(document.body);
      document.querySelectorAll('.mainpage, #stranka, .wholepage').forEach((node) => observer.observe(node));
      timer = setTimeout(done, 220);
    };
    const ready = () => setTimeout(() => {
      if (!document.body) return show();
      const fonts = document.fonts && document.fonts.status !== 'loaded' ? document.fonts.ready : Promise.resolve();
      fonts.then(settle, settle);
    }, 0);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready, { once: true });
    else ready();
    setTimeout(show, 4000);
  })();

  // no cross-document transition on a phone: the slide above replaces it
  const skip = (e) => { if (e.viewTransition && PHONE.matches) e.viewTransition.skipTransition(); };
  window.addEventListener('pageswap', skip);
  window.addEventListener('pagereveal', skip);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
