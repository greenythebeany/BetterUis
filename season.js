// UIS's seasonal greeting (div.uis-be-happy on the home pages). style.css
// turns it into a card; here the Christmas one (picture stjomek.svg) gets a
// drawn tree in the theme colours instead of the stock clip-art, and the
// page gets a light snowfall. The snow is a fixed canvas with
// pointer-events:none, so it never covers a click; it only runs while the
// popup's Animácie switch is on (html[data-motion]), like motion.js.
(function () {
  'use strict';

  const TREE = `<svg class="ba-tree" viewBox="0 0 120 150" aria-hidden="true">
    <defs>
      <linearGradient id="bt-g0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8a52"/><stop offset="1" stop-color="#17502d"/></linearGradient>
      <linearGradient id="bt-g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#36985b"/><stop offset="1" stop-color="#1a5a33"/></linearGradient>
      <linearGradient id="bt-g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3da564"/><stop offset="1" stop-color="#1e6439"/></linearGradient>
      <linearGradient id="bt-g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46b06d"/><stop offset="1" stop-color="#226d3f"/></linearGradient>
      <linearGradient id="bt-star" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b0"/><stop offset=".5" stop-color="#ffd24a"/><stop offset="1" stop-color="#e8a317"/></linearGradient>
      <radialGradient id="bt-halo"><stop offset="0" stop-color="#ffe08a" stop-opacity=".55"/><stop offset="1" stop-color="#ffe08a" stop-opacity="0"/></radialGradient>
      <filter id="bt-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
    </defs>
    <ellipse cx="60" cy="140" rx="46" ry="5" fill="#000" opacity=".18"/>
    <rect x="53" y="118" width="14" height="20" rx="2.5" fill="#6b4529"/>
    <rect x="53" y="118" width="6" height="20" rx="2" fill="#8a5c38"/>
    <path d="M60 78 Q78.2 109.0 112.0 125.0 Q107.7 132.0 103.3 125.0 Q99.0 132.0 94.7 126.5 Q90.3 132.0 86.0 126.5 Q81.7 132.0 77.3 126.5 Q73.0 132.0 68.7 126.5 Q64.3 132.0 60.0 126.5 Q55.7 132.0 51.3 126.5 Q47.0 132.0 42.7 126.5 Q38.3 132.0 34.0 126.5 Q29.7 132.0 25.3 126.5 Q21.0 132.0 16.7 126.5 Q12.3 132.0 8.0 125.0 Q41.8 109.0 60 78 Z" fill="url(#bt-g0)"/>
    <path d="M60 78 Q78.2 109.0 112.0 125.0 Q107.7 132.0 103.3 125.0 Q99.0 132.0 94.7 126.5 Q90.3 132.0 86.0 126.5 Q81.7 132.0 77.3 126.5 Q73.0 132.0 68.7 126.5 Q64.3 132.0 60.0 125.0 Z" fill="#05301a" opacity=".28"/>
    <path d="M60 77 Q68.7 87.9 81.8 96.0 Q76.4 100.5 70.9 95.5 Q65.5 98.5 60.0 95.5 Q54.5 100.5 49.1 95.5 Q43.6 98.5 38.2 96.0 Q51.3 87.9 60 77 Z" fill="#fbfdff" opacity=".93"/>
    <path d="M31.7 103.0 Q36.4 109.0 41.1 104.8 Q45.8 107.2 50.6 104.8 Q55.3 109.0 60.0 104.8 Q64.7 107.2 69.4 104.8 Q74.2 109.0 78.9 104.8 Q83.6 107.2 88.3 104.8 L88.3 101.0 L31.7 101.0 Z" fill="#fbfdff" opacity=".92"/>
    <path d="M60 54 Q75.0 85.0 103.0 101.0 Q98.7 108.0 94.4 101.0 Q90.1 108.0 85.8 102.5 Q81.5 108.0 77.2 102.5 Q72.9 108.0 68.6 102.5 Q64.3 108.0 60.0 102.5 Q55.7 108.0 51.4 102.5 Q47.1 108.0 42.8 102.5 Q38.5 108.0 34.2 102.5 Q29.9 108.0 25.6 102.5 Q21.3 108.0 17.0 101.0 Q45.0 85.0 60 54 Z" fill="url(#bt-g1)"/>
    <path d="M60 54 Q75.0 85.0 103.0 101.0 Q98.7 108.0 94.4 101.0 Q90.1 108.0 85.8 102.5 Q81.5 108.0 77.2 102.5 Q72.9 108.0 68.6 102.5 Q64.3 108.0 60.0 101.0 Z" fill="#05301a" opacity=".28"/>
    <path d="M60 53 Q67.2 63.9 78.1 72.0 Q73.5 76.5 69.0 71.5 Q64.5 74.5 60.0 71.5 Q55.5 76.5 51.0 71.5 Q46.5 74.5 41.9 72.0 Q52.8 63.9 60 53 Z" fill="#fbfdff" opacity=".93"/>
    <path d="M36.6 79.0 Q40.5 85.0 44.4 80.8 Q48.3 83.2 52.2 80.8 Q56.1 85.0 60.0 80.8 Q63.9 83.2 67.8 80.8 Q71.7 85.0 75.6 80.8 Q79.5 83.2 83.4 80.8 L83.4 77.0 L36.6 77.0 Z" fill="#fbfdff" opacity=".92"/>
    <path d="M60 32 Q71.5 61.8 93.0 77.0 Q88.9 84.0 84.8 77.0 Q80.6 84.0 76.5 78.5 Q72.4 84.0 68.2 78.5 Q64.1 84.0 60.0 78.5 Q55.9 84.0 51.8 78.5 Q47.6 84.0 43.5 78.5 Q39.4 84.0 35.2 78.5 Q31.1 84.0 27.0 77.0 Q48.5 61.8 60 32 Z" fill="url(#bt-g2)"/>
    <path d="M60 32 Q71.5 61.8 93.0 77.0 Q88.9 84.0 84.8 77.0 Q80.6 84.0 76.5 78.5 Q72.4 84.0 68.2 78.5 Q64.1 84.0 60.0 77.0 Z" fill="#05301a" opacity=".28"/>
    <path d="M60 31 Q65.5 41.5 73.9 49.3 Q70.4 53.8 66.9 48.8 Q63.5 51.8 60.0 48.8 Q56.5 53.8 53.1 48.8 Q49.6 51.8 46.1 49.3 Q54.5 41.5 60 31 Z" fill="#fbfdff" opacity=".93"/>
    <path d="M43.8 53.0 Q46.5 59.0 49.2 54.8 Q51.9 57.2 54.6 54.8 Q57.3 59.0 60.0 54.8 Q62.7 57.2 65.4 54.8 Q68.1 59.0 70.8 54.8 Q73.5 57.2 76.2 54.8 L76.2 51.0 L43.8 51.0 Z" fill="#fbfdff" opacity=".92"/>
    <path d="M60 12 Q68.0 38.0 83.0 51.0 Q79.2 58.0 75.3 51.0 Q71.5 58.0 67.7 52.5 Q63.8 58.0 60.0 52.5 Q56.2 58.0 52.3 52.5 Q48.5 58.0 44.7 52.5 Q40.8 58.0 37.0 51.0 Q52.0 38.0 60 12 Z" fill="url(#bt-g3)"/>
    <path d="M60 12 Q68.0 38.0 83.0 51.0 Q79.2 58.0 75.3 51.0 Q71.5 58.0 67.7 52.5 Q63.8 58.0 60.0 51.0 Z" fill="#05301a" opacity=".28"/>
    <path d="M60 11 Q63.9 20.3 69.7 27.1 Q67.2 31.6 64.8 26.6 Q62.4 29.6 60.0 26.6 Q57.6 31.6 55.2 26.6 Q52.8 29.6 50.3 27.1 Q56.1 20.3 60 11 Z" fill="#fbfdff" opacity=".93"/>
    <g fill="none" stroke="#d9b45a" stroke-width="1.1" stroke-linecap="round" opacity=".85"><path d="M19.4 105.5 Q62.1 115.5 104.7 111.5" /><path d="M26.5 81.5 Q61.7 91.5 97.0 87.5" /><path d="M34.3 58.4 Q61.3 68.3 88.4 64.2" /></g>
    <g filter="url(#bt-glow)" opacity=".9"><circle class="ba-tree-light" cx="30.1" cy="109.4" r="3.4" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="51.4" cy="112.6" r="3.4" style="fill:#fff4d6"/><circle class="ba-tree-light" cx="72.7" cy="114.1" r="3.4" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="94.1" cy="113.9" r="3.4" style="fill:#ffb3c6"/><circle class="ba-tree-light" cx="33.5" cy="85.0" r="3.4" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="47.6" cy="87.8" r="3.4" style="fill:#fff4d6"/><circle class="ba-tree-light" cx="61.7" cy="89.6" r="3.4" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="75.8" cy="90.2" r="3.4" style="fill:#ffb3c6"/><circle class="ba-tree-light" cx="89.9" cy="89.8" r="3.4" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="38.8" cy="61.5" r="3.4" style="fill:#fff4d6"/><circle class="ba-tree-light" cx="47.8" cy="64.1" r="3.4" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="56.8" cy="65.8" r="3.4" style="fill:#ffb3c6"/><circle class="ba-tree-light" cx="65.8" cy="66.8" r="3.4" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="74.8" cy="66.9" r="3.4" style="fill:#fff4d6"/><circle class="ba-tree-light" cx="83.9" cy="66.3" r="3.4" style="fill:#ffd66b"/></g>
    <g><circle class="ba-tree-light" cx="30.1" cy="109.4" r="2.1" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="51.4" cy="112.6" r="2.1" style="fill:#fff4d6"/><circle class="ba-tree-light" cx="72.7" cy="114.1" r="2.1" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="94.1" cy="113.9" r="2.1" style="fill:#ffb3c6"/><circle class="ba-tree-light" cx="33.5" cy="85.0" r="2.1" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="47.6" cy="87.8" r="2.1" style="fill:#fff4d6"/><circle class="ba-tree-light" cx="61.7" cy="89.6" r="2.1" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="75.8" cy="90.2" r="2.1" style="fill:#ffb3c6"/><circle class="ba-tree-light" cx="89.9" cy="89.8" r="2.1" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="38.8" cy="61.5" r="2.1" style="fill:#fff4d6"/><circle class="ba-tree-light" cx="47.8" cy="64.1" r="2.1" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="56.8" cy="65.8" r="2.1" style="fill:#ffb3c6"/><circle class="ba-tree-light" cx="65.8" cy="66.8" r="2.1" style="fill:#ffd66b"/><circle class="ba-tree-light" cx="74.8" cy="66.9" r="2.1" style="fill:#fff4d6"/><circle class="ba-tree-light" cx="83.9" cy="66.3" r="2.1" style="fill:#ffd66b"/></g>
    <circle cx="48" cy="46" r="3.6" style="fill:var(--link)"/><circle cx="46.7" cy="44.6" r="1.2" fill="#fff" opacity=".6"/><rect x="46.8" y="40.8" width="2.4" height="2" rx=".5" fill="#c9a24a"/><circle cx="70" cy="66" r="4.2" style="fill:#e9b949"/><circle cx="68.5" cy="64.4" r="1.4" fill="#fff" opacity=".6"/><rect x="68.8" y="60.2" width="2.4" height="2" rx=".5" fill="#c9a24a"/><circle cx="42" cy="92" r="4.6" style="fill:var(--link)"/><circle cx="40.4" cy="90.3" r="1.5" fill="#fff" opacity=".6"/><rect x="40.8" y="85.8" width="2.4" height="2" rx=".5" fill="#c9a24a"/><circle cx="83" cy="96" r="4" style="fill:var(--link)"/><circle cx="81.6" cy="94.5" r="1.3" fill="#fff" opacity=".6"/><rect x="81.8" y="90.4" width="2.4" height="2" rx=".5" fill="#c9a24a"/><circle cx="60" cy="118" r="4.8" style="fill:#e9b949"/><circle cx="58.3" cy="116.2" r="1.6" fill="#fff" opacity=".6"/><rect x="58.8" y="111.6" width="2.4" height="2" rx=".5" fill="#c9a24a"/><circle cx="30" cy="118" r="4.2" style="fill:#e9b949"/><circle cx="28.5" cy="116.4" r="1.4" fill="#fff" opacity=".6"/><rect x="28.8" y="112.2" width="2.4" height="2" rx=".5" fill="#c9a24a"/><circle cx="92" cy="122" r="4.4" style="fill:var(--link)"/><circle cx="90.5" cy="120.3" r="1.5" fill="#fff" opacity=".6"/><rect x="90.8" y="116.0" width="2.4" height="2" rx=".5" fill="#c9a24a"/>
    <rect x="16" y="124" width="22" height="16" rx="2" style="fill:var(--link)"/><rect x="25" y="124" width="4" height="16" fill="#f3cf6a"/><rect x="14.5" y="121" width="25" height="5" rx="1.5" style="fill:var(--link)"/><rect x="25" y="121" width="4" height="5" fill="#f3cf6a"/><path d="M27 121 C22 114 17 118 23 121 M27 121 C32 114 37 118 31 121" fill="none" stroke="#f3cf6a" stroke-width="1.8" stroke-linecap="round"/>
    <rect x="84" y="128" width="20" height="12" rx="2" fill="#e9b949"/><rect x="92" y="128" width="4" height="12" style="fill:var(--link)"/><rect x="82.5" y="125.5" width="23" height="4.5" rx="1.5" fill="#f3cf6a"/><rect x="92" y="125.5" width="4" height="4.5" style="fill:var(--link)"/><path d="M94 125.5 C90 120 85 123 91 125.5 M94 125.5 C98 120 103 123 97 125.5" fill="none" style="stroke:var(--link)" stroke-width="1.6" stroke-linecap="round"/>
    <circle class="ba-tree-halo" cx="60" cy="13" r="20" fill="url(#bt-halo)"/>
    <path class="ba-tree-star" d="M60.0 2.0 L62.7 9.3 L70.5 9.6 L64.4 14.4 L66.5 21.9 L60.0 17.6 L53.5 21.9 L55.6 14.4 L49.5 9.6 L57.3 9.3 Z" fill="url(#bt-star)" stroke="#d99a10" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M57 9 L59 7" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>
  </svg>`;

  function motionOn() {
    return document.documentElement.getAttribute('data-motion') !== 'off';
  }

  function snow() {
    if (document.getElementById('ba-snow')) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'ba-snow';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, flakes = [], last = 0, raf = 0;

    // a six-armed crystal, drawn once per colour into a sprite and then
    // stamped (rotated, scaled) - real snowflake shapes for the near flakes,
    // soft dots for the far ones
    const SPRITE = 64;
    const sprites = {};
    function sprite(color) {
      if (sprites[color]) return sprites[color];
      const c = document.createElement('canvas');
      c.width = c.height = SPRITE;
      const g = c.getContext('2d');
      g.translate(SPRITE / 2, SPRITE / 2);
      g.strokeStyle = color; g.lineCap = 'round';
      g.shadowColor = color; g.shadowBlur = 3;
      const R = SPRITE / 2 - 4;
      for (let k = 0; k < 6; k++) {
        g.save(); g.rotate((k * Math.PI) / 3);
        g.lineWidth = 3.2;
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -R); g.stroke();
        g.lineWidth = 2.4;
        for (const [at, len] of [[0.38, 0.30], [0.66, 0.22]]) {
          g.beginPath();
          g.moveTo(0, -R * at); g.lineTo(-R * len, -R * (at + len * 0.75));
          g.moveTo(0, -R * at); g.lineTo(R * len, -R * (at + len * 0.75));
          g.stroke();
        }
        g.restore();
      }
      g.fillStyle = color; g.beginPath(); g.arc(0, 0, 3.4, 0, Math.PI * 2); g.fill();
      return (sprites[color] = c);
    }

    function flake(anyY) {
      const crystal = Math.random() < 0.55;
      const r = crystal ? 4 + Math.random() * 6 : 0.9 + Math.random() * 1.8;
      return {
        x: Math.random() * w,
        y: anyY ? Math.random() * h : -14,
        r,
        crystal,
        vy: crystal ? 22 + r * 4 + Math.random() * 14 : 14 + r * 10 + Math.random() * 8, // px per second
        sway: 8 + Math.random() * 20,
        phase: Math.random() * Math.PI * 2,
        freq: 0.35 + Math.random() * 0.55,
        rot: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 1.2,
        a: crystal ? 0.55 + Math.random() * 0.4 : 0.35 + Math.random() * 0.4,
      };
    }

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, Math.max(26, (w * h) / 20000)));
      while (flakes.length < n) flakes.push(flake(true));
      flakes.length = n;
    }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const dark = document.documentElement.classList.contains('dark-mode');
      const rgb = dark ? '255,255,255' : '138,156,186';
      const img = sprite(`rgb(${rgb})`);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.phase += f.freq * dt;
        f.rot += f.spin * dt;
        const x = f.x + Math.sin(f.phase) * f.sway;
        if (f.y > h + 14) Object.assign(f, flake(false));
        if (f.crystal) {
          ctx.save();
          ctx.globalAlpha = dark ? f.a : f.a * 0.85;
          ctx.translate(x, f.y); ctx.rotate(f.rot);
          ctx.drawImage(img, -f.r, -f.r, f.r * 2, f.r * 2);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb},${dark ? f.a : f.a * 0.8})`;
          ctx.fill();
        }
      }
    }

    function start() { if (!raf) { last = 0; canvas.style.display = ''; raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; canvas.style.display = 'none'; }

    resize();
    window.addEventListener('resize', resize);
    // the popup's Animácie switch can flip while the page is open
    new MutationObserver(() => (motionOn() ? start() : stop()))
      .observe(document.documentElement, { attributes: true, attributeFilter: ['data-motion'] });
    motionOn() ? start() : stop();
  }

  function init() {
    const box = document.querySelector('.uis-be-happy');
    if (!box) return;
    const img = box.querySelector(':scope > img[src*="/img/special/stjomek"]');
    if (!img) return; // another season's picture: the card style alone applies
    img.insertAdjacentHTML('afterend', TREE);
    img.remove();
    snow();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
