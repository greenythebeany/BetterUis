#!/usr/bin/env node
// A state must be readable without colour (UIS requirement, and WCAG 1.4.1):
// within one family of state icons, two sysids that differ in tone must not
// share the same glyph. Exits 1 and lists the clashes otherwise.
//   node tools/check-icons.js
'use strict';

const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, '..', 'icons.js'), 'utf8');
const block = /const UF_ICON_MAP = \{([\s\S]*?)\n\s*\};/.exec(src);
if (!block) throw new Error('UF_ICON_MAP not found in icons.js');

const entries = [];
const line = /'([^']+)':\s*\{\s*icon:\s*'([^']+)'(?:,\s*tone:\s*'([^']+)')?/g;
for (let m; (m = line.exec(block[1]));) entries.push({ sysid: m[1], icon: m[2], tone: m[3] || '' });

// sysid prefixes whose icons stand for a state of the same thing
const FAMILIES = ['stav-', 'prihlaseni-', 'odevzdavarna-', 'base-email', 'dekorace-terminy-', 'vypis-'];
const clashes = [];
for (const family of FAMILIES) {
  const members = entries.filter((e) => e.sysid.startsWith(family));
  for (let i = 0; i < members.length; i++) {
    for (let j = i + 1; j < members.length; j++) {
      const a = members[i];
      const b = members[j];
      if (a.icon === b.icon && a.tone !== b.tone) clashes.push(`${a.sysid} / ${b.sysid}: both '${a.icon}'`);
    }
  }
}
// Rozpisy tém shows the section headings and the legend side by side
const rozpisy = entries.filter((e) => /^(dekorace-terminy-|prihlaseni-|pouze-prihlaseni)/.test(e.sysid));
for (let i = 0; i < rozpisy.length; i++) {
  for (let j = i + 1; j < rozpisy.length; j++) {
    const a = rozpisy[i];
    const b = rozpisy[j];
    const pair = `${a.sysid} / ${b.sysid}: both '${a.icon}'`;
    if (a.icon === b.icon && a.tone !== b.tone && !clashes.includes(pair)) clashes.push(pair);
  }
}

if (clashes.length) {
  console.error('State icons that differ only by colour:\n  ' + clashes.join('\n  '));
  process.exit(1);
}
console.log(`ok - ${entries.length} icons, no state told apart by colour alone`);
