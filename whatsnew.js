// "What's new" after an update. The background script notes the new
// version when the browser updates BetterUis (store installs included,
// see background.js); the next UIS page shows these notes once, in the
// page's language, then forgets the note. A fresh install shows nothing.
(function () {
  'use strict';

  const RELEASES = 'https://github.com/greenythebeany/BetterUis/releases';

  // [lead, text] per item; only the newest version needs notes - an update
  // that skips versions shows the one it lands on
  const NOTES = {
    '5.2.2': {
      sk: {
        title: 'Čo je nové v BetterUis {version}',
        sub: 'Rozšírenie sa práve aktualizovalo. Tu je prehľad zmien.',
        ok: 'Rozumiem',
        all: 'Všetky zmeny',
        items: [
          ['Nový vzhľad na mobile', 'horná lišta, spodné záložky s plynulým prechodom a bočné menu s fotkou, jazykmi a nastaveniami.'],
          ['Prihlásenie na mobile', 'logo UIS, nadpis nad formulárom a nápoveda zbalená pod ním.'],
          ['Pošta', 'jeden panel s obnovením a radením, zoznam správ zarovnaný s priečinkami.'],
          ['Dokumenty', 'karty s predmetom, autorom a dátumom, tlačidlá Zobraziť a stiahnuť, obnovenie pri stránkovaní.'],
          ['Rozvrh', 'kompaktné tlačidlá Kalendár, PDF a Tlač.'],
          ['Opravy', 'stránka na mobile sa už neorezáva a spodná lišta drží na mieste.'],
          ['Toto okno', 'po každej aktualizácii ukáže, čo je nové.'],
        ],
      },
      cz: {
        title: 'Co je nového v BetterUis {version}',
        sub: 'Rozšíření se právě aktualizovalo. Tady je přehled změn.',
        ok: 'Rozumím',
        all: 'Všechny změny',
        items: [
          ['Nový vzhled na mobilu', 'horní lišta, spodní záložky s plynulým přechodem a boční menu s fotkou, jazyky a nastavením.'],
          ['Přihlášení na mobilu', 'logo UIS, nadpis nad formulářem a nápověda sbalená pod ním.'],
          ['Pošta', 'jeden panel s obnovením a řazením, seznam zpráv zarovnaný se složkami.'],
          ['Dokumenty', 'karty s předmětem, autorem a datem, tlačítka Zobrazit a stáhnout, obnovení u stránkování.'],
          ['Rozvrh', 'kompaktní tlačítka Kalendář, PDF a Tisk.'],
          ['Opravy', 'stránka na mobilu se už neořezává a spodní lišta drží na místě.'],
          ['Toto okno', 'po každé aktualizaci ukáže, co je nového.'],
        ],
      },
      en: {
        title: "What's new in BetterUis {version}",
        sub: 'BetterUis was just updated. Here is what changed.',
        ok: 'Got it',
        all: 'All changes',
        items: [
          ['New phone layout', 'a top bar, bottom tabs that slide between pages, and a side menu with your photo, languages and settings.'],
          ['Phone sign-in', 'the UIS logo, a title over the form and the help note folded under it.'],
          ['Mail', 'one toolbar with refresh and sorting, the message list lined up with the folders.'],
          ['Documents', 'cards with the subject, author and date, View and download buttons, refresh next to the pages.'],
          ['Timetable', 'compact Calendar, PDF and Print buttons.'],
          ['Fixes', 'pages on phones no longer get cut off and the bottom bar stays in place.'],
          ['This window', "shows what's new after every update."],
        ],
      },
    },
  };

  const KEY = 'whatsNew';

  function lang() {
    const m = /[?;&]lang=(sk|cz|en)\b/.exec(location.search) || /^(sk|cz|cs|en)/.exec(document.documentElement.lang || '');
    const l = m ? m[1] : 'sk';
    return l === 'cs' ? 'cz' : l;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function show(version, t) {
    const back = el('div', 'ba-whatsnew');
    back.setAttribute('role', 'dialog');
    back.setAttribute('aria-modal', 'true');
    back.setAttribute('aria-labelledby', 'ba-whatsnew-title');
    const card = el('div', 'ba-whatsnew-card');
    const badge = el('span', 'ba-whatsnew-badge', 'v' + version);
    const title = el('h2', 'ba-whatsnew-title', t.title.replace('{version}', version));
    title.id = 'ba-whatsnew-title';
    const list = el('ul', 'ba-whatsnew-list');
    t.items.forEach(([lead, text]) => {
      const li = el('li', '');
      li.append(el('strong', '', lead), document.createTextNode(' ' + text));
      list.append(li);
    });
    const actions = el('div', 'ba-whatsnew-actions');
    const all = el('a', 'ba-whatsnew-all', t.all);
    all.href = `${RELEASES}/tag/v${version}`;
    all.target = '_blank';
    all.rel = 'noopener';
    const ok = el('button', 'ba-whatsnew-ok', t.ok);
    ok.type = 'button';
    actions.append(all, ok);
    card.append(badge, title, el('p', 'ba-whatsnew-sub', t.sub), list, actions);
    back.append(card);

    const close = () => {
      chrome.storage.local.remove(KEY);
      back.classList.add('is-closing');
      setTimeout(() => back.remove(), 200);
      document.removeEventListener('keydown', onKey);
    };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    ok.addEventListener('click', close);
    back.addEventListener('click', (e) => { if (e.target === back) close(); });
    document.addEventListener('keydown', onKey);
    document.body.append(back);
    ok.focus({ preventScroll: true });
  }

  chrome.storage.local.get(KEY).then((data) => {
    const version = data && data[KEY];
    if (!version) return;
    const notes = NOTES[version];
    if (!notes) {
      chrome.storage.local.remove(KEY);
      return;
    }
    if (document.querySelector('.ba-whatsnew')) return;
    show(version, notes[lang()] || notes.sk);
  }).catch(() => {});
})();
