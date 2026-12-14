// Launch flags — flip these ON as features become ready for later updates.
//
// v1 Play Store release: the app ships FREE with no real Google Play Billing.
// Each flag is a single switch to reverse when ready.
//
// (The original note here said Speak scoring "isn't built yet" — that was true
// until 2026-08-18/20. It is built and verified on device now.)

// true (2026-08-24) → Speak is LIVE. Recording works on iOS and Android, the
//         pitch pipeline is built and self-tested, and the Conversations
//         lessons are wired.
//         ⚠️ Lesson CONTENT is placeholder Hmong with no audio yet — see
//         src/data/speakLessons.js. Flip back to false if that ships to users.
export const SPEAK_ENABLED = true

// true (2026-09-12) → monetization is LIVE. Flipped for the first Play release.
//
// WHAT THIS SWITCH ACTUALLY DOES, in one place, because it is easy to think it
// only shows a paywall:
//   • `isPro` stops being hardcoded true and starts coming from RevenueCat
//     (SubscriptionContext step 4). EVERY lock in the app derives from it.
//   • the daily quota ladder activates — guest 1 / free 3 / Pro unlimited, per
//     feature, from src/lib/quotaLimits.js.
//   • the paywall and upgrade UI appear (ProfilePage, QuotaWall, locked cards).
//
// WHAT IS FREE, and it is derived rather than listed: any speak CATEGORY with
// `free: true` (today: cat-greetings, 3 lessons), the tones group, and any
// reading GENRE with `free: true` (today: 'life'). Everything else needs Pro.
//
// ⚠️ THE ENTITLEMENT STRING HAS TO MATCH EXACTLY. SubscriptionContext checks
// `info.entitlements.active["KawmHmoob Pro"]`. If the RevenueCat dashboard
// spells it differently — a space, a case, a typo — a user pays, the purchase
// succeeds, and they stay locked out. That failure is silent and it is the worst
// one on this list, because the money moves and the access does not.
//
// ⚠️ AN EMPTY OFFERING IS A DEAD END. With no active offering in RevenueCat the
// paywall renders "No plans available right now." — a locked app with nowhere to
// pay. Verify the offering is live BEFORE shipping this build, not after.
//
// ⚠️ iOS IS NOT READY. EXPO_PUBLIC_RC_API_KEY_IOS is still unset; only the
// Android `goog_` key is configured (eas.json, production profile). This flag is
// safe for Play and NOT safe for an App Store build.
//
// TO REVERSE: set this to false. Everyone becomes Pro again and every wall
// disappears — no data migration, no refunds needed on the app side.
export const MONETIZATION_ENABLED = true

// true (2026-11-19) → ADS are WIRED IN. Author: "please wire in the ads … go
// ahead and do it now". What that means today, honestly:
//   • DEV BUILDS show Google TEST ads (rewarded on the sentence-builder wall,
//     interstitials after every 3rd finished lesson, incl. Vocab Practice).
//   • STORE BUILDS show NOTHING yet and don't even load the SDK, because the
//     real unit ids aren't in eas.json (guard at the top of ads()). Ads go live
//     the build after the author finishes notes/2026-11-18-ads-guide.md Part 2
//     (AdMob account → real App ID in app.json → unit ids in eas.json).
//   • The Play Console "contains ads" / advertising-ID declarations are needed
//     before the next upload regardless (they were already, see below).
// Was: false (2026-11-13) → ADS are BUILT and OFF.
//
// (original note) src/lib/ads.js is the whole
// feature; with this false it never loads the native module or requests an ad.
//
// WHAT TRUE DOES: a free (non-Pro) user gets an opt-in rewarded ad on the
// sentence-builder daily wall ("+3 rounds"), and an interstitial after every
// third finished lesson / story — never within 3 minutes of the last, never
// mid-exercise, never on the Pro purchase screen, NEVER for Pro.
//
// ⚠️ THE NATIVE SDK SHIPS IN THE NEXT BUILD EVEN WITH THIS FALSE. The package
// is installed and its config plugin is in app.json, so the next EAS build
// carries the Google Mobile Ads SDK, which merges
// com.google.android.gms.permission.AD_ID into the manifest. Before that build
// goes to Play: declare "contains ads" and the advertising ID in the Data safety
// form, or the release is rejected. The flag only stops the ads.
//
// ⚠️ BEFORE FLIPPING TO TRUE, ALL OF:
//   1. Replace the TEST App IDs in app.json (ca-app-pub-3940256099942544~…, Google's
//      public sample IDs) with your real AdMob App ID, then make a new EAS build.
//   2. Set EXPO_PUBLIC_ADMOB_REWARDED_ANDROID and
//      EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID on the production profile in
//      eas.json. Without them a store build shows NO ads (by design, not test ads).
//   3. Decide the Play Console target audience. Child-directed = Families policy.
//   4. EEA/UK users: a consent flow (AdsConsent) before personalised ads. Until
//      then every request is non-personalised.
//
// TO REVERSE: set false. Nothing else depends on it.
// 2026-12-08 (author: "Ads OFF this release", v1.1.0): back to false. app.json still has
// Google's SAMPLE App IDs and there are no real unit ids, so nothing could show anyway; false
// also stops the SDK loading and the dev-build test ads. Flip back after the ads guide Part 2.
export const ADS_ENABLED = false // was true (2026-11-19 → 2026-12-08); false 2026-11-13 → 2026-11-19
