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
      brandSub: 'for is.stuba.sk',
      theme: 'Theme',
      dark: 'Dark',
      light: 'Light',
      scheduleLabel: 'Dark mode on a schedule',
      scheduleFrom: 'From',
      scheduleTo: 'To',
      scheduleHint: 'Dark from {start} to {end}, light otherwise. Now: {now}.',
      scheduleSame: 'Start and end are the same - dark mode never turns on.',
      accent: 'Accent color',
      presets: 'Preset themes',
      presetNone: 'None',
      language: 'Language',
      languageAuto: 'Auto',
      reload: 'Apply & reload page',
      footer: 'applies instantly — no flash on reload',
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
      icsCalendarName: 'STU timetable',
      credits: 'Credits & licenses',
      uiStyle: 'Style',
      uiStyleDefault: 'Default',
      motionLabel: 'Animations',
      motionHint: 'Plays animations even when Windows has them turned off.',
      pfpLabel: 'Profile photo in the header',
      pfpShort: 'Profile photo',
      brandAisLabel: 'Back to AIS',
      brandAisHint: 'Shows the old AIS name in the header logo instead of UIS.',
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
    },
    sk: {
      brandSub: 'pre is.stuba.sk',
      theme: 'Téma',
      dark: 'Tmavá',
      light: 'Svetlá',
      scheduleLabel: 'Tmavý režim podľa času',
      scheduleFrom: 'Od',
      scheduleTo: 'Do',
      scheduleHint: 'Tmavá od {start} do {end}, inak svetlá. Teraz: {now}.',
      scheduleSame: 'Začiatok a koniec sú rovnaké – tmavý režim sa nezapne.',
      accent: 'Farba zvýraznenia',
      presets: 'Prednastavené témy',
      presetNone: 'Žiadna',
      language: 'Jazyk',
      languageAuto: 'Auto',
      reload: 'Použiť a obnoviť stránku',
      footer: 'prejaví sa okamžite — bez blikania pri načítaní',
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
      icsCalendarName: 'Rozvrh STU',
      credits: 'Zdroje a licencie',
      uiStyle: 'Štýl',
      uiStyleDefault: 'Predvolený',
      motionLabel: 'Animácie',
      motionHint: 'Animácie sa prehrajú aj keď ich má Windows vypnuté.',
      pfpLabel: 'Profilová fotka v hlavičke',
      pfpShort: 'Profilová fotka',
      brandAisLabel: 'Späť na AIS',
      brandAisHint: 'V logu v hlavičke ukáže starý názov AIS namiesto UIS.',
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
    },
    cs: {
      brandSub: 'pro is.stuba.sk',
      theme: 'Motiv',
      dark: 'Tmavý',
      light: 'Světlý',
      scheduleLabel: 'Tmavý režim podle času',
      scheduleFrom: 'Od',
      scheduleTo: 'Do',
      scheduleHint: 'Tmavý od {start} do {end}, jinak světlý. Teď: {now}.',
      scheduleSame: 'Začátek a konec jsou stejné – tmavý režim se nezapne.',
      accent: 'Barva zvýraznění',
      presets: 'Přednastavené motivy',
      presetNone: 'Žádný',
      language: 'Jazyk',
      languageAuto: 'Auto',
      reload: 'Použít a obnovit stránku',
      footer: 'projeví se okamžitě — bez blikání při načítání',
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
      icsCalendarName: 'Rozvrh STU',
      credits: 'Zdroje a licence',
      uiStyle: 'Styl',
      uiStyleDefault: 'Výchozí',
      motionLabel: 'Animace',
      motionHint: 'Animace se přehrají i když je má Windows vypnuté.',
      pfpLabel: 'Profilová fotka v záhlaví',
      pfpShort: 'Profilová fotka',
      brandAisLabel: 'Zpět na AIS',
      brandAisHint: 'V logu v záhlaví zobrazí starý název AIS místo UIS.',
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
    },
  };

  // Language UIS rendered the current page in, or null off-UIS (popup).
  // The URL usually says (UIS separates params with ';'); otherwise UIS only
  // shows flags for the languages you're NOT in, so the missing one is it.
  function pageLanguage() {
    if (typeof document === 'undefined' || !/(^|\.)stuba\.sk$/.test(location.hostname)) return null;
    const pattern = /[?;&]lang=(sk|en|cz)\b/;
    const fromUrl = pattern.exec(location.href);
    if (fromUrl) return fromUrl[1];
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
