// Universities running UIS (IS4U's Univerzitný informačný systém) that BetterUis
// supports. Every school serves the same markup, so one stylesheet fits all;
// STU gets its heritage maroon as the default accent. A school with `logo`
// has its own vector mark in style.css (html[data-logo]), drawn with the
// school's permission (MENDELU: 12/2026); the rest keep the school name the
// site prints next to the UIS wordmark. tools/expand-hosts.js copies this list into manifest.json.
(function () {
  'use strict';

  const SCHOOLS = [
    { host: 'is.stuba.sk', id: 'stuba', short: 'STU', link: '#7a1030' },
    { host: 'is.mendelu.cz', id: 'mendelu', short: 'MENDELU', logo: true },
    { host: 'is.czu.cz', id: 'czu', short: 'ČZU', logo: true },
    { host: 'insis.vse.cz', id: 'vse', short: 'VŠE', logo: true },
    { host: 'is.uniag.sk', id: 'uniag', short: 'SPU', logo: true },
    { host: 'is.tuzvo.sk', id: 'tuzvo', short: 'TUZVO', logo: true },
    { host: 'is.euba.sk', id: 'euba', short: 'EU', logo: true, link: '#00adbd', darkLink: '#00adbd' },
    { host: 'is.paneurouni.com', id: 'paneurouni', short: 'PEVŠ', logo: true },
    { host: 'is.vskk.cz', id: 'vskk', short: 'VŠKK', logo: true, link: '#6d28d9' },
  ];
  const DEFAULT_LINK = '#1f5fbf';

  function school(hostname) {
    const host = String(hostname || '').toLowerCase();
    return SCHOOLS.find((s) => s.host === host) || null;
  }

  const api = {
    SCHOOLS,
    hosts: SCHOOLS.map((s) => s.host),
    school,
    isUis: (hostname) => !!school(hostname),
    defaultLink: (hostname) => (school(hostname) || {}).link || DEFAULT_LINK,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.BetterAisHosts = api;
})();
