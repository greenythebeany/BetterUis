// Second half of the popup's "Apply & reload page" button. The popup can't
// reload the extension AND the tab itself: chrome.runtime.reload() tears the
// popup down instantly, before it gets to touch the tab. So the popup notes
// which tab to refresh (pendingReloadTab) and reloads the extension; this
// script starts with the freshly loaded extension, picks the note up and
// hard-reloads that tab, so it runs on the files just re-read from disk.
async function reloadPendingTab() {
  const { pendingReloadTab } = await chrome.storage.local.get('pendingReloadTab');
  if (pendingReloadTab === undefined) return;
  await chrome.storage.local.remove('pendingReloadTab');
  try {
    await chrome.tabs.reload(pendingReloadTab, { bypassCache: true });
  } catch (_) {
    // the tab was closed meanwhile - nothing to refresh
  }
}

chrome.runtime.onInstalled.addListener(reloadPendingTab);

// "What's new" (whatsnew.js): the browser updated BetterUis - the next UIS
// page shows this version's notes once. Not on a fresh install, and not
// when the version didn't change (reloading an unpacked folder).
chrome.runtime.onInstalled.addListener((details) => {
  const version = chrome.runtime.getManifest().version;
  if (details.reason === 'update' && details.previousVersion && details.previousVersion !== version) {
    chrome.storage.local.set({ whatsNew: version });
  }
});
chrome.runtime.onStartup.addListener(reloadPendingTab);
// also on any plain worker start, in case the install event was missed
reloadPendingTab();

// Update check (update.js): Chrome's service worker imports it here;
// Firefox loads it as the first background script instead.
if (typeof self.BetterUisUpdate === 'undefined' && typeof importScripts === 'function') {
  importScripts('update.js');
}

async function refreshUpdateBadge() {
  if (!self.BetterUisUpdate) return;
  self.BetterUisUpdate.updateBadge(await self.BetterUisUpdate.check(false));
}

chrome.runtime.onStartup.addListener(refreshUpdateBadge);
chrome.runtime.onInstalled.addListener(refreshUpdateBadge);
refreshUpdateBadge();
