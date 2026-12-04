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
    '5.2.4': {
      sk: {
        title: 'Čo je nové v BetterUis {version}',
        sub: 'Rozšírenie sa práve aktualizovalo. Tu je prehľad zmien.',
        ok: 'Rozumiem',
        all: 'Všetky zmeny',
        items: [
          ['Vyhľadávanie aplikácií', 'pole a zoznam návrhov v dizajne BetterUis, v tmavom aj svetlom režime.'],
          ['Na mobile', 'koniec stránky sa už neschová pod spodné záložky, nápovedy sú preč a tlačidlá „označiť ako prečítané“ sú vedľa seba.'],
          ['Rozvrh do PDF', 'na mobile sa týždeň zmestí na jednu stranu.'],
        ],
      },
      cz: {
        title: 'Co je nového v BetterUis {version}',
        sub: 'Rozšíření se právě aktualizovalo. Tady je přehled změn.',
        ok: 'Rozumím',
        all: 'Všechny změny',
        items: [
          ['Vyhledávání aplikací', 'pole a seznam návrhů v designu BetterUis, v tmavém i světlém režimu.'],
          ['Na mobilu', 'konec stránky se už neschová pod spodní záložky, nápovědy jsou pryč a tlačítka „označit jako přečtené“ jsou vedle sebe.'],
          ['Rozvrh do PDF', 'na mobilu se týden vejde na jednu stranu.'],
        ],
      },
      en: {
        title: "What's new in BetterUis {version}",
        sub: 'BetterUis was just updated. Here is what changed.',
        ok: 'Got it',
        all: 'All changes',
        items: [
          ['App search', 'the field and its suggestion list in the BetterUis look, dark and light.'],
          ['On a phone', 'the end of a page no longer hides under the bottom tabs, help notes are gone and the "mark as read" buttons sit side by side.'],
          ['Timetable PDF', 'on a phone the week fits on one page.'],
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
