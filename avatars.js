// UIS has no "no photo" flag: for anyone without a photo, foto.pl?id=<person>
// serves the same stock picture (one per gender) under that person's own
// URL. So the pictures are told apart by their pixels: each foto.pl image is
// shrunk to a tiny greyscale signature and compared with the signatures of
// the two stock pictures (taken once from people known to show them, then
// kept). A match is redrawn as a bust in the school colour, as an SVG image
// in place of the photo, so every layout around it stays as it was. Until an
// image is sorted (style.css hides unsorted ones), nothing flashes.
(function () {
  'use strict';

  // people known to show the stock pictures, per school
  const REFERENCES = {
    stuba: { male: 72516, female: 4909 },
  };
  const KEY = 'betterais:stock-photos-v1';
  const W = 12;
  const H = 14;
  const MATCH = 6; // mean difference per pixel (0-255) still counted as the same
  const GIVE_UP_MS = 4000;

  const hosts = window.BetterAisHosts;
  const school = hosts && hosts.school(location.hostname);
  const refIds = school && REFERENCES[school.id];

  const root = document.documentElement;
  const PHOTOS = 'img[src*="foto.pl"]:not([data-ba-photo])';

  function mark(img, kind) {
    if (!img.hasAttribute('data-ba-photo')) img.setAttribute('data-ba-photo', kind);
  }

  function signature(img) {
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, W, H);
    const data = ctx.getImageData(0, 0, W, H).data;
    const out = [];
    for (let i = 0; i < data.length; i += 4) out.push(Math.round((data[i] + data[i + 1] + data[i + 2]) / 3));
    return out;
  }

  function distance(a, b) {
    if (!a || !b || a.length !== b.length) return Infinity;
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += Math.abs(a[i] - b[i]);
    return sum / a.length;
  }

  function loaded(img) {
    if (img.complete && img.naturalWidth) return Promise.resolve(img);
    return new Promise((resolve, reject) => {
      img.addEventListener('load', () => resolve(img), { once: true });
      img.addEventListener('error', reject, { once: true });
    });
  }

  let refsPromise = null;
  function references() {
    if (refsPromise) return refsPromise;
    refsPromise = (async () => {
      try {
        const kept = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (kept && kept.male && kept.female) return kept;
      } catch (_) { /* re-take them */ }
      const refs = {};
      await Promise.all(Object.entries(refIds).map(async ([kind, id]) => {
        const img = new Image();
        // signed out, /auth/ answers 403 - the public pages serve the same
        // pictures under /lide/
        img.src = `${location.pathname.startsWith('/auth/') ? '/auth' : ''}/lide/foto.pl?id=${id}`;
        await loaded(img);
        refs[kind] = signature(img);
      }));
      try { localStorage.setItem(KEY, JSON.stringify(refs)); } catch (_) { /* fine */ }
      return refs;
    })();
    return refsPromise;
  }

  // ---- the drawing -----------------------------------------------------------
  const probe = document.createElement('canvas').getContext('2d');
  function rgb(color, fallback) {
    probe.fillStyle = fallback;
    probe.fillStyle = color || fallback;
    const hex = probe.fillStyle;
    if (hex[0] !== '#') return rgb(fallback, '#7a1030');
    return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  }
  const mix = (a, b, share) => '#' + a.map((v, i) => Math.round(v * share + b[i] * (1 - share)).toString(16).padStart(2, '0')).join('');

  const BODY = '<path fill="{cloth}" d="M18 240c2-34 26-54 64-62 4 12 10 20 18 20s14-8 18-20c38 8 62 28 64 62z"/>';
  const NECK =
    '<path fill="#efd3bf" d="M84 146v32c4 13 10 20 16 20s12-7 16-20v-32z"/>' +
    '<path fill="#ddb79e" d="M84 150c5 9 10 13 16 13s11-4 16-13v12c-5 6-10 9-16 9s-11-3-16-9z"/>';
  const FACE = '<path fill="#efd3bf" d="M100 56c24 0 38 18 38 48 0 34-17 54-38 54s-38-20-38-54c0-30 14-48 38-48z"/>';
  const BUST = {
    male:
      BODY + NECK +
      '<ellipse fill="#efd3bf" cx="63" cy="108" rx="7" ry="11"/><ellipse fill="#efd3bf" cx="137" cy="108" rx="7" ry="11"/>' +
      FACE +
      '<path fill="{hair}" d="M61 106c-5-34 11-60 41-60 27 0 43 19 38 56-2-9-5-16-9-20-13 7-35 9-53 3-9 4-14 11-17 21z"/>',
    female:
      '<path fill="{hair}" d="M100 44c32 0 49 24 48 60-1 30 2 56 16 80-14 10-36 10-50 0h-28c-14 10-36 10-50 0 14-24 17-50 16-80-1-36 16-60 48-60z"/>' +
      BODY +
      '<path fill="{hair}" d="M52 120c1 24-2 46-14 66 10 7 24 9 36 5 4-20 4-42 0-64z"/>' +
      '<path fill="{hair}" d="M148 120c-1 24 2 46 14 66-10 7-24 9-36 5-4-20-4-42 0-64z"/>' +
      NECK + FACE +
      '<path fill="{hair}" d="M61 110c-4-34 12-56 40-56 25 0 40 18 38 46-8-14-22-24-42-26-8 14-20 27-36 36z"/>',
  };

  function drawing(kind) {
    const dark = root.classList.contains('dark-mode');
    const link = rgb(getComputedStyle(root).getPropertyValue('--link').trim(), '#7a1030');
    const c = dark
      ? { bg1: mix(link, [21, 18, 26], 0.3), bg2: mix(link, [42, 37, 48], 0.48), hair: '#24191a', cloth: mix(link, [255, 255, 255], 0.75) }
      : { bg1: mix(link, [255, 255, 255], 0.18), bg2: mix(link, [255, 255, 255], 0.06), hair: '#3d2c28', cloth: mix(link, [0, 0, 0], 1) };
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="240" viewBox="0 0 200 240">' +
      `<defs><radialGradient id="g" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="${c.bg2}"/><stop offset="1" stop-color="${c.bg1}"/></radialGradient></defs>` +
      '<rect width="200" height="240" fill="url(#g)"/>' +
      BUST[kind].replace(/\{hair\}/g, c.hair).replace(/\{cloth\}/g, c.cloth) +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function paint(img) {
    img.src = drawing(img.getAttribute('data-ba-photo'));
  }

  // ---- sorting the photos ----------------------------------------------------
  async function sort(img) {
    img.setAttribute('data-ba-photo', 'pending');
    try {
      const [refs] = await Promise.all([references(), loaded(img)]);
      const sig = signature(img);
      const kind = Object.keys(refs).find((k) => distance(sig, refs[k]) < MATCH);
      img.setAttribute('data-ba-photo', kind || 'real');
      if (kind) paint(img);
    } catch (_) {
      img.setAttribute('data-ba-photo', 'real');
    }
  }

  function scan() {
    document.querySelectorAll(PHOTOS).forEach((img) => {
      if (refIds) sort(img);
      else mark(img, 'real');
    });
  }

  function start() {
    scan();
    // never keep a photo hidden for long, whatever happened
    setTimeout(() => {
      document.querySelectorAll('img[src*="foto.pl"]:is(:not([data-ba-photo]), [data-ba-photo="pending"])')
        .forEach((img) => img.setAttribute('data-ba-photo', 'real'));
    }, GIVE_UP_MS);
    // theme or accent changed: redraw
    new MutationObserver(() => {
      document.querySelectorAll('img[data-ba-photo="male"], img[data-ba-photo="female"]').forEach(paint);
    }).observe(root, { attributes: true, attributeFilter: ['class', 'style'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
