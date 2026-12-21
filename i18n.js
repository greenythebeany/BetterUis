// Strings for BetterAis's own UI (popup + things injected into UIS pages).
// UIS's own content stays in whatever language the site is set to - this
// only covers text the extension itself adds. Loaded as a plain script by
// popup.html and listed before timetable.js in the manifest, so both see
// the same global.
(function (global) {
  'use strict';

  const LANGUAGES = ['sk', 'cs', 'en'];
  const FALLBACK = 'en';

  const STRINGS = {
    en: {
      brandSub: 'for UIS',
      theme: 'Theme',
      dark: 'Dark',
      light: 'Light',
      scheduleLabel: 'Dark mode on a schedule',
      scheduleFrom: 'From',
      scheduleTo: 'To',
      scheduleHint: 'Dark from {start} to {end}, light otherwise. Now: {now}.',
      scheduleSame: 'Start and end are the same - dark mode never turns on.',
      accent: 'Accent color',
      accentSchool: "The school's own colour",
      presets: 'Preset themes',
      presetNone: 'None',
      language: 'Language',
      languageAuto: 'Auto',
      reload: 'Apply & reload page',
      footer: 'applies instantly — no flash on reload',
      iconReport: 'Copy missing icons (for the developer)',
      iconReportCopied: 'Copied – icon names and page path only, no personal data',
      iconReportNone: 'All icons on this page are already redrawn',
      iconReportNoPage: 'Open a UIS page first',
      icsButton: 'Export to calendar (.ics)',
      icsLoading: 'Loading timetable…',
      icsEmpty: 'No events found in the timetable.',
      icsDone: 'Done - {count} events. Open the file in Google, Apple or Outlook calendar.',
      icsError: 'Export failed ({error}).',
      pdfButton: 'Export PDF',
      printButton: 'Print',
      icsShort: 'Calendar',
      pdfShort: 'PDF',
      printShort: 'Print',
      pdfHint: 'Choose "Save as PDF" as the destination.',
      pdfFileName: 'Timetable',
      icsCalendarName: 'UIS timetable',
      credits: 'Credits & licenses',
      uiStyle: 'Style',
      uiStyleDefault: 'Default',
      motionLabel: 'Animations',
      motionHint: 'Plays animations even when Windows has them turned off.',
      pfpLabel: 'Profile photo in the header',
      pfpShort: 'Profile photo',
      brandAisLabel: 'Back to AIS',
      brandAisHint: 'Shows the old AIS name in the header logo instead of UIS.',
      originalIconsLabel: 'Original UIS icons',
      originalIconsHint: 'Keeps the site\'s own coloured icons instead of the BetterUis set. The page reloads.',
      nothingUnlocked: 'Nothing style unlocked',
      nothingLocked: 'Nothing style hidden',
      accentLocked: 'The Nothing style always uses its own red accent.',
      updateAvailable: 'Version {version} is available',
      updateHint: 'Download it from GitHub and replace your BetterUis folder.',
      updateAction: 'Download',
      ttAccentLabel: 'Timetable in the accent color',
      ttAccentHint: 'Lectures and exercises in shades of the accent instead of green and blue.',
      signIn: 'Log in',
      nameDay: 'Name day',
      courseFolder: 'Course folder',
      peopleUnits: 'Workplaces',
      peopleGroups: 'Who to search',
      pickSearch: 'Search…',
      pickNone: 'Nothing found',
      treeSearch: 'Find in the tree…',
      treeNew: '{n} new',
      treeFresh: 'New',
      ticksAll: 'All',
      ticksNone: 'None',
      ticksEvery: 'All selected ({n})',
      ticksSome: '{n} of {all} selected',
      studyPick: 'Study',
      docsAll: 'Select all',
      pickMore: 'Showing {n} of {total} – type more to narrow it down',
      copy: 'Copy',
      copied: 'Copied',
      leftDays: '{n} d left',
      leftHours: '{n} h left',
      leftToday: 'closes today',
      surveyOpen: 'Survey: {n} to fill in',
      paletteSearch: 'Go to… (UIS pages you have opened)',
      paletteEmpty: 'Open a few UIS pages first – they show up here.',
      paletteHint: 'Ctrl+K',
      seatFree: 'Free',
      seatFull: 'Taken',
    },
    sk: {
      brandSub: 'pre UIS',
      theme: 'Téma',
      dark: 'Tmavá',
      light: 'Svetlá',
      scheduleLabel: 'Tmavý režim podľa času',
      scheduleFrom: 'Od',
      scheduleTo: 'Do',
      scheduleHint: 'Tmavá od {start} do {end}, inak svetlá. Teraz: {now}.',
      scheduleSame: 'Začiatok a koniec sú rovnaké – tmavý režim sa nezapne.',
      accent: 'Farba zvýraznenia',
      accentSchool: 'Farba školy',
      presets: 'Prednastavené témy',
      presetNone: 'Žiadna',
      language: 'Jazyk',
      languageAuto: 'Auto',
      reload: 'Použiť a obnoviť stránku',
      footer: 'prejaví sa okamžite — bez blikania pri načítaní',
      iconReport: 'Skopírovať chýbajúce ikony (pre vývojára)',
      iconReportCopied: 'Skopírované – iba názvy ikon a cesta stránky, žiadne osobné údaje',
      iconReportNone: 'Všetky ikony na tejto stránke sú už prekreslené',
      iconReportNoPage: 'Najprv otvor stránku UIS',
      icsButton: 'Exportovať do kalendára (.ics)',
      icsLoading: 'Načítavam rozvrh…',
      icsEmpty: 'V rozvrhu sa nenašli žiadne akcie.',
      icsDone: 'Hotovo – {count} udalostí. Otvorte súbor v kalendári Google, Apple alebo Outlook.',
      icsError: 'Export zlyhal ({error}).',
      pdfButton: 'Exportovať PDF',
      printButton: 'Vytlačiť',
      icsShort: 'Kalendár',
      pdfShort: 'PDF',
      printShort: 'Tlač',
      pdfHint: 'Ako cieľ zvoľte „Uložiť ako PDF“.',
      pdfFileName: 'Rozvrh',
      icsCalendarName: 'Rozvrh UIS',
      credits: 'Zdroje a licencie',
      uiStyle: 'Štýl',
      uiStyleDefault: 'Predvolený',
      motionLabel: 'Animácie',
      motionHint: 'Animácie sa prehrajú aj keď ich má Windows vypnuté.',
      pfpLabel: 'Profilová fotka v hlavičke',
      pfpShort: 'Profilová fotka',
      brandAisLabel: 'Späť na AIS',
      brandAisHint: 'V logu v hlavičke ukáže starý názov AIS namiesto UIS.',
      originalIconsLabel: 'Pôvodné ikony UIS',
      originalIconsHint: 'Ponechá farebné ikony stránky namiesto sady BetterUis. Stránka sa obnoví.',
      nothingUnlocked: 'Štýl Nothing odomknutý',
      nothingLocked: 'Štýl Nothing skrytý',
      accentLocked: 'Štýl Nothing používa vždy vlastnú červenú farbu.',
      updateAvailable: 'Je dostupná verzia {version}',
      updateHint: 'Stiahnite ju z GitHubu a nahraďte ňou priečinok BetterUis.',
      updateAction: 'Stiahnuť',
      ttAccentLabel: 'Rozvrh vo farbe zvýraznenia',
      ttAccentHint: 'Prednášky a cvičenia v odtieňoch zvýraznenia namiesto zelenej a modrej.',
      signIn: 'Prihlásiť sa',
      nameDay: 'Meniny',
      courseFolder: 'Zložka predmetu',
      peopleUnits: 'Pracoviská',
      peopleGroups: 'Koho hľadať',
      pickSearch: 'Hľadať…',
      pickNone: 'Nič sa nenašlo',
      treeSearch: 'Nájsť v strome…',
      treeNew: '{n} nové',
      treeFresh: 'Nové',
      ticksAll: 'Všetky',
      ticksNone: 'Žiadne',
      ticksEvery: 'Vybraté všetky ({n})',
      ticksSome: 'Vybraté {n} z {all}',
      studyPick: 'Štúdium',
      docsAll: 'Vybrať všetky',
      pickMore: 'Zobrazených {n} z {total} – spresni hľadanie',
      copy: 'Kopírovať',
      copied: 'Skopírované',
      leftDays: 'zostáva {n} d.',
      leftHours: 'zostáva {n} h',
      leftToday: 'končí dnes',
      surveyOpen: 'Anketa: {n} na vyplnenie',
      paletteSearch: 'Prejsť na… (stránky UIS)',
      paletteEmpty: 'Najprv otvor pár stránok UIS – objavia sa tu.',
      paletteHint: 'Ctrl+K',
      seatFree: 'Voľná',
      seatFull: 'Obsadená',
    },
    cs: {
      brandSub: 'pro UIS',
      theme: 'Motiv',
      dark: 'Tmavý',
      light: 'Světlý',
      scheduleLabel: 'Tmavý režim podle času',
      scheduleFrom: 'Od',
      scheduleTo: 'Do',
      scheduleHint: 'Tmavý od {start} do {end}, jinak světlý. Teď: {now}.',
      scheduleSame: 'Začátek a konec jsou stejné – tmavý režim se nezapne.',
      accent: 'Barva zvýraznění',
      accentSchool: 'Barva školy',
      presets: 'Přednastavené motivy',
      presetNone: 'Žádný',
      language: 'Jazyk',
      languageAuto: 'Auto',
      reload: 'Použít a obnovit stránku',
      footer: 'projeví se okamžitě — bez blikání při načítání',
      iconReport: 'Zkopírovat chybějící ikony (pro vývojáře)',
      iconReportCopied: 'Zkopírováno – jen názvy ikon a cesta stránky, žádné osobní údaje',
      iconReportNone: 'Všechny ikony na této stránce jsou už překreslené',
      iconReportNoPage: 'Nejdřív otevři stránku UIS',
      icsButton: 'Exportovat do kalendáře (.ics)',
      icsLoading: 'Načítám rozvrh…',
      icsEmpty: 'V rozvrhu nebyly nalezeny žádné akce.',
      icsDone: 'Hotovo – {count} událostí. Otevřete soubor v kalendáři Google, Apple nebo Outlook.',
      icsError: 'Export selhal ({error}).',
      pdfButton: 'Exportovat PDF',
      printButton: 'Vytisknout',
      icsShort: 'Kalendář',
      pdfShort: 'PDF',
      printShort: 'Tisk',
      pdfHint: 'Jako cíl zvolte „Uložit jako PDF“.',
      pdfFileName: 'Rozvrh',
      icsCalendarName: 'Rozvrh UIS',
      credits: 'Zdroje a licence',
      uiStyle: 'Styl',
      uiStyleDefault: 'Výchozí',
      motionLabel: 'Animace',
      motionHint: 'Animace se přehrají i když je má Windows vypnuté.',
      pfpLabel: 'Profilová fotka v záhlaví',
      pfpShort: 'Profilová fotka',
      brandAisLabel: 'Zpět na AIS',
      brandAisHint: 'V logu v záhlaví zobrazí starý název AIS místo UIS.',
      originalIconsLabel: 'Původní ikony UIS',
      originalIconsHint: 'Ponechá barevné ikony stránky místo sady BetterUis. Stránka se obnoví.',
      nothingUnlocked: 'Styl Nothing odemčen',
      nothingLocked: 'Styl Nothing skryt',
      accentLocked: 'Styl Nothing používá vždy vlastní červenou barvu.',
      updateAvailable: 'Je dostupná verze {version}',
      updateHint: 'Stáhněte ji z GitHubu a nahraďte jí složku BetterUis.',
      updateAction: 'Stáhnout',
      ttAccentLabel: 'Rozvrh v barvě zvýraznění',
      ttAccentHint: 'Přednášky a cvičení v odstínech zvýraznění místo zelené a modré.',
      signIn: 'Přihlásit se',
      nameDay: 'Svátek',
      courseFolder: 'Složka předmětu',
      peopleUnits: 'Pracoviště',
      peopleGroups: 'Koho hledat',
      pickSearch: 'Hledat…',
      pickNone: 'Nic nenalezeno',
      treeSearch: 'Najít ve stromu…',
      treeNew: '{n} nové',
      treeFresh: 'Nové',
      ticksAll: 'Vše',
      ticksNone: 'Nic',
      ticksEvery: 'Vybráno vše ({n})',
      ticksSome: 'Vybráno {n} z {all}',
      studyPick: 'Studium',
      docsAll: 'Vybrat vše',
      pickMore: 'Zobrazeno {n} z {total} – upřesněte hledání',
      copy: 'Kopírovat',
      copied: 'Zkopírováno',
      leftDays: 'zbývá {n} d.',
      leftHours: 'zbývá {n} h',
      leftToday: 'končí dnes',
      surveyOpen: 'Anketa: {n} k vyplnění',
      paletteSearch: 'Přejít na… (stránky UIS)',
      paletteEmpty: 'Nejdřív otevřete pár stránek UIS – objeví se tady.',
      paletteHint: 'Ctrl+K',
      seatFree: 'Volné',
      seatFull: 'Obsazené',
    },
  };

  // Language UIS rendered the current page in, or null off-UIS (popup).
  // The URL usually says (UIS separates params with ';'); otherwise UIS only
  // shows flags for the languages you're NOT in, so the missing one is it.
  function pageLanguage() {
    if (typeof document === 'undefined') return null;
    const hosts = window.BetterAisHosts;
    if (hosts ? !hosts.isUis(location.hostname) : !/(^|\.)stuba\.sk$/.test(location.hostname)) return null;
    const pattern = /[?;&]lang=(sk|en|cz)\b/;
    const fromUrl = pattern.exec(location.href);
    if (fromUrl) return fromUrl[1];
    const tag = { sk: 'sk', cs: 'cz', en: 'en' }[(document.documentElement.lang || '').slice(0, 2)];
    if (tag) return tag;
    const offered = new Set(Array.from(document.querySelectorAll('#vlajky a'))
      .map((a) => (pattern.exec(a.getAttribute('href') || '') || [])[1])
      .filter(Boolean));
    if (!offered.size) return null;
    return ['sk', 'en', 'cz'].find((lang) => !offered.has(lang)) || null;
  }

  // 'auto' (or anything unknown) follows the UIS page's language when there
  // is one - an English UIS gets an English button, a Czech one a Czech
  // button - and the browser's UI language otherwise.
  // `pageHint` lets the popup pass the language of the UIS tab it was
  // opened over (it isn't an UIS page itself, so pageLanguage() is null)
  function resolve(setting, pageHint) {
    if (LANGUAGES.includes(setting)) return setting;
    const page = pageHint || pageLanguage();
    if (page) return { sk: 'sk', cz: 'cs', en: 'en' }[page];
    const browser = (navigator.language || '').toLowerCase().slice(0, 2);
    return LANGUAGES.includes(browser) ? browser : FALLBACK;
  }

  // t('scheduleHint', { start: '22:00' }) - unknown keys fall back to
  // English, then to the key itself, so a missing string is visible
  // rather than blank.
  function translator(lang) {
    const table = STRINGS[lang] || STRINGS[FALLBACK];
    return function t(key, vars) {
      const template = table[key] || STRINGS[FALLBACK][key] || key;
      return template.replace(/\{(\w+)\}/g, (match, name) => (vars && name in vars ? vars[name] : match));
    };
  }

  // 'sk' | 'en' | 'cz' from an UIS URL (params separated by ';' or '&')
  function languageFromUrl(url) {
    return (/[?;&]lang=(sk|en|cz)\b/.exec(url || '') || [])[1] || null;
  }

  global.BetterAisI18n = { LANGUAGES, resolve, translator, languageFromUrl };
})(typeof window !== 'undefined' ? window : globalThis);
