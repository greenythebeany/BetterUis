#!/usr/bin/env node
// Keeps manifest.json in step with hosts.js: every "*://<host>/<path>" match
// pattern is expanded to the same path on every supported UIS host.
//   node tools/expand-hosts.js          rewrite manifest.json
//   node tools/expand-hosts.js --check  exit 1 if manifest.json is out of date
'use strict';

const fs = require('fs');
const path = require('path');
const { hosts } = require('../hosts.js');

const file = path.join(__dirname, '..', 'manifest.json');
const raw = fs.readFileSync(file, 'utf8');
const eol = raw.includes('\r\n') ? '\r\n' : '\n';
const manifest = JSON.parse(raw);

function expand(patterns) {
  const paths = [];
  for (const p of patterns) {
    const m = /^\*:\/\/[^/]+(\/.*)$/.exec(p);
    if (!m) throw new Error(`unexpected match pattern: ${p}`);
    if (!paths.includes(m[1])) paths.push(m[1]);
  }
  return paths.flatMap((p) => hosts.map((h) => `*://${h}${p}`));
}

manifest.host_permissions = expand(manifest.host_permissions);
manifest.content_scripts.forEach((cs) => { cs.matches = expand(cs.matches); });
manifest.web_accessible_resources.forEach((r) => { r.matches = expand(r.matches); });

const out = JSON.stringify(manifest, null, 2).replace(/\n/g, eol) + eol;
if (process.argv.includes('--check')) {
  if (out !== raw) {
    console.error('manifest.json is out of date - run node tools/expand-hosts.js');
    process.exit(1);
  }
} else {
  fs.writeFileSync(file, out);
}
