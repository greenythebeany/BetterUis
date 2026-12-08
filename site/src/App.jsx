import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { BROWSER_ICONS } from './browsers.js';
import { STORE_LIVE, STORE_URL, FIREFOX_LIVE, FIREFOX_URL, FIREFOX_ANDROID_URL, RELEASE_URL, ISSUES_URL, INSTALL_GUIDE_URL, REPO_URL, APP_REPO_URL, APP_APK_URL, APP_APK_VERSION, APP_IPA_URL } from './config.js';

// extension version, read from ../manifest.json at build time (vite.config.js)
// eslint-disable-next-line no-undef
const APP_VERSION = __APP_VERSION__;

// ---- language: every string is written as <T sk="…" en="…" /> ------------
const LangContext = createContext('sk');

function T({ sk, en }) {
  return useContext(LangContext) === 'en' ? en : sk;
}

// Both languages in one grid cell, the other one invisible: the block keeps
// the height of the longer text, so switching language doesn't move what
// comes after it (the hero buttons)
function Steady({ sk, en }) {
  const lang = useContext(LangContext);
  return (
    <span className="steady">
      <span>{lang === 'en' ? en : sk}</span>
      <span className="steady-ghost" aria-hidden="true">{lang === 'en' ? sk : en}</span>
    </span>
  );
}

function useLang() {
  return useContext(LangContext);
}

