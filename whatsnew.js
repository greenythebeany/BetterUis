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
    '7.0.0': {
      sk: {
        title: 'Čo je nové v BetterUis {version}',
        sub: 'Rozšírenie sa práve aktualizovalo. Tu je prehľad zmien.',
        ok: 'Rozumiem',
        all: 'Všetky zmeny',
        items: [
          ['Tabuľky', 'text v bunke sa už neprekrýva so susedným stĺpcom; sylabus a štatistiky sa zmestia na mobil.'],
          ['Zaškrtávačky', 'vo vyhľadávaní, projektoch, publikáciách a katalógu predmetov ostane políčko pri svojom názve.'],
          ['Tmavý režim', 'čitateľnejšie upozornenia na úvodnej stránke, dlaždice fakúlt aj graf štatistík.'],
          ['Viac škôl', 'BetterUis funguje na UIS všetkých deviatich škôl, každá so svojím logom a farbou.'],
          ['Farba školy', 'prvá farba v nastaveniach je farba tvojej školy; vlastnú si vyberieš ako doteraz.'],
          ['Stavy nielen farbou', 'zamietnuté, schválené či vypnuté upozornenia majú aj vlastnú ikonu.'],
          ['iPhone a iPad', 'systémové písmo, jemnejšie tiene a lišta v štýle iOS; iPad dostane mobilné rozloženie.'],
          ['Pôvodné ikony', 'ikony UIS sedia vo všetkých kartách, zoznamoch aj tlačidlách.'],
          ['Pošta', 'otvorená správa má vlastnú kartu: predmet, odosielateľ a text prehľadne, tlačidlá v jednom riadku.'],
          ['Ľudia', 'kto nemá fotku, má namiesto sivej predvolenej fotky nakreslenú postavu vo farbe školy – v profile, zoznamoch aj v hlavičke.'],
          ['Vianoce', 'sviatočný pozdrav UIS na úvodnej stránke má novú kartu s vlastným stromčekom a padajú vločky (vypneš ich prepínačom Animácie).'],
        ],
      },
      cz: {
        title: 'Co je nového v BetterUis {version}',
        sub: 'Rozšíření se právě aktualizovalo. Tady je přehled změn.',
        ok: 'Rozumím',
        all: 'Všechny změny',
        items: [
          ['Tabulky', 'text v buňce se už nepřekrývá se sousedním sloupcem; sylabus a statistiky se vejdou na mobil.'],
          ['Zaškrtávátka', 've vyhledávání, projektech, publikacích a katalogu předmětů zůstane políčko u svého názvu.'],
          ['Tmavý režim', 'čitelnější upozornění na úvodní stránce, dlaždice fakult i graf statistik.'],
          ['Více škol', 'BetterUis funguje na UIS všech devíti škol, každá se svým logem a barvou.'],
          ['Barva školy', 'první barva v nastavení je barva tvé školy; vlastní si vybereš jako dosud.'],
          ['Stavy nejen barvou', 'zamítnuté, schválené či vypnuté upozornění mají i vlastní ikonu.'],
          ['iPhone a iPad', 'systémové písmo, jemnější stíny a lišta ve stylu iOS; iPad dostane mobilní rozložení.'],
          ['Původní ikony', 'ikony UIS sedí ve všech kartách, seznamech i tlačítkách.'],
          ['Pošta', 'otevřená zpráva má vlastní kartu: předmět, odesílatel a text přehledně, tlačítka v jednom řádku.'],
          ['Lidé', 'kdo nemá fotku, má místo šedé výchozí fotky nakreslenou postavu v barvě školy – v profilu, seznamech i v hlavičce.'],
          ['Vánoce', 'sváteční přání UIS na úvodní stránce má novou kartu s vlastním stromečkem a padají vločky (vypneš je přepínačem Animace).'],
        ],
      },
      en: {
        title: "What's new in BetterUis {version}",
        sub: 'BetterUis was just updated. Here is what changed.',
        ok: 'Got it',
        all: 'All changes',
        items: [
          ['Tables', 'cell text no longer runs into the next column; the syllabus and statistics fit on a phone.'],
          ['Checkboxes', 'in search, projects, publications and the course catalogue each box stays next to its label.'],
          ['Dark mode', 'easier to read notices on the home page, faculty tiles and the statistics chart.'],
          ['More schools', 'BetterUis works on the UIS of all nine schools, each with its own logo and colour.'],
          ['School colour', "the first colour in the settings is your school's; pick your own as before."],
          ['States not by colour alone', 'rejected, approved or muted notifications get their own icon too.'],
          ['iPhone and iPad', 'system font, softer shadows and an iOS-style tab bar; iPad gets the phone layout.'],
          ['Original icons', 'UIS icons fit in every card, list and button.'],
          ['Mail', 'an open message gets its own card: subject, sender and text laid out clearly, actions in one row.'],
          ['People', 'anyone without a photo gets a drawn figure in the school colour instead of the grey stock photo – on profiles, in lists and in the header.'],
          ['Christmas', "UIS's holiday greeting on the home page gets a new card with its own tree, and snow falls (turn it off with the Animations switch)."],
        ],
      },
    },
    '5.3.0': {
      sk: {
        title: 'Čo je nové v BetterUis {version}',
        sub: 'Rozšírenie sa práve aktualizovalo. Tu je prehľad zmien.',
        ok: 'Rozumiem',
        all: 'Všetky zmeny',
        items: [
          ['Načítanie na mobile', 'kostra stránky v jej rozložení funguje aj s odmietnutými cookies.'],
          ['Harmonogram na mobile', 'akademický rok ako časová os: udalosti s dátumami, dnešok a čo práve prebieha.'],
          ['Kontaktné centrum a Úložisko', 'ikony stavov, legenda a prepínače stĺpcov v dizajne BetterUis.'],
        ],
      },
      cz: {
        title: 'Co je nového v BetterUis {version}',
        sub: 'Rozšíření se právě aktualizovalo. Tady je přehled změn.',
        ok: 'Rozumím',
        all: 'Všechny změny',
        items: [
          ['Načítání na mobilu', 'kostra stránky v jejím rozložení funguje i s odmítnutými cookies.'],
          ['Harmonogram na mobilu', 'akademický rok jako časová osa: události s daty, dnešek a co právě probíhá.'],
          ['Kontaktní centrum a Úložiště', 'ikony stavů, legenda a přepínače sloupců v designu BetterUis.'],
        ],
      },
      en: {
        title: "What's new in BetterUis {version}",
        sub: 'BetterUis was just updated. Here is what changed.',
        ok: 'Got it',
        all: 'All changes',
        items: [
          ['Loading on a phone', "the skeleton in the page's own layout also works with cookies declined."],
          ['Term schedule on a phone', 'the academic year as a timeline: events with dates, today and what is ongoing.'],
          ['Contact centre and Storage', 'status icons, legend and column switches in the BetterUis look.'],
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
