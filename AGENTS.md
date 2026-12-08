# AGENTS.md – BetterUis (browser extension + website)

Instructions for any AI coding agent (Claude Code, Codex/ChatGPT, Copilot, …)
working in this repository. Read this file first, then the private notes below.

## Start here
1. If `docs/agent-notes.local.md` exists, read it: the maintainer's working
   rules and the current state of work (not in git, never commit it).
2. `git status` and `git log --oneline -10` to see what changed lately.
3. When you stop, add a short entry to the "Handoff log" in
   `docs/agent-notes.local.md`: what you did, what is left, anything
   half-done. The next agent (maybe a different AI) continues from there.

## What this is
BetterUis restyles UIS (the university information system by IS4U) –
is.stuba.sk and the UIS of other schools (list in `hosts.js`). Manifest V3
extension for Chrome/Edge/Brave/Opera and Firefox; no build step, plain JS/CSS.

- `manifest.json` – content scripts and host matches. Host matches are
  generated from `hosts.js`: run `node tools/expand-hosts.js` after changing
  hosts, `node tools/expand-hosts.js --check` to verify.
- Content scripts load in manifest order; `hosts.js` and `logos.js` come
  first. `style.css` / `themes.css` / `nothing.css` – the design.
- `popup.html` + `popup.js` – settings popup. `i18n.js` – sk/cz/en texts.
- `icons.js` – status icons; `node tools/check-icons.js` must pass (a status
  may not differ by colour alone).
- `whatsnew.js` – release notes shown after an update.
- `_locales/*/messages.json` – store name/description.
- `site/` – website (React + Vite) at betteruis.greenybeany.dev, deployed by
  `.github/workflows/pages.yml` on push to `main`. `site/src/config.js` holds
  store/release/app links and versions. Build check: `cd site && npm run build`.
- `docs/store/`, `docs/chrome-store-listing.md` – store images and texts.

The mobile app lives in a separate repo: `greenythebeany/BetterUis-App`
(Flutter; local clone `../BetterUis-App`). It injects
these extension files; CI copies them from this repo's `main`.

## Rules
- Match existing style; no new libraries or build tools without being asked.
- Store listings must not list school names (Chrome rejected 6.0.0 for
  "keyword stuffing").
- Never commit `BetterAis.zip`, `.claude/`, signing keys, passwords or tokens.
- Commit or push only when the maintainer says so, each time.
- Screenshots for stores/website must not show real personal data (use a
  placeholder avatar and name).