function readStored(key) {
  try {
    return localStorage.getItem(key);
  } catch (_) {
    return null;
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch (_) {
    // private mode - the choice just isn't remembered
  }
}

function initialLang() {
  const saved = readStored('bu-lang');
  if (saved === 'sk' || saved === 'en') return saved;
  // crawlers (Googlebot renders with en-US) index the Slovak page the HTML
  // and its meta tags are written in, not an English re-render
  if (/bot|crawler|spider|slurp|google|bing|yandex|baidu|duckduck|lighthouse|headless|inspectiontool/i.test(navigator.userAgent || '')) return 'sk';
  const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
  return langs.some((l) => /^(sk|cs)/i.test(l)) ? 'sk' : 'en';
}

// ---- small pieces ----------------------------------------------------------
function Icon({ name }) {
  const paths = {
    moon: <path d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z" />,
    palette: (
      <>
        <path d="M12 2.5a9.5 9.5 0 0 0 0 19c1.3 0 1.8-1 1.3-2-.5-1.1-.1-2.3 1.3-2.3h2.2a4.2 4.2 0 0 0 4.2-4.2C21 6.9 17 2.5 12 2.5z" />
        <circle cx="7.6" cy="10.5" r="1.5" fill="var(--surface)" />
        <circle cx="10.5" cy="6.8" r="1.5" fill="var(--surface)" />
        <circle cx="15" cy="7.2" r="1.5" fill="var(--surface)" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="4.5" width="18" height="16.5" rx="3" />
        <path d="M3 9.5h18" stroke="var(--surface)" strokeWidth="1.6" />
        <rect x="7" y="2.5" width="2" height="4" rx="1" />
        <rect x="15" y="2.5" width="2" height="4" rx="1" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="8" height="8" rx="2" />
        <rect x="13" y="3" width="8" height="8" rx="2" />
        <rect x="3" y="13" width="8" height="8" rx="2" />
        <rect x="13" y="13" width="8" height="8" rx="2" />
      </>
    ),
    phone: (
      <>
        <rect x="6" y="2" width="12" height="20" rx="3" />
        <rect x="10" y="17.5" width="4" height="1.6" rx=".8" fill="var(--surface)" />
      </>
    ),
    shield: <path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z" />,
  };
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

// The install button names and shows the visitor's own browser. Firefox
// installs from Firefox Add-ons; Chrome, Brave, Edge, Opera and Vivaldi all
// install from the Chrome Web Store.
function detectBrowser() {
  if (typeof navigator === 'undefined') return 'chrome';
  const ua = navigator.userAgent;
  if (/firefox|fxios/i.test(ua)) return 'firefox';
  if (navigator.brave) return 'brave';
  if (/Edg\//.test(ua)) return 'edge';
  if (/OPR\//.test(ua)) return 'opera';
  if (/Vivaldi/i.test(ua)) return 'vivaldi';
  return 'chrome';
}

const BROWSER = detectBrowser();
// phones: only Firefox for Android runs extensions; iPhone/iPad browsers don't
// iPadOS Safari reports itself as a Mac - a "Mac" with a touch screen is an iPad
const IS_IOS = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
const IS_PHONE = typeof navigator !== 'undefined' && (IS_IOS || /Android|Mobile/i.test(navigator.userAgent));
const IS_ANDROID = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
// Firefox on Android gets the listing's Android page
const FIREFOX_LINK = FIREFOX_LIVE ? (IS_ANDROID ? FIREFOX_ANDROID_URL : FIREFOX_URL) : INSTALL_GUIDE_URL;
const BROWSER_NAMES = { chrome: 'Chrome', firefox: 'Firefox', brave: 'Brave', edge: 'Edge', opera: 'Opera', vivaldi: 'Vivaldi' };
// Slovak "do …" (into …) forms
const BROWSER_INTO_SK = { chrome: 'Chrome', firefox: 'Firefoxu', brave: 'Brave', edge: 'Edge', opera: 'Opery', vivaldi: 'Vivaldi' };

function BrowserIcon({ browser }) {
  const icon = BROWSER_ICONS[browser] || BROWSER_ICONS.chrome;
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {(icon.fill || []).map((d) => <path key={d} d={d} fill="currentColor" />)}
      {(icon.stroke || []).map((d) => (
        <path key={d} d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

function PhoneNote() {
  if (IS_IOS) {
    return (
      <p className="small muted phone-note">
        <T sk="Na iPhone a iPad rozšírenia nefungujú – BetterUis si nainštaluj na počítači." en="iPhone and iPad browsers can't run extensions – install BetterUis on a computer." />
      </p>
    );
  }
  if (!IS_PHONE || BROWSER === 'firefox') return null;
  return (
    <p className="small muted phone-note">
      <T sk="V prehliadači na mobile funguje BetterUis ako rozšírenie len vo Firefoxe pre Android. " en="In a phone browser BetterUis runs as an extension only in Firefox for Android. " />
      <a href={FIREFOX_LIVE ? FIREFOX_ANDROID_URL : INSTALL_GUIDE_URL}><T sk="BetterUis pre Firefox na Androide" en="BetterUis for Firefox on Android" /></a>
    </p>
  );
}

function StoreButton({ className = 'btn btn-primary' }) {
  const into = BROWSER_INTO_SK[BROWSER];
  const name = BROWSER_NAMES[BROWSER];
  // Android browsers other than Firefox can't run the extension: there the
  // main button downloads the Android app instead, the way a computer gets
  // "Add to Brave"; iPhone and iPad get only the note (PhoneNote)
  if (IS_ANDROID && BROWSER !== 'firefox') {
    return (
      <a className={className} href={APP_APK_URL}>
        <BrowserIcon browser="android" />
        <T sk="Stiahnuť aplikáciu" en="Download the app" />
      </a>
    );
  }
  if (IS_IOS || (IS_PHONE && BROWSER !== 'firefox')) return null;
  if (BROWSER === 'firefox') {
    return (
      <a className={className} href={FIREFOX_LINK}>
        <BrowserIcon browser="firefox" />
        {FIREFOX_LIVE ? <T sk="Pridať do Firefoxu" en="Add to Firefox" /> : <T sk="Inštalácia do Firefoxu" en="Install in Firefox" />}
      </a>
    );
  }
  if (!STORE_LIVE) {
    return (
      <span className={`${className} is-pending`} aria-disabled="true">
        <BrowserIcon browser={BROWSER} />
        <T sk="Čoskoro v Chrome Web Store" en="Coming soon to the Chrome Web Store" />
      </span>
    );
  }
  return (
    <a className={className} href={STORE_URL}>
      <BrowserIcon browser={BROWSER} />
      <T sk={`Pridať do ${into}`} en={`Add to ${name}`} />
    </a>
  );
}

// ---- sections ----------------------------------------------------------------
function TopBar({ lang, setLang, theme, setTheme, motion, setMotion }) {
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <a className="brand" href="#top" aria-label="BetterUis">
          <img src="/assets/icon128.png" alt="" width="32" height="32" />
          <span>BetterUis</span>
        </a>
        <nav className="topnav" aria-label={lang === 'en' ? 'Sections' : 'Sekcie'}>
          <a href="#ukazka"><T sk="Pred a po" en="Before & after" /></a>
          <a href="#funkcie"><T sk="Funkcie" en="Features" /></a>
          <a href="#skoly"><T sk="Školy" en="Schools" /></a>
          <a href="#aplikacia" className="topnav-app">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="topnav-os">
              <path fill="currentColor" d="M17.6 9.48l1.84-3.18a.38.38 0 0 0-.66-.38l-1.87 3.23a11.4 11.4 0 0 0-9.82 0L5.22 5.92a.38.38 0 0 0-.66.38L6.4 9.48A10.8 10.8 0 0 0 1 18h22a10.8 10.8 0 0 0-5.4-8.52zM7 15.25a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5zm10 0a1.25 1.25 0 1 1 0-2.5 1.25 1.25 0 0 1 0 2.5z" />
            </svg>
            <svg viewBox="0 0 24 24" aria-hidden="true" className="topnav-os">
              <path fill="currentColor" d="M16.37 12.6c-.02-2.3 1.88-3.41 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.47.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.75 2.27-1.6 2.78-.41 6.89 1.15 9.15.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.78.74 2.99.72 1.23-.02 2.01-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.39-.92-2.41-3.67zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.76-.96 2.8 1.02.08 2.05-.51 2.68-1.28z" />
            </svg>
            <T sk="Aplikácia" en="App" />
          </a>
          <a href="#instalacia"><T sk="Inštalácia" en="Install" /></a>
          <a href="#faq"><T sk="Otázky" en="FAQ" /></a>
        </nav>
        <div className="topbar-tools">
          <button
            type="button"
            className="icon-btn motion-btn"
            role="switch"
            aria-checked={motion}
            onClick={() => setMotion(!motion)}
            title={lang === 'en' ? 'Animations' : 'Animácie'}
          >
            <span className="motion-switch" aria-hidden="true" />
            <span className="motion-label">{lang === 'en' ? 'Motion' : 'Pohyb'}</span>
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setLang(lang === 'en' ? 'sk' : 'en')}
            aria-label={lang === 'en' ? 'Prepnúť do slovenčiny' : 'Switch to English'}
          >
            {lang === 'en' ? 'SK' : 'EN'}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={(event) => setTheme(theme === 'dark' ? 'light' : 'dark', event.currentTarget)}
            aria-label={lang === 'en' ? 'Toggle light / dark theme' : 'Prepnúť svetlú / tmavú tému'}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="stroke">
                <circle cx="12" cy="12" r="4.5" />
                <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="stroke">
                <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const lang = useLang();
  return (
    <section className="hero">
      <div className="wrap hero-inner">
        <div className="hero-text">
          <p className="eyebrow">
            <span className="eyebrow-mark" aria-hidden="true"><i /><i /></span>
            <a className="eyebrow-link" href={BROWSER === 'firefox' ? FIREFOX_LINK : STORE_URL}>
              <T sk="Nové v 6.0: BetterUis pre UIS deviatich škôl" en="New in 6.0: BetterUis for the UIS of nine schools" />
            </a>
          </p>
          <h1><Steady sk="Informačný systém UIS, konečne moderný" en="The UIS information system, finally modern" /></h1>
          <p className="lead">
            <Steady
              sk="BetterUis prekreslí UIS do čistého, súčasného dizajnu – na STU, MENDELU, ČZU, VŠE, SPU, TUZVO, EUBA, Paneurópskej VŠ aj VŠKK. Svetlá a tmavá téma, logo a farba tvojej školy, prehľadné tabuľky a rozloženie, ktoré funguje aj na mobile. Mení len to, ako stránky vyzerajú."
              en="BetterUis redraws UIS in a clean, current design – at STU, MENDELU, CZU, VSE, SPU, TUZVO, EUBA, Pan-European University and VSKK. Light and dark themes, your school's logo and colour, readable tables and a layout that works on a phone. It only changes how the pages look."
            />
          </p>
          <div className="cta">
            <StoreButton />
            <a className="btn btn-ghost" href={RELEASE_URL}><T sk="Stiahnuť z GitHubu" en="Download from GitHub" /></a>
          </div>
        </div>
        <div className="hero-foot">
          <a className="text-link hero-source" href={REPO_URL}><T sk="Zdrojový kód na GitHube →" en="Source code on GitHub →" /></a>
          <PhoneNote />
          <p className="small muted">
            <T
              sk="Zadarmo a s otvoreným kódom. Chrome, Brave, Edge, Opera, Vivaldi aj Firefox."
              en="Free and open source. Chrome, Brave, Edge, Opera, Vivaldi and Firefox."
            />
            <br />
            <span className="version-chip">
              <T sk="Verzia" en="Version" /> {APP_VERSION}
            </span>
          </p>
        </div>
        <div className="hero-shot">
          <img
            src="/assets/home-after.webp"
            alt={lang === 'en' ? 'The UIS home page with BetterUis' : 'Domovská stránka UIS s rozšírením BetterUis'}
            width="2840"
            height="1456"
          />
        </div>
      </div>
    </section>
  );
}

const SHOTS = [
  { id: 'home', sk: 'Domov', en: 'Home' },
  { id: 'portal', sk: 'Portál študenta', en: 'Student portal' },
  { id: 'timetable', sk: 'Rozvrh', en: 'Timetable' },
  { id: 'attendance', sk: 'Dochádzka', en: 'Attendance' },
  { id: 'public', sk: 'Verejná časť', en: 'Public pages' },
];

// Before/after strip: the page screenshots glide from left to right in an
// endless loop, while the divider stays in the middle - everything left of
// it shows the original UIS, everything right of it BetterUis, so each page
// turns from old to new as it passes. Grabbing the divider pauses the strip,
// centres the nearest page under it and lets you drag; letting go eases the
// divider back to the middle and the strip glides on.
const STRIP_SPEED = 55; // px per second
const CARD_GAP = 24; // px between screenshots

function BeforeAfter() {
  const lang = useLang();
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const frameRef = useRef(null);
  const afterRef = useRef(null);
  const beforeRef = useRef(null);
  const offsetRef = useRef(0);
  const draggingRef = useRef(false);
  const snapRef = useRef(null);

  // one loop = all pages once; the strip holds them twice so it can wrap
  const loopWidth = () => {
    const card = afterRef.current && afterRef.current.firstElementChild;
    return card ? (card.offsetWidth + CARD_GAP) * SHOTS.length : 0;
  };

  const paint = () => {
    const x = `translate3d(${-offsetRef.current}px, 0, 0)`;
    if (afterRef.current) afterRef.current.style.transform = x;
    if (beforeRef.current) beforeRef.current.style.transform = x;
  };

  useEffect(() => {
    let last = performance.now();
    let frame = 0;
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const loop = loopWidth();
      const snap = snapRef.current;
      if (snap) {
        // ease to the page nearest the divider
        const t = Math.min(1, (now - snap.start) / snap.duration);
        const eased = 1 - Math.pow(1 - t, 3);
        offsetRef.current = snap.from + (snap.to - snap.from) * eased;
        if (t >= 1) snapRef.current = null;
      } else if (!draggingRef.current && !pausedRef.current && !document.documentElement.classList.contains('still') && loop) {
        offsetRef.current -= STRIP_SPEED * dt;
      }
      if (loop) offsetRef.current = ((offsetRef.current % loop) + loop) % loop;
      paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const posFromEvent = (event) => {
    const rect = frameRef.current.getBoundingClientRect();
    return Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100));
  };

  // offset that puts the nearest page's centre under the divider
  const snapToNearest = () => {
    const card = afterRef.current && afterRef.current.firstElementChild;
    if (!card) return;
    const step = card.offsetWidth + CARD_GAP;
    const centre = frameRef.current.clientWidth / 2;
    const from = offsetRef.current;
    const n = Math.round((from + centre - card.offsetWidth / 2) / step);
    const to = n * step + card.offsetWidth / 2 - centre;
    snapRef.current = { from, to, start: performance.now(), duration: 350 };
  };

  const grab = () => {
    draggingRef.current = true;
    setDragging(true);
    snapToNearest();
  };

  // the CSS transition on --pos (styles.css) eases the divider back
  const release = () => {
    draggingRef.current = false;
    setDragging(false);
    setPos(50);
  };

  const onPointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    grab();
    setPos(posFromEvent(event));
  };

  const onPointerMove = (event) => {
    if (draggingRef.current) setPos(posFromEvent(event));
  };

  const onPointerUp = () => {
    if (draggingRef.current) release();
  };

  const name = (s) => (lang === 'en' ? s.en : s.sk);
  const cards = (variant) =>
    [...SHOTS, ...SHOTS].map((s, i) => (
      <figure className="strip-card" key={`${variant}-${i}`} aria-hidden={i >= SHOTS.length}>
        <img
          src={`/assets/${s.id}-${variant}.webp`}
          alt={i < SHOTS.length ? `${name(s)} – ${variant === 'after' ? 'BetterUis' : lang === 'en' ? 'original UIS' : 'pôvodný UIS'}` : ''}
          width="2840"
          height="1456"
          draggable="false"
        />
        <figcaption>{name(s)}</figcaption>
      </figure>
    ));

  return (
    <section className="section" id="ukazka">
      <div className="wrap">
        <h2><T sk="Pred a po" en="Before and after" /></h2>
        <p className="section-lead">
          <T
            sk="Vľavo od deliacej čiary pôvodný UIS, vpravo BetterUis. Chyť posúvač a porovnaj – po pustení sa prehliadka pohne ďalej."
            en="Left of the divider the original UIS, right of it BetterUis. Grab the handle to compare – let go and the tour moves on."
          />
        </p>
      </div>
      <div
        ref={frameRef}
        className={`strip${dragging ? ' is-dragging' : ''}`}
        style={{ '--pos': `${pos}%` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div className="strip-row" ref={afterRef}>{cards('after')}</div>
        <div className="strip-before" aria-hidden="true">
          <div className="strip-row" ref={beforeRef}>{cards('before')}</div>
        </div>
        <span className="compare-label is-before"><T sk="Pred" en="Before" /></span>
        <span className="compare-label is-after"><T sk="Po" en="After" /></span>
        <div className="compare-handle" aria-hidden="true">
          <span>
            <svg viewBox="0 0 24 24">
              <path d="M9.5 7l-5 5 5 5M14.5 7l5 5-5 5" />
            </svg>
          </span>
        </div>
        <button
          type="button"
          className="strip-pause"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            pausedRef.current = !paused;
            setPaused(!paused);
          }}
          aria-label={paused ? (lang === 'en' ? 'Play' : 'Spustiť') : lang === 'en' ? 'Pause' : 'Pozastaviť'}
        >
          {paused ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="4" height="14" rx="1" /><rect x="13.5" y="5" width="4" height="14" rx="1" /></svg>
          )}
        </button>
        <input
          className="compare-range"
          type="range"
          min="0"
          max="100"
          value={Math.round(pos)}
          onChange={(e) => setPos(Number(e.target.value))}
          onFocus={grab}
          onBlur={release}
          aria-label={lang === 'en' ? 'Compare before and after' : 'Porovnanie pred a po'}
        />
      </div>
    </section>
  );
}

// the extension's own accent palette (popup.html)
const ACCENTS = ['#7a1030', '#dc2626', '#f97316', '#ca8a04', '#65a30d', '#22c55e', '#0d9488', '#06b6d4', '#4a90e2', '#1e40af', '#6366f1', '#a855f7', '#ec4899', '#92400e', '#475569'];

function Features({ accent, setAccent }) {
  const lang = useLang();
  const items = [
    { icon: 'moon', sk: ['Svetlá aj tmavá', 'Vyber si tému, alebo nech sa tmavý režim zapne večer sám.'], en: ['Light and dark', 'Pick a theme, or let dark mode switch on in the evening by itself.'] },
    { icon: 'palette', sk: ['Tvoja farba', 'Predvolene farba tvojej školy, alebo vlastná farba zvýraznenia a viac ako desať hotových farebných tém. Vyskúšaj:'], en: ['Your colour', "Your school's colour by default, or an accent of your choice and over ten ready-made colour themes. Try it:"], swatches: true },
    { icon: 'calendar', sk: ['Čitateľný rozvrh', 'Skutočný týždenný prehľad s každou hodinou na svojom mieste – a na mobile po dňoch.'], en: ['Readable timetable', 'A real week view with every class at its time – and a day-by-day agenda on the phone.'] },
    { icon: 'grid', sk: ['Prehľadné tabuľky', 'Dochádzka ako karty, upratanejšia pošta, štúdium a odovzdávanie prác, ktoré dávajú zmysel.'], en: ['Clear tables', 'Attendance as cards, a tidier mailbox, study and submission pages that make sense.'] },
    { icon: 'phone', sk: ['Funguje na mobile', 'Karty namiesto širokých tabuliek, menu so záložkami, nič nepreteká mimo obrazovky – na iPhone a iPade v štýle iOS, na Androide aj na skladacích telefónoch.'], en: ['Works on a phone', 'Cards instead of wide tables, a tab menu, nothing running off the screen – iOS-style on iPhone and iPad, on Android and on foldables too.'] },
    { icon: 'shield', sk: ['Súkromné', 'Žiadne sledovanie, žiadne zbieranie údajov. Nastavenia ostávajú v tvojom prehliadači.'], en: ['Private', 'No tracking, no data collected. Settings stay in your browser.'] },
  ];
  return (
    <section className="section section-alt" id="funkcie">
      <div className="wrap">
        <h2><T sk="Čo prináša" en="What it does" /></h2>
        <div className="features">
          {items.map((item) => {
            const [title, text] = lang === 'en' ? item.en : item.sk;
            return (
              <article className="feature" key={item.icon}>
                <div className="feature-icon"><Icon name={item.icon} /></div>
                <h3>{title}</h3>
                <p>{text}</p>
                {item.swatches && (
                  <div className="swatches">
                    {ACCENTS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        className={`swatch${accent === c ? ' is-active' : ''}`}
                        style={{ '--c': c }}
                        onClick={() => setAccent(c)}
                        aria-label={c}
                        aria-pressed={accent === c}
                      />
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const SCHOOLS = [
  ['is.stuba.sk', 'Slovenská technická univerzita v Bratislave', 'Slovak University of Technology in Bratislava'],
  ['is.mendelu.cz', 'Mendelova univerzita v Brne', 'Mendel University in Brno'],
  ['is.czu.cz', 'Česká zemědělská univerzita v Praze', 'Czech University of Life Sciences Prague'],
  ['insis.vse.cz', 'Vysoká škola ekonomická v Praze', 'Prague University of Economics and Business'],
  ['is.uniag.sk', 'Slovenská poľnohospodárska univerzita v Nitre', 'Slovak University of Agriculture in Nitra'],
  ['is.tuzvo.sk', 'Technická univerzita vo Zvolene', 'Technical University in Zvolen'],
  ['is.euba.sk', 'Ekonomická univerzita v Bratislave', 'University of Economics in Bratislava'],
  ['is.paneurouni.com', 'Paneurópska vysoká škola', 'Pan-European University'],
  ['is.vskk.cz', 'Vysoká škola kreativní komunikace', 'Prague School of Creative Communication'],
];

// Supported schools: every UIS by IS4U that BetterUis runs on (hosts.js)
function Schools() {
  const lang = useLang();
  return (
    <section className="section" id="skoly">
      <div className="wrap">
        <h2><T sk="Podporované školy" en="Supported schools" /></h2>
        <p className="section-lead">
          <T
            sk="BetterUis funguje na UIS týchto škôl – každá má v hlavičke svoje logo (so súhlasom školy) a svoju farbu."
            en="BetterUis works on the UIS of these schools – each shows its own logo in the header (with the school's permission) and its own colour."
          />
        </p>
        <div className="features">
          {SCHOOLS.map(([host, sk, en]) => (
            <article className="feature" key={host}>
              <h3>{lang === 'en' ? en : sk}</h3>
              <p><a className="text-link" href={`https://${host}`}>{host}</a></p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

// Mobile app teaser: an Android prototype exists, iOS is planned. Phones see
// only the card for their own system, computers both.
function MobileApp() {
  const isAndroid = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent);
  const showAndroid = !IS_IOS;
  const showIos = IS_IOS || !isAndroid;
  return (
    <section className="section" id="aplikacia">
      <div className="wrap">
        <h2><T sk="Mobilná aplikácia" en="Mobile app" /></h2>
        <p className="section-lead">
          <T
            sk="Pripravujeme BetterUis ako aplikáciu: ten istý dizajn, prihlásenie cez UIS, potiahnutie na obnovenie a neskôr aj offline rozvrh. Zadarmo a neoficiálne – nie je to aplikácia STU."
            en="We're building BetterUis as an app: the same design, sign-in through UIS, pull to refresh and later an offline timetable. Free and unofficial – it is not an STU app."
          />
        </p>
        <div className="install app-install">
          {showAndroid && (
            <article className="install-card">
              <span className="badge"><T sk="Prototyp" en="Prototype" /></span>
              <h3>Android</h3>
              <p>
                <T
                  sk="Prvý prototyp na vyskúšanie. Pri inštalácii povoľte inštaláciu z neznámych zdrojov – aplikácia zatiaľ nie je v Google Play."
                  en="The first prototype to try out. Allow installs from unknown sources when installing – the app isn't on Google Play yet."
                />
              </p>
              <a className="btn btn-primary" href={APP_APK_URL}><T sk={`Stiahnuť APK (v${APP_APK_VERSION})`} en={`Download APK (v${APP_APK_VERSION})`} /></a>
              <div className="card-links">
                <a className="text-link" href={APP_REPO_URL}><T sk="Zdrojový kód na GitHube →" en="Source code on GitHub →" /></a>
              </div>
              <p className="small muted">
                <T
                  sk="APK sťahuj len z tohto odkazu – z oficiálneho repozitára BetterUis-App na GitHube. Za súbory z akéhokoľvek iného zdroja (odkaz v e-maile, iný web, upravené verzie) nenesieme zodpovednosť a nemusia byť bezpečné."
                  en="Only download the APK from this link – the official BetterUis-App repository on GitHub. We take no responsibility for files from any other source (a link in an email, another website, modified builds); they may not be safe."
                />
              </p>
            </article>
          )}
          {showIos && (
            <article className="install-card">
              <span className="badge"><T sk="Prototyp" en="Prototype" /></span>
              <h3>iPhone a iPad</h3>
              <p>
                <T
                  sk="Aplikácia zatiaľ nie je v App Store. Nainštaluješ ju zo súboru .ipa, ktorý podpíšeš vlastným Apple ID cez Sideloadly alebo AltStore – podľa návodu. S bezplatným Apple ID treba podpis obnoviť každých 7 dní."
                  en="The app isn't on the App Store yet. You install it from an .ipa file that you sign with your own Apple ID in Sideloadly or AltStore – see the guide. With a free Apple ID the signature has to be renewed every 7 days."
                />
              </p>
              <a className="btn btn-primary" href={APP_IPA_URL}><T sk={`Stiahnuť IPA (v${APP_APK_VERSION})`} en={`Download IPA (v${APP_APK_VERSION})`} /></a>
              <div className="card-links">
                <a className="text-link" href="#iphone-navod"><T sk="Návod na inštaláciu →" en="Installation guide →" /></a>
                <a className="text-link" href="https://sideloadly.io"><T sk="Sideloadly (sideloadly.io) →" en="Sideloadly (sideloadly.io) →" /></a>
              </div>
              <p className="small muted">
                <T
                  sk="Súbor sťahuj len z tohto odkazu – z oficiálneho repozitára BetterUis-App na GitHube. Za súbory z akéhokoľvek iného zdroja (odkaz v e-maile, iný web, upravené verzie) nenesieme zodpovednosť a nemusia byť bezpečné."
                  en="Only download the file from this link – the official BetterUis-App repository on GitHub. We take no responsibility for files from any other source (a link in an email, another website, modified builds); they may not be safe."
                />
              </p>
            </article>
          )}
        </div>
        {showIos && <IphoneGuide />}
      </div>
    </section>
  );
}

const ITUNES_64 = 'https://www.apple.com/itunes/download/win64';
const ITUNES_32 = 'https://www.apple.com/itunes/download/win32';
// the iCloud installer sideloadly.io links to (web version, not Microsoft Store)
const ICLOUD_WEB = 'https://updates.cdn-apple.com/2020/windows/001-39935-20200911-1A70AA56-F448-11EA-8CC0-99D41950005E/iCloudSetup.exe';

// iPhone install guide (sideload with the user's own Apple ID), also in the
// app repo as docs/ios-sideload.md
function IphoneGuide() {
  return (
    <div className="guide" id="iphone-navod">
      <h3><T sk="Ako nainštalovať BetterUis na iPhone" en="How to install BetterUis on an iPhone" /></h3>

      <div className="guide-warn">
        <strong><T sk="Skôr než začneš" en="Before you start" /></strong>
        <ul>
          <li><T sk="Súbor .ipa sťahuj iba z tlačidla vyššie – z oficiálneho repozitára BetterUis-App na GitHube. Nikdy z odkazu v e-maile, správe alebo z iného webu. Za súbory z iných zdrojov nenesieme zodpovednosť." en="Only download the .ipa from the button above – the official BetterUis-App repository on GitHub. Never from a link in an email, a message or another website. We take no responsibility for files from other sources." /></li>
          <li><T sk="Aplikácia je neoficiálny prototyp – nie je to aplikácia STU ani žiadnej školy a používaš ju na vlastnú zodpovednosť." en="The app is an unofficial prototype – it is not an app of STU or any school, and you use it at your own risk." /></li>
          <li><T sk="S bezplatným Apple ID aplikácia funguje 7 dní, potom ju treba znova podpísať (údaje v nej ostanú). Naraz môžeš mať takto nainštalované najviac 3 aplikácie." en="With a free Apple ID the app works for 7 days, then it has to be signed again (its data stays). You can have at most 3 such apps installed at a time." /></li>
          <li><T sk="Apple ID zadávaš do programu tretej strany (Sideloadly alebo AltStore), nie do BetterUis. Ak nechceš použiť svoje hlavné Apple ID, založ si na to druhé." en="You enter your Apple ID into a third-party program (Sideloadly or AltStore), not into BetterUis. If you'd rather not use your main Apple ID, create a second one for this." /></li>
          <li><T sk="Programy Sideloadly a AltStore nie sú naše – sťahuj ich iba z ich oficiálnych stránok uvedených nižšie." en="Sideloadly and AltStore are not ours – only download them from their official websites listed below." /></li>
        </ul>
      </div>

      <h4><T sk="Čo potrebuješ" en="What you need" /></h4>
      <ul>
        <li><T sk="Počítač s Windows 10 alebo 11 (ide aj Windows 7 SP1 s doplnkami) alebo Mac s macOS 10.12 a novším" en="A computer with Windows 10 or 11 (Windows 7 SP1 works with add-ons) or a Mac with macOS 10.12 or later" /></li>
        <li><T sk="iPhone alebo iPad a USB kábel" en="An iPhone or iPad and a USB cable" /></li>
        <li><T sk="Apple ID (bezplatné stačí)" en="An Apple ID (a free one is enough)" /></li>
        <li>
          <T sk="Iba Windows: iTunes a iCloud vo webovej verzii od Apple. Verzie z Microsoft Store Sideloadly nevidí – ak ich máš, najprv ich odinštaluj." en="Windows only: iTunes and iCloud in the web version from Apple. Sideloadly can't see the Microsoft Store versions – uninstall them first if you have them." />
          {' '}<a href={ITUNES_64}>iTunes 64-bit</a> · <a href={ITUNES_32}>iTunes 32-bit</a> · <a href={ICLOUD_WEB}>iCloud</a>
        </li>
        <li>
          <T sk="Sideloadly z oficiálnej stránky:" en="Sideloadly from its official website:" />
          {' '}<a href="https://sideloadly.io">sideloadly.io</a> (<a href="https://sideloadly.io/SideloadlySetup64.exe">Windows 64-bit</a> · <a href="https://sideloadly.io/SideloadlySetup32.exe">Windows 32-bit</a> · <a href="https://sideloadly.io/SideloadlySetup.dmg">macOS</a>)
        </li>
      </ul>

      <h4><T sk="Inštalácia cez Sideloadly" en="Installing with Sideloadly" /></h4>
      <ol>
        <li><T sk="Windows: nainštaluj iTunes a iCloud z odkazov vyššie a reštartuj počítač." en="Windows: install iTunes and iCloud from the links above and restart the computer." /></li>
        <li><T sk="Nainštaluj Sideloadly a stiahni súbor .ipa tlačidlom vyššie." en="Install Sideloadly and download the .ipa with the button above." /></li>
        <li><T sk="Pripoj iPhone káblom, odomkni ho a potvrď „Dôverovať tomuto počítaču“." en="Connect the iPhone with a cable, unlock it and confirm “Trust This Computer”." /></li>
        <li><T sk="Spusti Sideloadly a pretiahni doň súbor .ipa." en="Open Sideloadly and drag the .ipa into it." /></li>
        <li><T sk="Zadaj Apple ID a klikni Start. Ak sa pýta na heslo alebo dvojfaktorový kód, zadaj ich." en="Enter your Apple ID and click Start. If it asks for your password or a two-factor code, enter them." /></li>
        <li><T sk="Na iPhone otvor Nastavenia → Všeobecné → Správa VPN a zariadení, vyber svoje Apple ID a daj Dôverovať." en="On the iPhone open Settings → General → VPN & Device Management, pick your Apple ID and tap Trust." /></li>
        <li><T sk="iOS 16 a novší: zapni Nastavenia → Súkromie a bezpečnosť → Režim pre vývojárov. iPhone sa reštartuje, potom potvrď Zapnúť." en="iOS 16 and later: turn on Settings → Privacy & Security → Developer Mode. The iPhone restarts, then confirm Turn On." /></li>
        <li><T sk="Otvor BetterUis a prihlás sa do UIS ako zvyčajne." en="Open BetterUis and sign in to UIS as usual." /></li>
      </ol>
      <p className="small muted">
        <T sk="Po 7 dňoch: pripoj iPhone a v Sideloadly zopakuj kroky 4 a 5 s tým istým súborom. Novú verziu nainštaluješ rovnako, len s novým súborom .ipa. Ak Sideloadly iPhone nevidí, preinštaluj webovú verziu iTunes a iCloud, reštartuj počítač, nechaj iPhone odomknutý a znova potvrď Dôverovať. Ďalšia pomoc: " en="After 7 days: connect the iPhone and repeat steps 4 and 5 in Sideloadly with the same file. A new version installs the same way, just with the new .ipa. If Sideloadly can't see the iPhone, reinstall the web versions of iTunes and iCloud, restart the computer, keep the iPhone unlocked and tap Trust again. More help: " />
        <a href="https://sideloadly.io/faq">sideloadly.io/faq</a>
      </p>

      <h4><T sk="Alternatíva: AltStore (obnovuje podpis sám)" en="Alternative: AltStore (renews the signature itself)" /></h4>
      <p>
        <T sk="AltStore z oficiálnej stránky " en="AltStore from its official website " />
        <a href="https://altstore.io">altstore.io</a>
        <T sk=" vie podpis obnovovať automaticky, keď je počítač s AltServerom zapnutý a iPhone je na tej istej Wi-Fi. Nainštaluj AltServer, cez jeho ikonu v lište nainštaluj do iPhonu AltStore, povoľ dôveru a Režim pre vývojárov ako vyššie, a potom v AltStore → My Apps → + vyber súbor .ipa." en=" can renew the signature automatically while the computer running AltServer is on and the iPhone is on the same Wi-Fi. Install AltServer, use its tray icon to install AltStore onto the iPhone, allow trust and Developer Mode as above, then pick the .ipa in AltStore → My Apps → +." />
      </p>

      <h4><T sk="Čo v iPhone verzii zatiaľ nie je" en="What the iPhone version doesn't have yet" /></h4>
      <ul>
        <li><T sk="Upozornenia na novú poštu a dokumenty – iOS takéto kontroly na pozadí nedovolí, zatiaľ len na Androide." en="Notifications about new mail and documents – iOS doesn't allow such background checks; Android only for now." /></li>
        <li><T sk="Automatická kontrola aktualizácií – novú verziu stiahni tu a nainštaluj rovnakým postupom." en="Automatic update checks – download the new version here and install it the same way." /></li>
        <li><T sk="Sťahovanie súborov – súbor z UIS (napr. PDF) sa otvorí priamo v aplikácii a odtiaľ ho môžeš zdieľať alebo uložiť." en="File downloads – a file from UIS (e.g. a PDF) opens right in the app, and you can share or save it from there." /></li>
      </ul>
    </div>
  );
}

function Install() {
  return (
    <section className="section" id="instalacia">
      <div className="wrap">
        <h2><T sk="Inštalácia" en="Install" /></h2>
        <div className="install">
          <article className="install-card">
            <span className="badge"><T sk="Odporúčané" en="Recommended" /></span>
            <h3>Chrome, Brave, Edge, Opera, Vivaldi</h3>
            <ol>
              <li><T sk="Otvor BetterUis v Chrome Web Store." en="Open BetterUis in the Chrome Web Store." /></li>
              <li><T sk="Klikni na „Pridať do prehliadača Chrome“." en="Click “Add to Chrome”." /></li>
              <li><T sk="Pripni si ho na lištu a otvor UIS svojej školy, napr. is.stuba.sk." en="Pin it in the toolbar and open your school's UIS, e.g. is.stuba.sk." /></li>
            </ol>
            {STORE_LIVE ? (
              <a className="text-link" href={STORE_URL}><T sk="Otvoriť v Chrome Web Store →" en="Open in the Chrome Web Store →" /></a>
            ) : (
              <p className="small muted">
                <T
                  sk="Aktualizácie prídu samé. Kým obchod položku neschváli, použi ručnú inštaláciu vedľa."
                  en="Updates arrive automatically. Until the store listing is approved, use the manual install next to this."
                />
              </p>
            )}
          </article>
          <article className="install-card">
            <h3><T sk="Ručná inštalácia (Chromium)" en="Manual install (Chromium)" /></h3>
            <ol>
              <li><T sk="Stiahni najnovší ZIP z GitHubu a rozbaľ ho." en="Download the latest ZIP from GitHub and unzip it." /></li>
              <li><T sk="Otvor chrome://extensions a zapni Režim pre vývojárov." en="Open chrome://extensions and turn on Developer mode." /></li>
              <li><T sk="Klikni „Načítať rozbalené“ a vyber priečinok BetterUis." en="Click “Load unpacked” and pick the BetterUis folder." /></li>
            </ol>
            <a className="text-link" href={RELEASE_URL}><T sk="Najnovšia verzia →" en="Latest release →" /></a>
          </article>
          <article className="install-card">
            <h3>Firefox</h3>
            {FIREFOX_LIVE ? (
              <>
                <ol>
                  <li><T sk="Otvor BetterUis na Firefox Add-ons." en="Open BetterUis on Firefox Add-ons." /></li>
                  <li><T sk="Klikni na „Pridať do Firefoxu“." en="Click “Add to Firefox”." /></li>
                  <li><T sk="Funguje na počítači aj vo Firefoxe pre Android." en="Works on desktop and in Firefox for Android." /></li>
                </ol>
                <a className="text-link" href={FIREFOX_LINK}><T sk="Otvoriť na Firefox Add-ons →" en="Open on Firefox Add-ons →" /></a>
              </>
            ) : (
              <>
                <p>
                  <T
                    sk="Čoskoro na Firefox Add-ons. Dovtedy sa Firefox (počítač aj Android) inštaluje z repozitára – návod má všetky kroky."
                    en="Coming soon to Firefox Add-ons. Until then Firefox (desktop and Android) installs from the repository – the guide has every step."
                  />
                </p>
                <a className="text-link" href={INSTALL_GUIDE_URL}><T sk="Návod na inštaláciu →" en="Installation guide →" /></a>
              </>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}

const FAQ = [
  {
    sk: ['Je to oficiálny produkt STU?', 'Nie. BetterUis je neoficiálny, nezávislý projekt študenta. Nevytvorila ho STU, iná škola ani dodávateľ informačného systému a nie je s nimi spojený.'],
    en: ['Is this an official STU product?', "No. BetterUis is an unofficial, independent project by a student. It is not made by or affiliated with STU, any other school or the information system's vendor."],
  },
  {
    sk: ['Funguje aj na mojej škole?', 'Áno, ak tvoja škola používa UIS od IS4U. BetterUis funguje na is.stuba.sk, is.mendelu.cz, is.czu.cz, insis.vse.cz, is.uniag.sk, is.tuzvo.sk, is.euba.sk, is.paneurouni.com a is.vskk.cz. Každá škola má svoje logo aj svoju farbu zvýraznenia.'],
    en: ['Does it work at my school?', "Yes, if your school uses UIS by IS4U. BetterUis works on is.stuba.sk, is.mendelu.cz, is.czu.cz, insis.vse.cz, is.uniag.sk, is.tuzvo.sk, is.euba.sk, is.paneurouni.com and is.vskk.cz. Every school shows its own logo and gets its own accent colour."],
  },
  {
    sk: ['Vidí moje známky alebo správy?', 'Stránky upravuje priamo v tvojom prehliadači, ale nič neukladá ani nikam neposiela. Žiadne sledovanie, žiadne zbieranie údajov.'],
    en: ['Does it see my grades or messages?', 'It restyles the pages inside your browser, but nothing is saved or sent anywhere. There is no tracking and no data collection.'],
  },
  {
    sk: ['Odkiaľ ho bezpečne nainštalovať?', 'Iba z Chrome Web Store, Firefox Add-ons alebo z tejto stránky a github.com/greenythebeany. Nikdy neinštaluj „novú verziu“ z odkazu v e-maile alebo správe – kópia s pozmeneným kódom by mohla čítať obsah UIS aj prihlasovacie údaje. Aktualizácie prichádzajú automaticky z obchodu, nikdy e-mailom.'],
    en: ['Where is it safe to install from?', 'Only from the Chrome Web Store, Firefox Add-ons, or this site and github.com/greenythebeany. Never install a "new version" from a link in an email or message – a copy with altered code could read UIS pages, including your sign-in details. Updates arrive automatically from the store, never by email.'],
  },
  {
    sk: ['Ako zapnúť tmavý režim v UIS?', 'Nainštaluj BetterUis pre Chrome, Brave, Edge alebo Firefox a v jeho okne vyber tému Tmavá, prípadne zapni tmavý režim podľa času.'],
    en: ['How do I turn on dark mode in UIS?', 'Install BetterUis for Chrome, Brave, Edge or Firefox and pick the Dark theme in its popup, or let dark mode switch on by time of day.'],
  },
  {
    sk: ['Môže na UIS niečo pokaziť?', 'Mení len vzhľad – každý formulár, tlačidlo a odkaz robí to isté ako predtým. Ak by niečo vyzeralo zle, vypni rozšírenie a pôvodná stránka je späť.'],
    en: ['Can it break something on UIS?', 'It only changes how pages look – every form, button and link still does what the site does. If something ever looks off, switch the extension off and the original site is back.'],
  },
  {
    sk: ['Funguje na mobile?', 'Áno, vo Firefoxe pre Android, ktorý vie spúšťať rozšírenia. Chrome ani Safari na mobile rozšírenia nepodporujú.'],
    en: ['Does it work on a phone?', "Yes, in Firefox for Android, which can run extensions. Chrome and Safari on phones can't run extensions at all."],
  },
];

function Faq() {
  const lang = useLang();
  return (
    <section className="section section-alt" id="faq">
      <div className="wrap narrow">
        <h2><T sk="Otázky" en="Questions" /></h2>
        {FAQ.map((item) => {
          const [q, a] = lang === 'en' ? item.en : item.sk;
          return (
            <details key={item.en[0]}>
              <summary>{q}<span className="faq-icon" aria-hidden="true" /></summary>
              <p>{a}</p>
            </details>
          );
        })}
        <details>
          <summary>
            <T sk="Niečo vyzerá zle – kde to nahlásim?" en="Something looks wrong – where do I report it?" />
            <span className="faq-icon" aria-hidden="true" />
          </summary>
          <p>
            <T sk="Založ issue na GitHube aj so snímkou obrazovky: " en="Open an issue on GitHub with a screenshot: " />
            <a href={ISSUES_URL}>github.com/greenythebeany/BetterUis/issues</a>
          </p>
        </details>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p className="muted small">
          BetterUis {APP_VERSION} ·{' '}
          <T
            sk="BetterUis je neoficiálny a nie je spojený so Slovenskou technickou univerzitou v Bratislave."
            en="BetterUis is unofficial and not affiliated with the Slovak University of Technology in Bratislava."
          />
        </p>
        <nav className="footer-links">
          <a href={REPO_URL}>GitHub</a>
          <a href="/privacy"><T sk="Ochrana súkromia" en="Privacy policy" /></a>
          <a href="/terms"><T sk="Podmienky používania" en="Terms of use" /></a>
          <a href={ISSUES_URL}><T sk="Podpora" en="Support" /></a>
        </nav>
      </div>
    </footer>
  );
}

// Language switch: the visible text decodes into the new language, Matrix
// style - every letter runs through random glyphs and settles left to right.
// Only text on screen is animated; the rest is already final.
const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#$%&*+<>/=';
let scrambleRun = 0;

function scrambleText() {
  const run = ++scrambleRun;
  const nodes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.data.trim()) return NodeFilter.FILTER_REJECT;
      const parent = node.parentElement;
      if (!parent || parent.closest('script, style, svg, [aria-hidden="true"]')) return NodeFilter.FILTER_REJECT;
      const box = parent.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight || box.width === 0) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  while (walker.nextNode() && nodes.length < 400) {
    const node = walker.currentNode;
    nodes.push({ node, text: node.data, delay: Math.random() * 120 });
  }
  const duration = 520;
  const start = performance.now();
  const frame = (now) => {
    if (run !== scrambleRun) return;
    let busy = false;
    for (const item of nodes) {
      const { node, text } = item;
      if (!node.isConnected) continue;
      const t = Math.max(0, Math.min(1, (now - start - item.delay) / duration));
      if (t >= 1) {
        if (node.data !== text) node.data = text;
        continue;
      }
      busy = true;
      const settled = Math.floor(text.length * t);
      let out = text.slice(0, settled);
      for (let i = settled; i < text.length; i++) {
        const ch = text[i];
        out += /\s/.test(ch) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      node.data = out;
    }
    if (busy) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export default function App() {
  const [lang, setLangState] = useState(initialLang);
  const [theme, setThemeState] = useState(() => document.documentElement.dataset.theme || 'light');
  const [accent, setAccent] = useState(ACCENTS[0]);
  const [motion, setMotionState] = useState(() => !document.documentElement.classList.contains('still'));

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = lang === 'en' ? 'BetterUis – a modern look and dark mode for UIS (STU and other schools)' : 'BetterUis – moderný vzhľad a tmavý režim pre UIS (STU a ďalšie školy)';
  }, [lang]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent', accent);
  }, [accent]);

  // In-page links glide to their section. Done in JS rather than with CSS
  // scroll-behavior, which browsers turn off when the system has animations
  // disabled - here only the site's own Pohyb switch (html.still) decides.
  useEffect(() => {
    let frame = 0;
    const onClick = (event) => {
      const link = event.target.closest && event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey) return;
      const id = link.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      const top = target ? target.getBoundingClientRect().top + window.scrollY - 72 : 0;
      event.preventDefault();
      history.replaceState(null, '', id ? `#${id}` : location.pathname);
      cancelAnimationFrame(frame);
      if (document.documentElement.classList.contains('still')) {
        window.scrollTo(0, top);
        return;
      }
      const from = window.scrollY;
      const distance = top - from;
      const duration = Math.min(1100, Math.max(450, Math.abs(distance) * 0.45));
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        window.scrollTo(0, from + distance * eased);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      cancelAnimationFrame(frame);
    };
  }, []);

  const setLang = (next) => {
    flushSync(() => setLangState(next));
    writeStored('bu-lang', next);
    if (!document.documentElement.classList.contains('still')) scrambleText();
  };
  // our own switch, like triptych.greenybeany.dev: animations run by default
  // (the system's reduce-motion setting is not consulted) and can be
  // switched off here; remembered per browser
  const setMotion = (next) => {
    setMotionState(next);
    document.documentElement.classList.toggle('still', !next);
    writeStored('bu-motion', next ? 'on' : 'off');
  };
  // the new theme spreads as a circle from the theme button (View
  // Transitions); instant without animations or where unsupported
  const setTheme = (next, from) => {
    const apply = () => {
      flushSync(() => setThemeState(next));
      document.documentElement.dataset.theme = next;
      writeStored('bu-theme', next);
    };
    const root = document.documentElement;
    if (!from || !document.startViewTransition || root.classList.contains('still')) {
      apply();
      return;
    }
    const box = from.getBoundingClientRect();
    const x = box.left + box.width / 2;
    const y = box.top + box.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.classList.add('theme-ripple');
    const transition = document.startViewTransition(apply);
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.4, 0, .2, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
    transition.finished.finally(() => root.classList.remove('theme-ripple'));
  };

  return (
    <LangContext.Provider value={lang}>
      <TopBar lang={lang} setLang={setLang} theme={theme} setTheme={setTheme} motion={motion} setMotion={setMotion} />
      <main id="top">
        <Hero />
        <BeforeAfter />
        <Features accent={accent} setAccent={setAccent} />
        <Schools />
        <Install />
        <MobileApp />
        <Faq />
      </main>
      <Footer />
    </LangContext.Provider>
  );
}
