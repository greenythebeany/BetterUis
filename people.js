// "Ľudia na STU" (lide/index.pl, lide/clovek.pl). Read from the page's markup,
// not its wording, so it works in every UIS language:
//  - search page: the name field and its button become one search bar, the
//    two checkbox columns (workplaces, kinds of people) become cards of
//    clickable labels
//  - profile: photo + name + "Label: value" lines become a profile card;
//    the groups under it (study, positions) become blocks in that card
//  - contacts tab: "Label: | value" rows become a list of labelled rows
// The name suggestions panel (UISSuggest) is styled in style.css, on every
// page that has one.
(function () {
  'use strict';

  const main = document.querySelector('.mainpage');
  if (!main) return;
  const i18n = window.BetterAisI18n;
  let t = i18n ? i18n.translator(i18n.resolve('auto')) : (key) => key;

  const text = (node) => node.textContent.replace(/\s+/g, ' ').trim();
  const blank = (node) => !text(node).replace(/ /g, '').trim() && !node.querySelector('img, table, input');

  function el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  // UIS shows the same stock photo for everyone without one, one per
  // gender; swap it for a drawn bust in the accent colour
  const STOCK_PHOTOS = { 72516: 'male', 4909: 'female' };

  const BUST_BODY =
    '<path class="ba-av-cloth" d="M18 240c2-34 26-54 64-62 4 12 10 20 18 20s14-8 18-20c38 8 62 28 64 62z"/>';
  const BUST_NECK =
    '<path class="ba-av-skin" d="M84 146v32c4 13 10 20 16 20s12-7 16-20v-32z"/>' +
    '<path class="ba-av-shade" d="M84 150c5 9 10 13 16 13s11-4 16-13v12c-5 6-10 9-16 9s-11-3-16-9z"/>';
  const BUST_FACE =
    '<path class="ba-av-skin" d="M100 56c24 0 38 18 38 48 0 34-17 54-38 54s-38-20-38-54c0-30 14-48 38-48z"/>';

  const BUST = {
    male:
      BUST_BODY + BUST_NECK +
      '<ellipse class="ba-av-skin" cx="63" cy="108" rx="7" ry="11"/>' +
      '<ellipse class="ba-av-skin" cx="137" cy="108" rx="7" ry="11"/>' +
      BUST_FACE +
      '<path class="ba-av-hair" d="M61 106c-5-34 11-60 41-60 27 0 43 19 38 56-2-9-5-16-9-20-13 7-35 9-53 3-9 4-14 11-17 21z"/>',
    female:
      '<path class="ba-av-hair" d="M100 44c32 0 49 24 48 60-1 30 2 56 16 80-14 10-36 10-50 0h-28c-14 10-36 10-50 0 14-24 17-50 16-80-1-36 16-60 48-60z"/>' +
      BUST_BODY +
      '<path class="ba-av-hair" d="M52 120c1 24-2 46-14 66 10 7 24 9 36 5 4-20 4-42 0-64z"/>' +
      '<path class="ba-av-hair" d="M148 120c-1 24 2 46 14 66-10 7-24 9-36 5-4-20-4-42 0-64z"/>' +
      BUST_NECK + BUST_FACE +
      '<path class="ba-av-hair" d="M61 110c-4-34 12-56 40-56 25 0 40 18 38 46-8-14-22-24-42-26-8 14-20 27-36 36z"/>',
  };

  function stockKind(img) {
    const m = /[?;&]id=(\d+)/.exec(img.getAttribute('src') || '');
    return m ? STOCK_PHOTOS[m[1]] : undefined;
  }

  function stockAvatar(img, kind) {
    const avatar = el('span', 'ba-avatar');
    avatar.setAttribute('role', 'img');
    if (img.alt) avatar.setAttribute('aria-label', img.alt);
    avatar.innerHTML = '<svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + BUST[kind] + '</svg>';
    const w = img.getAttribute('width');
    if (w && !img.closest('.ba-person-photo')) avatar.style.width = w + 'px';
    img.replaceWith(avatar);
  }

  function stockPhotos() {
    main.querySelectorAll('img[src*="foto.pl"]').forEach((img) => {
      const kind = stockKind(img);
      if (kind) stockAvatar(img, kind);
    });
  }

  // ---- search page ----------------------------------------------------------
  // A checkbox is followed by "&nbsp;Label" and a <br>: wrap both in a label.
  function labelled(input) {
    const label = el('label', 'ba-check');
    input.before(label);
    label.append(input);
    let next = label.nextSibling;
    while (next && !(next.nodeType === 1 && (next.tagName === 'BR' || next.tagName === 'INPUT'))) {
      const move = next;
      next = next.nextSibling;
      label.append(move);
    }
    if (next && next.tagName === 'BR') next.remove();
    const span = el('span', 'ba-check-text', text(label));
    Array.from(label.childNodes).forEach((n) => { if (n !== input) n.remove(); });
    label.append(span);
    return label;
  }

  function searchPage() {
    const input = main.querySelector('form input.uisSearchInput');
    if (!input || input.form.hasAttribute('data-ba-people')) return;
    const form = input.form;
    form.setAttribute('data-ba-people', '');
    form.classList.add('ba-people-search');

    // the prompt is a bare text node before the field
    let prompt = input.previousSibling;
    while (prompt && prompt.nodeType === 3 && !prompt.textContent.trim()) prompt = prompt.previousSibling;
    const bar = el('div', 'ba-search-bar');
    if (prompt && prompt.nodeType === 3) {
      const label = el('label', 'ba-search-label', prompt.textContent.replace(/ /g, ' ').trim());
      label.htmlFor = input.id;
      prompt.replaceWith(label);
      label.after(bar);
    } else {
      input.before(bar);
    }
    const button = form.querySelector('input.uisSearchButton, input[type="submit"]');
    // the inline UISSuggest setup script stays where it was
    bar.append(input);
    if (button) bar.append(button);
    Array.from(form.childNodes).forEach((n) => {
      if (n.nodeType === 3 && !n.textContent.replace(/ /g, ' ').trim()) n.remove();
    });

    const table = form.querySelector('table');
    if (!table) return;
    const columns = Array.from(table.querySelectorAll(':scope > tbody > tr > td'))
      .filter((td) => td.querySelector('input[type="checkbox"]'));
    if (!columns.length) return;
    const filters = el('div', 'ba-people-filters');
    const titles = [t('peopleUnits'), t('peopleGroups')];
    columns.forEach((td, index) => {
      const card = el('fieldset', 'ba-people-filter');
      if (columns.length === 2) card.append(el('legend', 'ba-people-filter-title', titles[index]));
      const list = el('div', 'ba-check-list');
      Array.from(td.querySelectorAll('input[type="checkbox"]')).forEach((box) => list.append(labelled(box)));
      card.append(list);
      filters.append(card);
    });
    table.replaceWith(filters);
  }

  // ---- profile --------------------------------------------------------------
  // "Label: value" in one cell -> [label, value nodes]; null when there's no
  // colon before the first link/element
  function splitFact(cell) {
    const first = cell.firstChild;
    const head = first && first.nodeType === 3 ? first.textContent : '';
    const at = head.indexOf(':');
    if (at < 1) return null;
    const label = head.slice(0, at).replace(/ /g, ' ').trim();
    const rest = head.slice(at + 1).replace(/^[\s ]+/, '');
    const value = el('span', 'ba-fact-value');
    if (rest) value.append(rest);
    Array.from(cell.childNodes).slice(1).forEach((n) => value.append(n));
    return [label, value];
  }

  function factRow(label, value) {
    const row = el('div', 'ba-fact');
    row.append(el('span', 'ba-fact-label', label), value);
    return row;
  }

  function profile() {
    const photo = main.querySelector(':scope > table img[src*="foto.pl"]');
    const outer = photo && photo.closest('main > table');
    if (!outer || outer.hasAttribute('data-ba-people')) return;
    const inner = outer.querySelector('td table');
    if (!inner) return;
    outer.setAttribute('data-ba-people', '');

    const card = el('section', 'ba-person');
    const pic = el('div', 'ba-person-photo');
    photo.removeAttribute('width');
    photo.removeAttribute('height');
    pic.append(photo);
    const body = el('div', 'ba-person-body');
    card.append(pic, body);

    // rows split into groups at the blank spacer rows
    const groups = [[]];
    Array.from(inner.querySelectorAll(':scope > tbody > tr > td')).forEach((td) => {
      if (blank(td)) {
        if (groups[groups.length - 1].length) groups.push([]);
      } else {
        groups[groups.length - 1].push(td);
      }
    });

    groups.filter((g) => g.length).forEach((cells, index) => {
      if (index === 0) {
        const facts = el('div', 'ba-person-facts');
        cells.forEach((td, i) => {
          if (i === 0) {
            const head = el('div', 'ba-person-head');
            head.append(el('h2', 'ba-person-name', text(td)));
            body.append(head);
            return;
          }
          const fact = splitFact(td);
          if (fact) facts.append(factRow(fact[0], fact[1]));
          else facts.append(el('div', 'ba-person-line', text(td)));
        });
        if (facts.children.length) body.append(facts);
        return;
      }
      const block = el('div', 'ba-person-block');
      cells.forEach((td, i) => {
        const line = el('div', i === 0 && td.querySelector('b') ? 'ba-person-block-title' : 'ba-person-line');
        Array.from(td.childNodes).forEach((n) => line.append(n));
        if (line.className === 'ba-person-block-title') line.textContent = text(line).replace(/ /g, ' ');
        block.append(line);
      });
      body.append(block);
    });

    const kind = stockKind(photo);
    if (kind) stockAvatar(photo, kind);
    outer.replaceWith(card);
    personActions(card);
  }

  // the vCard / add-to-contacts row (under the Kontakty tab) -> icon buttons
  // in the card's top-right corner, labelled on hover
  function personActions(card) {
    const head = card.querySelector('.ba-person-head');
    const row = main.querySelector('.rada-ikon[data-rada^="clovek"]');
    if (!head || !row) return;
    const actions = el('div', 'ba-person-actions');
    row.querySelectorAll('a.app-ikona').forEach((link) => {
      const label = link.querySelector('.app-ikona-text');
      const name = label ? text(label) : '';
      if (label) label.remove();
      link.className = 'ba-person-action';
      if (name) {
        link.setAttribute('data-ba-tip', name);
        link.setAttribute('aria-label', name);
      }
      link.querySelectorAll('[title]').forEach((n) => n.removeAttribute('title'));
      actions.append(link);
    });
    if (!actions.children.length) return;
    head.append(actions);
    const wrap = row.parentElement;
    row.remove();
    if (wrap && wrap !== main && !wrap.children.length && !text(wrap)) wrap.remove();
  }

  // ORCID's own iD mark, sharp at any size (the site serves a 16px PNG)
  const ORCID_ICON =
    '<svg class="ba-orcid" viewBox="0 0 256 256" aria-hidden="true">' +
    '<circle cx="128" cy="128" r="128" fill="#A6CE39"/>' +
    '<g fill="#fff"><circle cx="78.6" cy="56.7" r="10.1"/><rect x="70.9" y="79.1" width="15.4" height="107.2"/>' +
    '<path fill-rule="evenodd" d="M108.9 79.1h42c40 0 56.6 30 56.6 53.6 0 25.6-20 53.6-56 53.6h-42.6zm15.3 13.9v79.3h24c34 0 43.4-25 43.4-39.7 0-23.8-15.2-39.6-43-39.6z"/></g></svg>';

  function orcidIcons(root) {
    root.querySelectorAll('img[src*="orcid.org"]').forEach((img) => {
      img.replaceWith(window.BetterAisDom.parseMarkup(ORCID_ICON));
    });
  }

  // contacts tab: rows of "Label:" | value, plus full-width notes
  function contacts() {
    Array.from(main.querySelectorAll(':scope > table:not([data-ba-people]):not(.portal_menu)')).forEach((table) => {
      const rows = Array.from(table.querySelectorAll(':scope > tbody > tr'));
      const pairs = rows.filter((tr) => tr.cells.length === 2 && /:\s*$/.test(text(tr.cells[0])));
      if (!pairs.length) {
        // a notes-only table ("forwards mail elsewhere")
        if (rows.length && rows.every((tr) => tr.cells.length === 1)) {
          const notes = el('div', 'ba-person-notes');
          rows.forEach((tr) => { if (!blank(tr.cells[0])) notes.append(el('p', 'ba-person-note', text(tr.cells[0]))); });
          if (notes.children.length) {
            table.setAttribute('data-ba-people', '');
            table.replaceWith(notes);
          }
        }
        return;
      }
      table.setAttribute('data-ba-people', '');
      const list = el('section', 'ba-person-contacts');
      rows.forEach((tr) => {
        const cells = Array.from(tr.cells);
        if (cells.length === 1 || (cells.length === 2 && cells[0].colSpan > 1)) {
          if (!blank(cells[0])) list.append(el('p', 'ba-person-note', text(cells[0])));
          return;
        }
        if (cells.length !== 2) return;
        const label = text(cells[0]).replace(/:\s*$/, '');
        const value = el('div', 'ba-fact-value');
        Array.from(cells[1].childNodes).forEach((n) => value.append(n));
        orcidIcons(value);
        const row = factRow(label, value);
        if (value.querySelector('table')) row.classList.add('is-wide');
        list.append(row);
      });
      table.replaceWith(list);
    });
  }

  function run() {
    searchPage();
    profile();
    stockPhotos();
    contacts();
  }

  run();
  if (i18n && window.chrome && chrome.storage) {
    chrome.storage.local.get('uiLanguage', (data) => {
      t = i18n.translator(i18n.resolve((data && data.uiLanguage) || 'auto'));
      main.querySelectorAll('.ba-people-filter-title').forEach((legend, index) => {
        legend.textContent = t(index === 0 ? 'peopleUnits' : 'peopleGroups');
      });
    });
  }
})();
