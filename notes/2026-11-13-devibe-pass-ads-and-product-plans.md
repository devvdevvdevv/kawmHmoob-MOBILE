# De-vibe-coding pass, ads built (off), and the next three products (2026-11-13)

The author: *"implement all the new features and ship new products, and also make
the UI a bit better, and less vibe cody."* Then picked, from a measured audit:
all four UI fixes, **ads first**, and as products **AI features in the app,
notifications, and some data into the NyobZoo annotation startup.**

Three parts: what shipped in code (§1–2), and what is planned (§3).

---

## 1. Less vibe-coded — the celebration layer, not the layout

Measured first, with a Node script using `\p{Extended_Pictographic}` over rendered
JSX only (comments stripped, dev/spike screens excluded). ⚠️ The first attempt
used grep with emoji in a character class and reported **723** hits — grep splits
multi-byte characters, so it matched every em-dash. Garbage; discarded.

The base visual system was already restrained: no gradients, one piece of
cheerleader copy. What read as generated was a **celebration layer stacked on
every finish screen** — emoji, confetti and a big centred card, all at once.

| | before | after |
|---|---|---|
| celebration emoji (🎉🔥✨🏆…) | 14 | **0** |
| `<Confetti>` | 7 screens | **2** |
| oversized padding (`p-8`+, `py-10`+) | 17 | **0** |

Same scale as the 2026-09-25 precedent (a 🎉 heading swapped for a trophy icon) —
token swaps, **no layout changes**, old markup commented in place.

- **🎉 headings and buttons → words.** "All correct! 🎉" → "All correct", "Session
  complete! 🎉", "Perfect score! 🎉", "Finish 🎉" ×2, "Every unit done. 🎉".
- **The two 52–56px 🎉 in `CelebrationOverlay` / `LessonCompleteModal` → the
  `trophy` Icon** (44px, `tone="accent"`). Icon reads `THEME_TOKENS` directly, so it
  renders in an overlay where class colour would not.
- **Confetti kept ONLY at milestones:** `CelebrationOverlay` (finished learn
  lesson, story quiz, Pro purchase) and `LessonCompleteModal` (finished Speak
  lesson). Removed from the sentence builder, typing, the daily word session, quiz
  results and `/review` — routine drills. Each removal is a commented JSX line
  with a restore note; the `Confetti` imports are commented, not deleted.
- **🔥 → the `flame` Icon** in `StreakBadge`; **"N-day streak"** in the drawer line.
- **Quiz chips → words.** `Pill` wraps children in `<Text>`, so an SVG cannot go
  inside. ⚠️ ⏱ and ★ were changed too ("12s", "Streak 3", "40 pts") although only
  🔥 was asked for — a row of two emoji and one word reads worse than either.
- **WelcomeTour** slides: emoji → `star / layers / bookOpen / mic / book / grid /
  check`. **☰ stays as a text glyph** — it IS the menu button the slide points at.
- `/leaderboard`'s 🏆 → trophy Icon beside the name.

### The padding record (a className token cannot be commented out, so this is it)

All → `p-6`. `review.jsx:182` also `rounded-2xl` → `rounded-md` (the only
`rounded-2xl` card left) and `py-10` → `py-6`.

| file:line (pre-edit) | was |
|---|---|
| app/leaderboard.jsx:128 · paywall.jsx:800, :811 · reading/index.jsx:277 · reading/legacy.jsx:74 · speak/group/[groupId].jsx:95 · words/session.jsx:164 | p-8 |
| account/ProfilePage.jsx:141 · account/RegisterForm.jsx:63 · common/PaywallGate.jsx:37 · common/QuotaWall.jsx:55 · quiz/QuizEngine.jsx:303 · speak/SpeakComingSoon.jsx:17 · vocabulary/VocabCategoryGrid.jsx:203 | p-8 |
| app/notebook/[tab].jsx:338 · app/review.jsx:68 | p-10 |

**Not touched, deliberately:** the three `border-l-2` blocks (`IntroBody` ×2,
story quiz) are quotations, not decoration. `/review`'s concentric lime circles
behind its trophy are the one remaining "hero" moment — flagged, not changed. 39
other pictographs remain, mostly category emoji that come from the DATA.

