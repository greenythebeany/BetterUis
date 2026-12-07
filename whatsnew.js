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
    '5.2.6': {
      sk: {
        title: 'Čo je nové v BetterUis {version}',
        sub: 'Rozšírenie sa práve aktualizovalo. Tu je prehľad zmien.',
        ok: 'Rozumiem',
        all: 'Všetky zmeny',
        items: [
          ['Načítanie na mobile', 'medzi stránkami sa namiesto prázdnej obrazovky ukáže kostra stránky v jej rozložení (Domov, Rozvrh, Portál, Záznamník, Dokumenty).'],
          ['Výveska', 'odstránený oznam z výveske naozaj zmizne.'],
          ['Stiahnuť', 'v mobilnom prehliadači má tlačidlo Stiahnuť pri dokumentoch rovnaký vzhľad ako Zobraziť.'],
          ['Tlač rozvrhu', 'na počítači sa rozvrh vytlačí na celú šírku listu a na jednu stranu.'],
          ['Prihlásenie', 'automatické vyplnenie hesla vo Firefoxe už neprepíše tlačidlo „Prihlásiť sa“ a vyplnené polia majú farby témy.'],
        ],
      },
      cz: {
        title: 'Co je nového v BetterUis {version}',
        sub: 'Rozšíření se právě aktualizovalo. Tady je přehled změn.',
        ok: 'Rozumím',
        all: 'Všechny změny',
        items: [
          ['Načítání na mobilu', 'mezi stránkami se místo prázdné obrazovky ukáže kostra stránky v jejím rozložení (Domů, Rozvrh, Portál, Záznamník, Dokumenty).'],
          ['Nástěnka', 'odstraněný oznam z nástěnky opravdu zmizí.'],
          ['Stáhnout', 'v mobilním prohlížeči má tlačítko Stáhnout u dokumentů stejný vzhled jako Zobrazit.'],
          ['Tisk rozvrhu', 'na počítači se rozvrh vytiskne na celou šířku listu a na jednu stranu.'],
          ['Přihlášení', 'automatické vyplnění hesla ve Firefoxu už nepřepíše tlačítko „Přihlásit se“ a vyplněná pole mají barvy motivu.'],
        ],
      },
      en: {
        title: "What's new in BetterUis {version}",
        sub: 'BetterUis was just updated. Here is what changed.',
        ok: 'Got it',
        all: 'All changes',
        items: [
          ['Loading on a phone', "between pages a skeleton in the page's own layout shows instead of an empty screen (Home, Timetable, Portal, Notes, Documents)."],
          ['Notice board', 'a removed notice now actually disappears.'],
          ['Download', "in a phone browser the documents' Download button matches View."],
          ['Timetable print', 'on a computer the timetable prints across the whole sheet, on one page.'],
          ['Sign-in', "Firefox's password autofill no longer overwrites the sign-in button, and filled fields keep the theme's colours."],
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
