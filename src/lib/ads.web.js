// ADS — the web build. No ads on web, ever. Added 2026-11-13.
//
// ⚠️ WHY THIS FILE EXISTS RATHER THAN A Platform.OS CHECK IN ads.js. Metro
// resolves every require() at BUNDLE time, guarded or not, and
// react-native-google-mobile-ads has no web build: its native specs import deep
// react-native/Libraries/… paths that react-native-web does not provide. A
// runtime guard would still pull the package into the web bundle and can fail
// `npm run build:web`. The .web.js extension means Metro never resolves it.
//
// Same API as ads.js, permanently inactive. Keep the two in sync.

export function useAds() {
  return {
    active: false,
    showRewarded: () => Promise.resolve(false),
    noteCompletion: () => {},
  }
}

// The before-ad (2026-11-23, see ads.js). Nothing on web.
export function useAdBeforeStart() {}
