// One switch for the Chrome Web Store link: flip STORE_LIVE to true once the
// listing is approved and the install buttons become real store links.
export const STORE_URL = 'https://chromewebstore.google.com/detail/lglhfnbkijbilfglhmmfinbommhcgcdc';
export const STORE_LIVE = true;

export const REPO_URL = 'https://github.com/greenythebeany/BetterUis';
export const RELEASE_URL = `${REPO_URL}/releases/latest`;
export const ISSUES_URL = `${REPO_URL}/issues`;
export const INSTALL_GUIDE_URL = `${REPO_URL}#installation`;

// Firefox Add-ons listing (live). Firefox for Android opens the Android
// page of the same listing, where "Add to Firefox" works on the phone.
export const FIREFOX_URL = 'https://addons.mozilla.org/firefox/addon/betteruis/';
export const FIREFOX_ANDROID_URL = 'https://addons.mozilla.org/android/addon/betteruis/';
export const FIREFOX_LIVE = true;

// Android app prototype (Flutter WebView with the BetterUis design). No
// public release yet - the section links the repository until there is one.
export const APP_REPO_URL = 'https://github.com/greenythebeany/BetterUis-App';
// the current Android build; bump APP_APK_VERSION with each app release
export const APP_APK_VERSION = '0.4.1';
export const APP_APK_URL = `${APP_REPO_URL}/releases/download/v${APP_APK_VERSION}/BetterUis-v${APP_APK_VERSION}.apk`;
// unsigned iOS build from the same release (sideloaded with the user's own
// Apple ID), and the guide for it
export const APP_IPA_URL = `${APP_REPO_URL}/releases/download/v${APP_APK_VERSION}/BetterUis-v${APP_APK_VERSION}-unsigned.ipa`;
export const APP_IOS_GUIDE_URL = `${APP_REPO_URL}/blob/main/docs/ios-sideload.md`;
