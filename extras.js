// Small page helpers that read what the page already shows and add a hint
// or a shortcut next to it. Nothing here changes what a form sends.
//  - HTML editor (FCKeditor, Diskusné fórum, Hromadné správy): its toolbar
//    and writing area live in same-origin iframes the content scripts don't
//    run in - their colours are set from here in dark mode
//  - empty tables ("Nenájdené žiadne vyhovujúce dáta."): a quiet card
//  - payments (Financovanie): copy buttons for the IBAN and symbols
//  - Miesta odovzdania: "3 d. left" beside each deadline still ahead
//  - smileys (discussion forums): the site's 16px gifs -> system emoji
//  - date fields on touch screens: the phone's own date picker instead of
//    the site's small jQuery calendar
//  - status icons in tables: a tap (or click) shows what the icon means -
//    the site only has a hover tooltip, which a phone never shows
//  - thesis / course topics: "1 / 1" seats as a chip with an icon (taken:
//    lock, free: check) and a word, not only the numbers
//  - Moji spolužiaci (one group / course): the list as a grid of cards -
//    initials, name, study, a mail button - and the site's own "photos" and
//    "mass e-mail" buttons moved above it
//  - thesis assignment (zobraz_zp.pl): the nested print-layout tables are
//    marked so style.css can lay them out as one document sheet
//  - Kontaktné centrum, one request: the request text and the office's
//    conclusion as a conversation - two bubbles with who and when (read
//    from the request's own side panel: its people links and dates)
//  - Portál študenta: a badge on the course-survey tile while a survey is
//    open with courses still to answer
(function () {
  'use strict';

  const i18n = window.BetterAisI18n;
  const t = i18n ? i18n.translator(i18n.resolve('auto')) : (key) => key;
  const parse = (markup) => window.BetterAisDom.parseMarkup(markup);
  const dark = () => document.documentElement.classList.contains('dark-mode');
  const themed = () => document.documentElement.matches('.dark-mode, .light-mode');

  // Tabler Icons (MIT), outline
  const STROKE = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const ICON = {
    copy: `<svg ${STROKE} width="14" height="14"><path d="M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z"/><path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1"/></svg>`,
    check: `<svg ${STROKE} width="14" height="14"><path d="M5 12l5 5l10 -10"/></svg>`,
    inbox: `<svg ${STROKE} width="28" height="28"><path d="M4 4m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"/><path d="M4 13h3l3 3h4l3 -3h3"/></svg>`,
    clock: `<svg ${STROKE} width="13" height="13"><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0"/><path d="M12 7v5l3 3"/></svg>`,
    lock: `<svg ${STROKE} width="13" height="13"><path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z"/><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M8 11v-4a4 4 0 1 1 8 0v4"/></svg>`,
    free: `<svg ${STROKE} width="13" height="13"><path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/></svg>`,
    mail: `<svg ${STROKE} width="16" height="16"><path d="M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z"/><path d="M3 7l9 6l9 -6"/></svg>`,
    survey: `<svg ${STROKE} width="13" height="13"><path d="M9 5h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2h-2"/><path d="M9 3m0 2a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2z"/><path d="M9 14l2 2l4 -4"/></svg>`,
  };

  // ---- HTML editor -------------------------------------------------------
  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function addStyle(doc, id, css) {
    if (!doc || !doc.head || doc.getElementById(id)) return;
    const style = doc.createElement('style');
    style.id = id;
    style.textContent = css;
    doc.head.append(style);
  }

  function darkEditor(frame) {
    let doc;
    try { doc = frame.contentDocument; } catch (e) { return; }
    if (!doc || !doc.body) return;
    const surface = cssVar('--surface') || '#1c1e25';
    const surface2 = cssVar('--surface-2') || '#23262e';
    const ink = cssVar('--ink') || '#e8eaee';
    const line = cssVar('--line-2') || '#3a3e4a';
    const link = cssVar('--link') || '#7aa7e0';
    // the toolbar is grey gifs on light grey: inverted as a whole it turns
    // dark with light glyphs, colour icons keep their hue
    addStyle(doc, 'ba-fck', `
      html, body, #xEditingArea { background: ${surface} !important; }
      #xToolbarRow > td { filter: invert(.88) hue-rotate(180deg); }
      #xEditingArea { border-color: ${line} !important; }
      #xEditingArea iframe { background: ${surface2} !important; color-scheme: dark; }
    `);
    doc.querySelectorAll('#xEditingArea iframe').forEach((inner) => {
      const paint = () => {
        let area;
        try { area = inner.contentDocument; } catch (e) { return; }
        addStyle(area, 'ba-fck-area', `
          html, body { background: ${surface2} !important; color: ${ink} !important; color-scheme: dark; }
          a { color: ${link} !important; }
          table, td, th { border-color: ${line} !important; }
        `);
      };
      paint();
      inner.addEventListener('load', paint);
    });
  }

  function editors() {
    if (!dark()) return;
    document.querySelectorAll('iframe[src*="fckeditor"]').forEach((frame) => {
      if (frame.dataset.baEditor) return;
      frame.dataset.baEditor = '1';
      frame.addEventListener('load', () => {
        darkEditor(frame);
        // the writing area is created a moment after the frame loads, and
        // again when the user switches between HTML and plain text
        const doc = frame.contentDocument;
        const area = doc && doc.getElementById('xEditingArea');
        if (area) new MutationObserver(() => darkEditor(frame)).observe(area, { childList: true });
        setTimeout(() => darkEditor(frame), 400);
      });
      darkEditor(frame);
    });
  }

  // ---- smileys -------------------------------------------------------------
  // by the gif's sysid, which is the same in every UIS language
  const SMILEYS = {
    'smile-smile': '🙂', 'smile-huhu': '😄', 'smile-wink': '😉', 'smile-sad': '🙁',
    'smile-frown': '😠', 'smile-frown2': '🤐', 'smile-crazy': '🤪', 'smile-ease': '😎',
    'smile-sick': '🤢', 'smile-shy': '😳', 'smile-howling': '😮', 'smile-brr': '😐',
    'smile-robo': '🤖', 'smile-devil': '😈',
  };

  function smileys() {
    document.querySelectorAll('img[sysid^="smile-"]').forEach((img) => {
      const emoji = SMILEYS[img.getAttribute('sysid')];
      if (!emoji) return;
      const span = document.createElement('span');
      span.className = 'ba-emoji';
      span.setAttribute('role', 'img');
      span.setAttribute('aria-label', img.alt || img.getAttribute('sysid').slice(6));
      span.textContent = emoji;
      img.replaceWith(span);
    });
  }

  // ---- native date picker on touch screens ----------------------------------
  // A transparent <input type=date> lies over the site's text field: a tap
  // opens the phone's picker, the chosen day is written back in the format
  // the field shows ("DD. MM. RRRR" or "DD.MM.RRRR"), the site's own field is
  // what the form sends.
  function nativeDates() {
    if (!matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('main input.hasDatepicker[type="text"]').forEach((input) => {
      if (input.dataset.baDate) return;
      input.dataset.baDate = '1';
      const spaced = /\.\s/.test(input.placeholder || '') || /\.\s\d/.test(input.value);
      const box = document.createElement('span');
      box.className = 'ba-date';
      input.before(box);
      box.append(input);
      const picker = document.createElement('input');
      picker.type = 'date';
      picker.className = 'ba-date-native';
      picker.tabIndex = -1;
      picker.setAttribute('aria-hidden', 'true');
      const sync = () => {
        const m = /(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/.exec(input.value);
        picker.value = m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : '';
      };
      sync();
      input.addEventListener('change', sync);
      picker.addEventListener('change', () => {
        const [y, mo, d] = picker.value.split('-');
        input.value = picker.value ? (spaced ? `${d}. ${mo}. ${y}` : `${d}.${mo}.${y}`) : '';
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      picker.addEventListener('click', () => { try { picker.showPicker(); } catch (e) { /* older browser */ } });
      box.append(picker);
    });
  }

  // ---- status icon labels ----------------------------------------------------
  let bubble = null;

  function hideBubble() {
    if (bubble) bubble.remove();
    bubble = null;
  }

  function iconLabels() {
    document.addEventListener('click', (event) => {
      const icon = event.target.closest && event.target.closest('main td .uf-icon[aria-label]');
      if (!icon || icon.closest('a, button, label') || !icon.getAttribute('aria-label').trim()) {
        hideBubble();
        return;
      }
      const same = bubble && bubble.dataset.for === icon.dataset.sysid && bubble.baIcon === icon;
      hideBubble();
      if (same) return;
      bubble = document.createElement('div');
      bubble.className = 'ba-tip';
      bubble.setAttribute('role', 'tooltip');
      bubble.dataset.for = icon.dataset.sysid || '';
      bubble.baIcon = icon;
      bubble.textContent = icon.getAttribute('aria-label').trim();
      document.body.append(bubble);
      const r = icon.getBoundingClientRect();
      const w = bubble.offsetWidth;
      const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2));
      bubble.style.left = `${left + window.scrollX}px`;
      bubble.style.top = `${r.bottom + window.scrollY + 6}px`;
    });
    window.addEventListener('scroll', hideBubble, { passive: true });
  }

  // ---- topic seats -----------------------------------------------------------
  const SEATS = /^(\d{1,3})\s*\/\s*(\d{1,3}|--?)$/;

  function seats() {
    if (!/\/student\/(zp_temata|temata_prihlasovani)\.pl/.test(location.pathname)) return;
    document.querySelectorAll('main table td').forEach((td) => {
      if (td.children.length || td.querySelector('.ba-seat')) return;
      const m = SEATS.exec(td.textContent.replace(/\u00a0/g, ' ').trim());
      if (!m) return;
      const taken = +m[1];
      const max = /\d/.test(m[2]) ? +m[2] : Infinity;
      const full = taken >= max;
      const chip = document.createElement('span');
      chip.className = 'ba-seat' + (full ? ' is-full' : ' is-free');
      chip.title = full ? t('seatFull') : t('seatFree');
      const word = document.createElement('span');
      word.className = 'ba-seat-word';
      word.textContent = chip.title;
      chip.append(parse(full ? ICON.lock : ICON.free), word, `${taken} / ${max === Infinity ? '∞' : max}`);
      td.replaceChildren(chip);
    });
  }

  // ---- classmates as cards ----------------------------------------------------
  function initials(name) {
    // UIS writes "Surname Given, Bc." - titles after the comma are dropped
    const words = name.split(',')[0].trim().split(/\s+/).filter((w) => /\p{L}/u.test(w));
    return ((words[1] || '').charAt(0) + (words[0] || '').charAt(0)).toLocaleUpperCase();
  }

  function classmates() {
    if (!/\/student\/spoluzaci\.pl/.test(location.pathname)) return;
    const table = document.querySelector('main table#tmtab_1');
    if (!table || table.classList.contains('ba-mates-src')) return;
    const rows = Array.from(table.tBodies[0] ? table.tBodies[0].rows : []);
    const people = rows.map((tr) => {
      const person = tr.querySelector('a[href*="clovek.pl?id="]');
      if (!person) return null;
      const cells = Array.from(tr.cells);
      const at = cells.indexOf(person.closest('td'));
      const mail = tr.querySelector('a[href*="nova_zprava.pl"]');
      return { person, info: cells[at + 1] && !cells[at + 1].querySelector('a') ? cells[at + 1].textContent.trim() : '', mail };
    });
    if (!people.length || people.includes(null) || people.length !== rows.length) return;
    const grid = document.createElement('div');
    grid.className = 'ba-mates';
    people.forEach(({ person, info, mail }) => {
      const card = document.createElement('div');
      card.className = 'ba-mate';
      const badge = document.createElement('span');
      badge.className = 'ba-mate-initials';
      badge.setAttribute('aria-hidden', 'true');
      badge.textContent = initials(person.textContent);
      const body = document.createElement('div');
      body.className = 'ba-mate-body';
      const name = person.cloneNode(true);
      name.className = 'ba-mate-name';
      body.append(name);
      if (info) {
        const small = document.createElement('small');
        small.textContent = info;
        body.append(small);
      }
      card.append(badge, body);
      if (mail) {
        const button = mail.cloneNode(false);
        button.className = 'ba-mate-mail';
        const label = (mail.querySelector('[aria-label]') || mail).getAttribute('aria-label') || '';
        button.title = label;
        button.setAttribute('aria-label', `${label}: ${name.textContent.trim()}`);
        button.append(parse(ICON.mail));
        card.append(button);
      }
      grid.append(card);
    });
    table.classList.add('ba-mates-src');
    table.after(grid);
    // the site's buttons (list with photos, mass e-mail) go above the cards
    const form = grid.parentElement.querySelector(':scope > form:has(input[type="submit"][name="email"])');
    if (form) {
      form.classList.add('ba-mates-actions');
      grid.before(form);
    }
  }

  // ---- thesis assignment sheet ----------------------------------------------
  function assignment() {
    if (!/\/student\/zobraz_zp\.pl/.test(location.pathname)) return;
    const logo = document.querySelector('main table img[src*="/img/loga/"]');
    if (!logo) return;
    let sheet = logo.closest('table');
    while (sheet.parentElement && sheet.parentElement.closest('main table')) sheet = sheet.parentElement.closest('main table');
    sheet.classList.add('ba-assign');
    logo.closest('td').classList.add('ba-assign-logo');
    sheet.querySelectorAll('big').forEach((big) => big.closest('td').classList.add('ba-assign-title'));
  }

  // ---- contact centre request as a thread ----------------------------------------
  const WHEN = /^\d{1,2}\.\s?\d{1,2}\.\s?\d{4}(\s+\d{1,2}:\d{2})?$/;

  function kcThread() {
    if (!/\/kc\/kc\.pl/.test(location.pathname)) return;
    // Hľadám riešenie: the knowledge-base search form as one card
    const ask = document.querySelector('main form input[name="_dotaz"]');
    if (ask) ask.form.classList.add('ba-kc-search');
    const request = document.querySelector('main .kc-input-wannabe');
    if (!request || request.closest('.ba-thread')) return;
    const side = document.querySelector('main table.kc-sidebar');
    const people = side ? Array.from(side.querySelectorAll('a[href*="clovek.pl"]')) : [];
    const dates = side ? Array.from(side.querySelectorAll('td')).map((td) => td.textContent.trim()).filter((v) => WHEN.test(v)) : [];
    const meta = (who, when) => {
      const line = document.createElement('div');
      line.className = 'ba-msg-meta';
      if (who) {
        const name = document.createElement('b');
        name.textContent = who.textContent.trim();
        line.append(name);
      }
      if (when) line.append(document.createTextNode(` · ${when}`));
      return line;
    };
    const thread = document.createElement('div');
    thread.className = 'ba-thread';
    request.before(thread);
    const mine = document.createElement('div');
    mine.className = 'ba-msg is-mine';
    mine.append(meta(people[0], dates[0]), request);
    thread.append(mine);
    const conclusion = document.querySelector('main .kc-query-conclusion');
    if (conclusion) {
      const reply = document.createElement('div');
      reply.className = 'ba-msg is-reply';
      const parts = Array.from(conclusion.children);
      const head = parts[0] && parts[0].querySelector('big') ? parts.shift() : null;
      const line = meta(people[1], dates.length > 1 ? dates[dates.length - 1] : '');
      if (head) {
        const label = document.createElement('span');
        label.className = 'ba-msg-label';
        label.textContent = head.textContent.trim();
        line.prepend(label);
      }
      const body = document.createElement('div');
      body.className = 'ba-msg-text';
      body.append(...parts);
      reply.append(line, body);
      conclusion.replaceWith(reply);
      thread.append(reply);
    }
  }

  // ---- empty tables ------------------------------------------------------
  function emptyTables() {
    document.querySelectorAll('main table').forEach((table) => {
      if (table.classList.contains('ba-empty')) return;
      const rows = table.tBodies.length === 1 ? table.tBodies[0].rows : null;
      if (!rows || rows.length !== 1 || rows[0].cells.length !== 1) return;
      const cell = rows[0].cells[0];
      if (cell.colSpan < 2 || cell.children.length || !cell.textContent.trim()) return;
      table.classList.add('ba-empty');
      cell.classList.add('ba-empty-cell');
      const text = document.createElement('span');
      text.textContent = cell.textContent.trim();
      cell.replaceChildren(parse(ICON.inbox), text);
    });
  }

  // ---- payment details ---------------------------------------------------
  function copyButton(value) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ba-copy';
    button.title = `${t('copy')}: ${value}`;
    button.setAttribute('aria-label', button.title);
    button.append(parse(ICON.copy));
    button.addEventListener('click', (event) => {
      event.preventDefault();
      navigator.clipboard.writeText(value).then(() => {
        button.classList.add('is-done');
        button.replaceChildren(parse(ICON.check));
        button.title = t('copied');
        setTimeout(() => {
          button.classList.remove('is-done');
          button.replaceChildren(parse(ICON.copy));
          button.title = `${t('copy')}: ${value}`;
        }, 1600);
      }).catch(() => {});
    });
    return button;
  }

  const IBAN = /\b([A-Z]{2}\d{2}(?: ?\d{4}){4,7})\b/;

  function payments() {
    if (!/\/(student|financovani)\/(financovani|objednavky)\.pl/.test(location.pathname)) return;
    document.querySelectorAll('main table').forEach((table) => {
      const ibanCells = Array.from(table.querySelectorAll('td')).filter((td) => IBAN.test(td.textContent));
      if (!ibanCells.length) return;
      ibanCells.forEach((td) => {
        if (td.querySelector('.ba-copy')) return;
        const iban = IBAN.exec(td.textContent)[1].replace(/\s+/g, '');
        td.classList.add('ba-copyable');
        td.append(copyButton(iban));
      });
      // variable symbols: cells that hold nothing but a 6-10 digit number
      table.querySelectorAll('td').forEach((td) => {
        if (td.children.length || td.querySelector('.ba-copy')) return;
        const text = td.textContent.trim();
        if (!/^\d{6,10}$/.test(text)) return;
        td.classList.add('ba-copyable');
        td.append(copyButton(text));
      });
    });
  }

  // ---- deadlines (Miesta odovzdania) ---------------------------------------
  const STAMP = /^(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4})\s+(\d{1,2}):(\d{2})$/;

  function deadlines() {
    if (!/\/student\/odevzdavarny\.pl/.test(location.pathname)) return;
    const now = Date.now();
    document.querySelectorAll('main table td').forEach((td) => {
      if (td.querySelector('.ba-left')) return;
      const m = STAMP.exec(td.textContent.replace(/\u00a0/g, ' ').trim());
      if (!m) return;
      const at = new Date(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]).getTime();
      const ms = at - now;
      if (ms <= 0) return;
      const hours = Math.floor(ms / 36e5);
      const days = Math.floor(ms / 864e5);
      const tag = document.createElement('span');
      tag.className = 'ba-left' + (hours < 72 ? ' is-near' : '');
      tag.append(parse(ICON.clock),
        hours < 24 ? (new Date(at).toDateString() === new Date().toDateString() ? t('leftToday') : t('leftHours', { n: hours }))
          : t('leftDays', { n: days }));
      td.append(tag);
    });
  }

  // ---- open course survey (Portál študenta) --------------------------------
  // The tile links to the survey list; that list and the survey's course
  // list are plain view pages (no state change), read once an hour.
  function surveys() {
    const tile = document.querySelector('main a.app-ikona[href*="vyplneni_ankety.pl"]');
    if (!tile || tile.querySelector('.ba-tile-badge')) return;
    const key = 'ba-survey:' + tile.getAttribute('href');
    const show = (n) => {
      if (!n) return;
      const badge = document.createElement('span');
      badge.className = 'ba-tile-badge';
      badge.append(parse(ICON.survey), t('surveyOpen', { n }));
      tile.append(badge);
    };
    try {
      const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (saved && Date.now() - saved.at < 36e5) { show(saved.n); return; }
    } catch (e) { /* no cache */ }
    const read = (url) => fetch(url, { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.text() : Promise.reject()))
      .then((html) => new DOMParser().parseFromString(html, 'text/html'));
    read(tile.href).then((doc) => {
      const open = doc.querySelector('main a[href*="anketa="]:not([href*="predmet="])');
      if (!open) return 0;
      return read(new URL(open.getAttribute('href'), tile.href).href)
        .then((list) => list.querySelectorAll('main a[href*="anketa="][href*="predmet="]').length);
    }).then((n) => {
      try { sessionStorage.setItem(key, JSON.stringify({ n, at: Date.now() })); } catch (e) { /* full */ }
      show(n);
    }).catch(() => {});
  }

  function run() {
    if (!themed()) return;
    editors();
    iconLabels();
    smileys();
    emptyTables();
    seats();
    classmates();
    assignment();
    kcThread();
    payments();
    deadlines();
    surveys();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  window.addEventListener('load', () => {
    if (!themed()) return;
    editors();
    // the site turns fields into datepickers in its own ready callbacks
    setTimeout(nativeDates, 300);
  });
})();
