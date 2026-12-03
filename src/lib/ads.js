// ADS — AdMob via react-native-google-mobile-ads@16.5.0. Added 2026-11-13.
//
// ⚠️ OFF UNTIL ADS_ENABLED IS FLIPPED (src/lib/launch.js). With the flag false,
// nothing here loads the native module, initialises the SDK or requests an ad.
// The package is still compiled into the next native build either way — see the
// launch.js entry for what that means for the Play Console.
//
// ⚠️ PINNED AT 16.5.0, AND THE PIN IS LOAD-BEARING. 17.1.0+ declares a peer of
// react-native >= 0.86; Expo SDK 54 is RN 0.81.5. `npx expo install` with no
// version picks 17.x and the build breaks. Move to 17 together with an SDK bump.
//
// WHAT IT OFFERS, and nothing else:
//   useAds().showRewarded(onEarned)  the opt-in ad on the sentence-builder wall
//   useAds().noteCompletion()        an interstitial at a completion boundary,
//                                    rate-limited (see INTERSTITIAL_EVERY)
//   useAds().active                  false for Pro, web, flag off, or no unit id
//
// ⚠️ NEVER FOR PRO. Every entry point returns early on isPro — paying to remove
// ads is the second thing Pro sells, and an ad shown to a subscriber is a refund
// request.
//
// ⚠️ TEST UNITS IN DEV, ALWAYS. Tapping your own live ads is the fastest way to
// get an AdMob account disabled, with the balance. __DEV__ builds use Google's
// TestIds no matter what the env says.

import { useCallback, useEffect } from 'react' // + useEffect for useAdBeforeStart (2026-11-23)
import { Platform, TurboModuleRegistry, NativeModules } from 'react-native'
import { ADS_ENABLED } from './launch.js'
import { useSubscription } from '../context/SubscriptionContext.jsx'

// Interstitial pacing: one per INTERSTITIAL_EVERY completions, and never two
// within INTERSTITIAL_GAP_MS. Module state, so it resets on an app restart —
// deliberately forgiving: a fresh launch never opens with an ad.
// ⚠️ ONE BEFORE, ONE AFTER — 2026-11-23 (author: "a user will be made to watch ads every
// lesson completed … paths, foundations, speak, if it's free … stories too", then chose "1 ad
// every completion" over 3 back-to-back (AdMob disallows back-to-back interstitials), then:
// "can we do one ad before the thing starts, one ad after?").
//   AFTER:  noteCompletion() now shows on EVERY completion (was every 3rd).
//   BEFORE: useAdBeforeStart() shows one when a lesson / step / story screen opens.
//   SAFEGUARD: never two ads within INTERSTITIAL_GAP_MS. That is what stops "finish → Next
//   lesson" from playing the after-ad and the next before-ad back to back: the second one
//   is skipped. Lessons take minutes, so a normal lesson still gets both.
// Was: INTERSTITIAL_EVERY = 3, INTERSTITIAL_GAP_MS = 3 minutes, no before-ads.
const INTERSTITIAL_EVERY = 1
const INTERSTITIAL_GAP_MS = 60 * 1000
// A rewarded ad that has not loaded in this long is treated as unavailable, so
// the wall's button gives up instead of spinning.
const REWARDED_LOAD_TIMEOUT_MS = 8000

// ── The native module, loaded lazily and only when it can be used ────────────
// A static import would load AdMob on web (no implementation) and in Expo Go
// (no native module) and crash both. Required inside the guard instead.
let Ads = null
let initialised = null
// ⚠️ A BUILD WITHOUT ADMOB'S NATIVE HALF — 2026-11-22. ADS_ENABLED went true on
// 2026-11-19, and the dev build on the author's phone predates
// react-native-google-mobile-ads. The require "succeeded", then AdMob's own code
// threw "TurboModuleRegistry.getEnforcing(...): 'RNGoogleMobileAdsModule' could not
// be found", and `Ads.default()` below threw "Cannot read property 'default' of
// undefined", both during render, so the ErrorBoundary caught screens that merely
// asked useAds(). So: check for the native module with the NON-throwing lookup
// FIRST, and never require AdMob when it's absent. `unavailable` remembers the answer
// for the session. A new EAS build includes the module and ads work again, no code change.
let unavailable = false
function nativeAdsPresent() {
  try {
    return Boolean(TurboModuleRegistry?.get?.('RNGoogleMobileAdsModule') || NativeModules?.RNGoogleMobileAdsModule)
  } catch {
    return false
  }
}
function ads() {
  if (!ADS_ENABLED || Platform.OS === 'web') return null
  if (unavailable) return null
  // 2026-11-19, when ADS_ENABLED was flipped on: a STORE build with no unit ids
  // in its env would show no ads anyway (unitId returns null), but it would
  // still load and initialise the SDK against app.json's SAMPLE App ID. Don't:
  // until the real ids are in eas.json, a store build never touches AdMob.
  // Dev builds always continue (they use Google's TestIds).
  if (!__DEV__ && !UNIT_ENV.rewarded && !UNIT_ENV.interstitial) return null
  if (!Ads) {
    if (!nativeAdsPresent()) {
      unavailable = true
      if (__DEV__) console.warn('[ads] AdMob native module not in this build; ads off. A new EAS build adds it.')
      return null
    }
    try {
      Ads = require('react-native-google-mobile-ads')
    } catch (e) {
      unavailable = true
      if (__DEV__) console.warn('[ads] native module unavailable (Expo Go?)', e?.message)
      return null
    }
  }
  if (!initialised) {
    // Guarded too: Ads.default() reaches the native module synchronously, and a throw
    // here (was unguarded) happens during render.
    try {
      initialised = Ads.default().initialize().catch((e) => {
        console.warn('[ads] SDK initialise failed', e)
        initialised = null
      })
    } catch (e) {
      unavailable = true
      Ads = null
      if (__DEV__) console.warn('[ads] AdMob failed to start; ads off this session', e?.message)
      return null
    }
  }
  return Ads
}