## 2. Ads — built, wired, OFF

`ADS_ENABLED = false` in `src/lib/launch.js`. The design is the one agreed on
2026-11-06.

| piece | where |
|---|---|
| the module | `src/lib/ads.js` — `useAds()` → `{ active, showRewarded, noteCompletion }` |
| web | `src/lib/ads.web.js` — same API, permanently inactive |
| flag | `launch.js` `ADS_ENABLED`, with the pre-flip checklist |
| rewarded | `QuotaWall` `onReward` prop → only the sentence builder passes it: `quota.grant(3)` |
| quota | `useDailyQuota().grant(n)` — lowers today's count, same storage shape |
| interstitials | `CelebrationOverlay` (callers opt in with `adBreak: true`) and `LessonCompleteModal` |

Rules baked in: never for Pro (every entry returns on `isPro`); TestIds in
`__DEV__` always (tapping your own live ads disables an AdMob account); **no env
unit id in production → no ad**, not a test ad; non-personalised requests only
(no consent flow yet); one interstitial per 3 completions, ≥3 min apart, never
mid-exercise.

### ⚠️ Interstitials are OPT-IN at the overlay, because it also celebrates a purchase

`CelebrationOverlay` congratulates a Pro purchase too. Opt-out would mean one
missed check puts an ad in front of someone who just paid to remove them, and
`isPro` may not have refreshed yet in that instant. So only `celebrate(…, {
adBreak: true })` leads to one: the learn lesson and the story quiz pass it; the
paywall never does.

### ⚠️ The version pin is load-bearing

`react-native-google-mobile-ads@16.5.0`. **17.1.0+ needs react-native ≥ 0.86**;
Expo SDK 54 is 0.81.5 (checked against npm peer deps). Plain `npx expo install`
picks 17.x. API names were read from the installed `lib/typescript` types, not
recalled.

### ⚠️ Two web-build traps, both hit and fixed

1. **Metro resolves `require()` at bundle time, guard or no guard.** A runtime
   `Platform.OS` check in `ads.js` still pulled AdMob into the web bundle, and
   its specs import `react-native/Libraries/Utilities/codegenNativeComponent`,
   which react-native-web lacks: `expo export --platform web` FAILED. Hence
   `ads.web.js`.
2. **The repo's `.js`-on-imports convention defeats platform files.** The stub was
   ignored until the three importers wrote `'../../lib/ads'` with NO extension —
   an explicit `.js` makes Metro load that exact file on every platform. Each of
   those imports carries a comment saying so; do not "fix" them back.

### ⚠️ The next native build carries the SDK even with the flag off

The config plugin is in `app.json`, so the next EAS build includes Google Mobile
Ads, which merges `com.google.android.gms.permission.AD_ID` into the manifest.
**Before that build goes to Play: declare "contains ads" and the advertising ID
in Data safety, or the release is rejected.** The flag stops ads, not the SDK.

`app.json` carries **Google's public SAMPLE App IDs**
(`ca-app-pub-3940256099942544~…`) — the SDK crashes at launch without an App ID.
Replace them with the real one before flipping the flag; the full checklist is
on `ADS_ENABLED`.

### Verification

`expo export --platform android` succeeds with AdMob in the bundle;
`--platform web` succeeds with none. eslint on every touched file: identical
error and warning counts to the pre-edit copies (the one `FadeInUp` warning in
`CelebrationOverlay` predates this). ⚠️ **No ad has been shown on a device** —
that needs an EAS build, and the flag on in a dev build (test units).

## 3. The next three products — plans, not code

### 3a. AI features inside KawmHmong

Kept separate from NyobZoo by the author's standing instruction.

- ⚠️ **The API key can never ship in the app.** The JS bundle is readable by
  anyone who unpacks the APK (`src/lib/admin.js` says the same of its email
  list). AI calls go through a server: a Supabase Edge Function holding the key,
  checking the user's session and Pro status, and rate-limiting per user.
- **Pro-only by default.** Every call costs money; a free tier with unlimited AI
  is an open tab.
- ⚠️ **The Hmong-quality problem is the whole design problem.** 864 AI-drafted
  sentences are parked unverified BECAUSE model Hmong is unreliable — the
  `animals-tiger` particle-order bug taught a wrong sentence through the builder.
  AI output must be labelled as AI, must never be written into `vocabulary.js`,
  and must never feed the sentence builder.
