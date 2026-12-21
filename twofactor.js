// Two-factor setup (system/nastaveni_totp.pl), step "Inštalácia aplikácie".
// UIS lays the recommended apps out as a grid: one column per platform
// (a logo on top - Android on a white square, a black Apple), each app
// repeated once per platform, empty cells where an app is missing. Rebuilt
// as one row per app - its icon and name, then a chip per platform that
// links to that platform's store page. The site's own <a> elements are
// moved into the chips (same href, same target), nothing is fetched.
// Platform names come from the logos' alt text, so every UIS language works.
(function () {
  'use strict';

  // Tabler Icons (MIT), outline set - Tabler has no filled Android
  const STROKE = 'viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" ' +
    'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"';
  const BRAND = {
    android: `<svg ${STROKE}><path d="M4 10l0 6"/><path d="M20 10l0 6"/><path d="M7 9h10v8a1 1 0 0 1 -1 1h-8a1 1 0 0 1 -1 -1v-8a5 5 0 0 1 10 0"/><path d="M8 3l1 2"/><path d="M16 3l-1 2"/><path d="M9 18l0 3"/><path d="M15 18l0 3"/></svg>`,
    apple: `<svg ${STROKE}><path d="M8.286 7.008c-3.216 0 -4.286 3.23 -4.286 5.92c0 3.229 2.143 8.072 4.286 8.072c1.165 -.05 1.799 -.538 3.214 -.538c1.406 0 1.607 .538 3.214 .538s4.286 -3.229 4.286 -5.381c-.03 -.011 -2.649 -.434 -2.679 -3.23c-.02 -2.335 2.589 -3.179 2.679 -3.228c-1.096 -1.606 -3.162 -2.113 -3.75 -2.153c-1.535 -.12 -3.032 1.077 -3.75 1.077c-.729 0 -2.036 -1.077 -3.214 -1.077"/><path d="M12 4a2 2 0 0 0 2 -2a2 2 0 0 0 -2 2"/></svg>`,
    windows: `<svg ${STROKE}><path d="M17.8 20l-12 -1.5c-1 -.1 -1.8 -.9 -1.8 -1.9v-9.2c0 -1 .8 -1.8 1.8 -1.9l12 -1.5c1.2 -.1 2.2 .8 2.2 1.9v12.1c0 1.2 -1.1 2.1 -2.2 1.9l0 .1"/><path d="M12 5l0 14"/><path d="M4 12l16 0"/></svg>`,
    linux: `<svg ${STROKE}><path d="M8.5 7a3.5 3.5 0 0 1 7 0c0 2 1.1 3.8 2 5l3 4l-1.5 -1c0 3.5 -3 6 -7 6s-7 -2.5 -7 -6l-1.5 1l3 -4c.9 -1.2 2 -3 2 -5"/><path d="M11.25 10l.75 -.5l.75 .5l-.75 .5l-.75 -.5"/></svg>`,
  };

  // which brand icon a platform logo stands for - by the logo file, not its
  // (translated) alt text
  function brandOf(logo) {
    const src = logo.getAttribute('src') || '';
    if (/android/.test(src)) return 'android';
    if (/apple/.test(src)) return 'apple';
    if (/windows/.test(src)) return 'windows';
    if (/linux/.test(src)) return 'linux';
    return null;
  }

  function rebuild(grid) {
    const logos = Array.from(grid.querySelectorAll(':scope > img.platform-logo'));
    if (!logos.length) return;
    const platforms = logos.map((img) => ({ name: img.alt || img.title || '', brand: brandOf(img) }));
    const cells = Array.from(grid.children).filter((el) => !logos.includes(el));

    // one entry per app, in the order UIS lists them
    const apps = [];
    cells.forEach((cell, i) => {
      if (cell.tagName !== 'A') return;
      const platform = platforms[i % platforms.length];
      const icon = cell.querySelector('img');
      const name = cell.textContent.trim();
      let app = apps.find((a) => a.name === name);
      if (!app) {
        app = { name, icon, links: [] };
        apps.push(app);
      } else if (icon) {
        icon.remove();
      }
      app.links.push({ a: cell, platform });
    });
    if (!apps.length) return;

    const list = document.createElement('div');
    list.className = 'ba-2fa-apps';
    apps.forEach((app) => {
      const row = document.createElement('div');
      row.className = 'ba-2fa-app';
      if (app.icon) {
        app.icon.classList.add('ba-2fa-app-icon');
        app.icon.alt = '';
        row.append(app.icon);
      }
      const name = document.createElement('span');
      name.className = 'ba-2fa-app-name';
      name.textContent = app.name;
      row.append(name);
      const stores = document.createElement('span');
      stores.className = 'ba-2fa-stores';
      app.links.forEach(({ a, platform }) => {
        a.replaceChildren();
        a.className = 'ba-2fa-store';
        a.rel = 'noopener noreferrer';
        a.title = `${app.name} – ${platform.name}`;
        if (BRAND[platform.brand]) a.append(window.BetterAisDom.parseMarkup(BRAND[platform.brand]));
        a.append(platform.name);
        stores.append(a);
      });
      row.append(stores);
      list.append(row);
    });
    grid.before(list);
    grid.hidden = true;
  }

  function run() {
    document.querySelectorAll('.auth-apps').forEach(rebuild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