// ── Ad unit ids: env in production, TestIds in dev ───────────────────────────
// Set these as EAS env vars on the production profile (eas.json), the same way
// the RevenueCat key is set. Unit ids are the ca-app-pub-…/… form (a SLASH), not
// the App ID (a tilde), which lives in app.json.
const UNIT_ENV = {
  rewarded: Platform.select({ android: process.env.EXPO_PUBLIC_ADMOB_REWARDED_ANDROID, ios: process.env.EXPO_PUBLIC_ADMOB_REWARDED_IOS }),
  interstitial: Platform.select({ android: process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_ANDROID, ios: process.env.EXPO_PUBLIC_ADMOB_INTERSTITIAL_IOS }),
}
function unitId(kind) {
  const A = ads()
  if (!A) return null
  if (__DEV__) return kind === 'rewarded' ? A.TestIds.REWARDED : A.TestIds.INTERSTITIAL
  // ⚠️ No env id in production → NO AD, not a test ad. A test ad in a store build
  // earns nothing and tells a reviewer the app is unfinished.
  return UNIT_ENV[kind] || null
}

// Non-personalised until a consent flow exists. EEA/UK users require a certified
// consent gate (AdsConsent, in this package) before personalised ads — not built.
const REQUEST = { requestNonPersonalizedAdsOnly: true }

let completions = 0
let lastInterstitialAt = 0

export function useAds() {
  const { isPro } = useSubscription()
  const active = Boolean(!isPro && ads() && unitId('rewarded'))

  /**
   * Show a rewarded ad. Resolves true if the user earned the reward (onEarned has
   * run), false if no ad was available, it failed, or they closed it early.
   */
  const showRewarded = useCallback((onEarned) => {
    const A = ads()
    const id = unitId('rewarded')
    if (isPro || !A || !id) return Promise.resolve(false)

    return new Promise((resolve) => {
      const ad = A.RewardedAd.createForAdRequest(id, REQUEST)
      let earned = false
      let settled = false
      const subs = []
      const finish = (result) => {
        if (settled) return
        settled = true
        clearTimeout(timer)
        subs.forEach((off) => off())
        resolve(result)
      }
      const timer = setTimeout(() => finish(false), REWARDED_LOAD_TIMEOUT_MS)

      subs.push(ad.addAdEventListener(A.RewardedAdEventType.LOADED, () => {
        clearTimeout(timer)
        ad.show().catch(() => finish(false))
      }))
      subs.push(ad.addAdEventListener(A.RewardedAdEventType.EARNED_REWARD, () => {
        earned = true
        try { onEarned?.() } catch (e) { console.warn('[ads] onEarned threw', e) }
      }))
      // CLOSED is the end of the ad either way; `earned` says whether it counted.
      subs.push(ad.addAdEventListener(A.AdEventType.CLOSED, () => finish(earned)))
      subs.push(ad.addAdEventListener(A.AdEventType.ERROR, (e) => {
        if (__DEV__) console.warn('[ads] rewarded error', e)
        finish(false)
      }))
      ad.load()
    })
  }, [isPro])

  /**
   * Call at a completion boundary (lesson, story, quiz finished) — never mid
   * exercise. Shows an interstitial on every INTERSTITIAL_EVERY-th call, no more
   * often than INTERSTITIAL_GAP_MS. Fire-and-forget.
   */
  const noteCompletion = useCallback(() => {
    if (isPro) return
    completions += 1
    if (completions % INTERSTITIAL_EVERY !== 0) return
    showInterstitial()
  }, [isPro])

  return { active, showRewarded, noteCompletion }
}

/**
 * One interstitial, if the gap allows. Shared by the after-ad (noteCompletion) and the
 * before-ad (useAdBeforeStart). Fire-and-forget; does nothing for web / no SDK / no unit id.
 * (Was inlined in noteCompletion until 2026-11-23.)
 */
function showInterstitial() {
  const A = ads()
  const id = unitId('interstitial')
  if (!A || !id) return
  if (Date.now() - lastInterstitialAt < INTERSTITIAL_GAP_MS) return
  // Claim the slot NOW, not on LOADED, so a before-ad and an after-ad fired close together
  // can't both start loading.
  lastInterstitialAt = Date.now()

  const ad = A.InterstitialAd.createForAdRequest(id, REQUEST)
  const subs = []
  const off = () => subs.forEach((u) => u())
  subs.push(ad.addAdEventListener(A.AdEventType.LOADED, () => {
    lastInterstitialAt = Date.now()
    ad.show().catch(off)
  }))
  subs.push(ad.addAdEventListener(A.AdEventType.CLOSED, off))
  subs.push(ad.addAdEventListener(A.AdEventType.ERROR, (e) => {
    if (__DEV__) console.warn('[ads] interstitial error', e)
    off()
  }))
  ad.load()
}

/**
 * The BEFORE-ad (2026-11-23): call at the top of a lesson / path step / story screen. Shows
 * one interstitial when the screen opens, for free users only, subject to the same 60s gap
 * as every other ad. Runs once per mount.
 */
export function useAdBeforeStart() {
  const { isPro } = useSubscription()
  useEffect(() => {
    if (isPro) return
    showInterstitial()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
