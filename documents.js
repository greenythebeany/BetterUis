// Document server, one document (dok_server/dokumenty_cteni.pl): the
// attachment line "name.pdf [ <icon> dokument PDF, 119,71 KiB]" becomes the
// file icon (large), the name and the size in MB. Read from the markup -
// the icon span and the "<number> <unit>" at the end - so it works in every
// UIS language. The card itself is styled in style.css.
(function () {
  'use strict';

  const UNITS = { b: 1, kib: 1024, kb: 1000, mib: 1048576, mb: 1e6, gib: 1073741824, gb: 1e9 };

  function megabytes(text) {
    const m = /(\d{1,3}(?:[\s\u00a0]\d{3})+(?:[.,]\d+)?|\d+(?:[.,]\d+)?)\s*(GiB|MiB|KiB|GB|MB|kB|KB|B)\b/.exec(text);
    if (!m) return '';
    let number = m[1].replace(/[\s\u00a0]/g, '');
    number = number.replace(',', '.');
    const bytes = parseFloat(number) * UNITS[m[2].toLowerCase()];
    if (!isFinite(bytes)) return '';
    const mb = Math.max(bytes / 1048576, 0.01);
    const lang = document.documentElement.lang || 'sk';
    const digits = mb < 10 ? 2 : 1;
    return new Intl.NumberFormat(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(mb) + ' MB';
  }

  function attachment(cell) {
    if (cell.querySelector('.ba-attachment')) return;
    const icon = cell.querySelector('.uf-icon');
    if (!icon) return;
    // everything before the icon is "name [", everything after it up to the
    // button is "type, size]"
    const before = [];
    const after = [];
    let seen = false;
    Array.from(cell.childNodes).forEach((n) => {
      if (n === icon) { seen = true; return; }
      if (n.nodeType === 1 && (n.matches('input, button') || n.querySelector('input, button'))) return;
      (seen ? after : before).push(n);
    });
    const nameText = before.map((n) => n.textContent).join('').replace(/\s*\[\s*$/, '').trim();
    const size = megabytes(after.map((n) => n.textContent).join(''));
    const nameLink = before.find((n) => n.nodeType === 1 && n.tagName === 'A');

    const row = document.createElement('div');
    row.className = 'ba-attachment';
    icon.classList.add('ba-attachment-icon');
    const name = document.createElement('span');
    name.className = 'ba-attachment-name';
    if (nameLink) {
      nameLink.textContent = nameText;
      name.append(nameLink);
    } else {
      name.textContent = nameText;
    }
    row.append(icon, name);
    if (size) {
      const sizeEl = document.createElement('span');
      sizeEl.className = 'ba-attachment-size';
      sizeEl.textContent = size;
      row.append(sizeEl);
    }
    before.concat(after).forEach((n) => n.remove());
    cell.prepend(row);
  }

  // Tabler "download" (outline)
  const DOWNLOAD_ICON =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"/><path d="M7 11l5 5l5 -5"/><path d="M12 4l0 12"/></svg>';

  // <input type=submit> can't hold an icon: same name and value on a <button>
  function downloadButton(input) {
    const button = document.createElement('button');
    button.type = 'submit';
    button.name = input.name;
    button.value = input.value;
    button.className = 'ba-download-btn';
    button.append(window.BetterAisDom.parseMarkup(DOWNLOAD_ICON), input.value.replace(/ /g, ' '));
    input.replaceWith(button);
  }

  document.querySelectorAll('form[action$="dokumenty_cteni.pl"] td').forEach((td) => {
    if (td.querySelector(':scope > .uf-icon')) attachment(td);
  });
  document.querySelectorAll('form[action$="dokumenty_cteni.pl"] input[type="submit"][name="download"]').forEach(downloadButton);
})();