- **Safest first feature: explanation, not generation.** "Why is it *Kuv mus tsis
  tau* and not *Kuv tsis mus tau*?" answered over the app's OWN verified data and
  the rulings in memory/notes, where a wrong answer is a wrong explanation rather
  than a wrong sentence drilled into someone. Generation (conversation practice,
  "check my sentence") comes after there is a way to measure it.
- Open decisions: which model, the per-user daily cap, and whether the
  explanations are grounded in the notes' rulings.

### 3b. Notifications

- **Local first, no server:** `expo-notifications` scheduling one daily reminder
  on the device. Remote push needs EAS push credentials plus a server, and buys
  nothing until there is something server-side to announce.
- **Ask at the right moment** — after the first finished lesson, never at launch.
  Android 13+ needs the `POST_NOTIFICATIONS` runtime permission; a cold prompt on
  first open is the one most often refused, and a refusal is hard to undo.
- A Settings toggle and a time picker; copy that states what is due ("3 words to
  review") rather than nagging about a streak.
- ⚠️ Native module → a new EAS build, like ads.

### 3c. Data into NyobZoo

- ⚠️ **Verified data only.** Exclude every `source: 'ai'` sentence (916 tags in
  `vocabulary.js` today) and every `unreviewed` entry. Training an annotation
  model on drafts the author has not checked would launder exactly the errors
  `INCLUDE_UNREVIEWED_AI` exists to stop. The 2026-11-11 review pipeline
  (`export-drafts-for-review.mjs` / `approve-sentences.mjs`) is therefore also the
  NyobZoo pipeline's gate: each approved batch grows the export.
- Shape: a `scripts/export-nyobzoo.mjs` writing JSONL — headword, gloss, senses,
  category, verified example sentences, and the story glossary — into the NyobZoo
  repo, never the reverse. Read-only toward this app.
- **Rights:** the stories and sentences are the author's; a story built from a
  published account (Zong Vang) needs its sourcing checked before it goes into a
  dataset.

## 4. Open

- ~~Daily-words flashcards~~ — **resolved the same day.** The author: *"the learn /
  known buttons are hard, users should be given the ability to pick navigate for
  daily words practice whenever they want."* Asked rather than guessed; the
  author picked **easier mark buttons** and **marking is optional**:
  - `Flashcard` got a `bigMarks` prop: two full-width `py-4` buttons instead of
    two small centred chips. Only `app/words/session.jsx` passes it — review, the
    path deck, the category deck and the notebook keep the compact pair.
  - The hint now says **"Tap → for the next word. Marking is optional."** That was
    already true in the code — `setVocabStatus` is the only thing that moves a due
    date, so an unmarked word is simply served again next session — but the old
    hint ("Mark the card, then tap →") told people otherwise.
  - ⚠️ Swipe-to-advance was offered and **not built**: the card's flip
    `Pressable` already fights the AudioButton for touches (see Flashcard.jsx),
    and a swipe layer would be a third responder on the same surface.
  - Not chosen, so not built: "practise any time" past an empty queue, and
    jump-to-any-card chips.
  - ⚠️ **`/review` was missed, and the author caught it:** *"the review flashcards
    you didn't fix it, the known / learning prevents it from moving, if the user
    already knows the word, it prevents them from pressing the arrows."* The daily
    session and `/review` are different screens. `/review` had a cap the daily
    deck never had: → was disabled on any card not yet passed (`canForward = idx <
    furthest`, from 2026-09-28), so on a word already known the only ways on were
    re-marking it or Skip. Now → always moves on and `/review` passes `bigMarks`
    too. `furthest` is commented out with a restore note. Checked the other three
    decks (path flashcards, notebook, VocabList): they only disable ← on the first
    card, which is right. ⚠️ Skip and → now do the same thing in `/review`; Skip was
    left in place because the author asked for it on 2026-09-28.
- Play Console: target audience, Data safety (advertising ID) before the next build.

Related: [2026-11-11-content-inventory-and-draft-review-pipeline],
[2026-10-27-unverified-sentences-admin-only], [2026-10-14-audio-fixed-interruption-mode].
