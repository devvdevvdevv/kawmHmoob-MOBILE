# Ads: one before, one after every lesson and story (2026-11-23)

## What the author asked, and what was chosen
1. *"A user will be made to watch 3 ads every lesson completed … paths, foundations, speak, if
   it's free … stories too, after a story is completed."*
2. Claude flagged that AdMob's interstitial guidance disallows full-screen ads shown back to
   back or after every action, with a real risk of the ad account being limited or disabled.
   (From Claude's knowledge of the guidance, not a fresh read of the policy page; worth
   checking before launch.) The author chose **"1 ad every completion"**.
3. Then: *"can we do one ad before the thing starts, one ad after?"* Built that, with a
   safeguard.

## How it works now (`src/lib/ads.js`)
- **Free users only.** Pro never sees an ad (unchanged); web never shows ads (`ads.web.js`).
- **After:** `noteCompletion()` shows an interstitial on **every** completion. Was: every 3rd.
- **Before:** the new `useAdBeforeStart()` hook shows one when a lesson, path step or story
  screen opens.
- **Safeguard:** never two ads within **60 seconds** (`INTERSTITIAL_GAP_MS`, was 3 minutes).
  This stops "finish → Next lesson" from playing the after-ad and the next lesson's
  before-ad back to back: the second is skipped. A normal lesson takes longer than a minute,
  so it still gets both. The slot is claimed when an ad starts loading, so two fired close
  together can't both play.
- Both paths share one `showInterstitial()`.

## Where
| Content | Before (screen opens) | After (completed) |
|---|---|---|
| Foundations / Vocab practice lessons | `app/practice/[lessonId].jsx` | the finish modal (`LessonCompleteModal`, existing) |
| Speak lessons | `app/speak/lesson/[lessonId].jsx` | the finish modal (existing) |
| Path steps | flashcards, reading, quiz (`app/quiz/[topicId]`), sentences (`app/words/sentences/[groupId]`), lessons (`app/learn/...`) | **new:** the unit screen. Back on it with one more step done (only while focused, so never over quiz results) |
| Stories | `app/reading/story/[storyId]` | the story quiz's celebration (existing `adBreak`) |

**Gaps:**
- A story **without quiz questions** has no "finished" moment, so it only gets the before-ad.
- The quiz screen is shared, so a non-path quiz also gets a before-ad.

## Before any of this shows on a phone
- The phone's current dev build has **no AdMob native code**, so ads silently do nothing until
  a new EAS build (see the 2026-11-22 notes, §10j).
- **Test with Google's test ads** (`__DEV__` already forces TestIds). Never tap live ads on
  your own device.
- Re-read AdMob's current interstitial policy before release.
- Ads are **non-personalised** until a consent flow (EEA/UK) exists.

## Checks
- Web and android build. Lint shows no errors in the changed lines (3 older apostrophe errors
  remain in `app/learn/[unitId]/[lessonId].jsx`).
- Not run on a device: ads can't play on the current build.
