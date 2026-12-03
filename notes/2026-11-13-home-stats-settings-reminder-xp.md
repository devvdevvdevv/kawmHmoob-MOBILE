# Home stats, Settings reorganised, the daily reminder, and visible XP (2026-11-13)

Second batch of the day; the first is
`notes/2026-11-13-devibe-pass-ads-and-product-plans.md`. The author:

> *"I want the nyobzoo welcome to be a stats holder that showcases, be a bit more
> interactive. Next for settings; Account info (smaller) -> navigates to the main
> account. Need one for general settings, notifications, reach us: feedback, send a
> email, write a review, share, read our blog. Follow us -> social media."*
> *"Users need to earn points for completing paths too."*

Asked before building: what "points for paths" should mean, what Notifications
should hold, where review/share/blog go, and the social links. Answers: **show
points as they land**, **build the daily reminder now**, **under Reach us in
Settings**, **build now, links later**.

---

## 1. The "Nyob zoo." welcome holds the stats

`app/(tabs)/index.jsx` — `WelcomeStats`, inside the existing `PageIntro` wash.
The subtitle line ("Learn to read, speak, and understand Hmong.") is commented out
in place; the stats take its row. No new card, no hero — the 2026-10-25 rule.

| stat | opens | from |
|---|---|---|
| day streak | `/words/session` | `streakData` |
| Lv N + XP, with a bar to the next level | `/leaderboard` | `levelFromPoints(xp)` |
| words known | `/words` | `vocabProgress` values `=== 'known'` |
| units N/45 | `/path` | `isUnitComplete` over `livePath()` |

All derived; nothing new is stored. The old streak / XP `StatTile` row further down
is commented out — the same two numbers twice on one screen was the duplicate.
`StatTile` stays (with an eslint-disable) for the restore block.

## 2. Points: they already existed — they were invisible

**The finding first, because the request assumed the opposite.** Paths did pay:
+2 per step (`markStepComplete`), +1 per word marked **Known** (Learning pays 0),
+5 per quiz attempt, +10 per finished unit (`PathRewards`, since 2026-11-02).
Nothing ever SHOWED a gain, so it read as if paths paid nothing.

Fix: a "+N XP" pill.

- `src/lib/xpEvents.js` — a module-level emitter.
- `ProgressContext` watches `state.xp` and emits the delta. ⚠️ **The baseline is
  taken when hydration finishes and dropped whenever it restarts** (every userId
  change sets `hydrated` false). Without that, loading saved progress (0 → 1,240)
  or signing in announces itself as a gain. Hydration sets state and `hydrated`
  in one tick, so the first hydrated render already holds the loaded total.
- `src/components/common/XpToast.jsx`, root-mounted under `CelebrationOverlay`.
  ⚠️ **Gains inside 700 ms are added together**: a unit's last step pays +2 and
  PathRewards pays +10 a moment later; two toasts read as a glitch, one "+12 XP"
  reads as the reward. Small pill, no confetti, `pointerEvents="none"`.

⚠️ **It shows EVERY XP gain, not only path ones** — a Known tap in any deck shows
"+1 XP". Every gain flows through the same setState calls, and filtering by source
would mean threading a reason through each caller. If the +1s get noisy, the cheap
fix is a minimum (e.g. show only gains ≥ 2) in XpToast, not a per-caller change.

**Not changed, by the author's choice:** the reward sizes (a whole unit still pays
+10, the same as one learn lesson), and Learning still pays 0. Both were offered.

## 3. Settings, reorganised

`app/settings.jsx`, top to bottom: **Account row → General → Notifications →
Reach us → Follow us → About → Dev tools (admin).** Section labels are `Eyebrow`,
the app's existing section label.

- **Account row** (`AccountRow`): avatar initial, name, "Manage account", → opens
  `/account` — for guests too, where `ProfilePage` offers sign-in and where the
  drawer already sent them. The old Account card is commented out under About.
- **General:** Dialect, Quiz direction, Story text size, Recording voice —
  unchanged, only moved.
- ⚠️ **"Show tone markers" and "Audio playback" were commented out.** They were
  `useState(true/false)` local to the screen: never saved, never read anywhere,
  reset on every visit. A switch that does nothing is a bug, not a setting. Restore
  only once something reads them.
- **Reach us:** Send feedback → `/contact` (the real form that confirms "sent",
  with techkage@proton.me as its fallback — no new mailto); Write a review → the
  Play listing; Share → the OS share sheet with the Play link; Read our blog.
- **Follow us:** rows from `src/data/links.js`.

### `src/data/links.js` — empty URLs hide their rows

`PLAY_STORE_URL` is derived from the package name (com.kawmhmoob.app).
`APP_STORE_URL`, `BLOG_URL` and all four `SOCIAL_LINKS` (Instagram, TikTok,
Facebook, YouTube) are **empty, and an empty URL hides its row**; with every social
link empty the whole Follow us section is hidden. Paste a URL there and it appears —
no other edit. On iOS "Write a review" hides until `APP_STORE_URL` is set.

## 4. The daily reminder

`src/lib/reminders.js` (+ `reminders.web.js`), `expo-notifications ~0.32.17`
(installed with `npx expo install`, so SDK-matched). API names read from the
installed types: `SchedulableTriggerInputTypes.DAILY`, `setNotificationHandler`
with `shouldShowBanner / shouldShowList`.

- **Local only.** One DAILY trigger, kept by the OS across restarts; no server.
- **Static copy:** "A few minutes of Hmong today keeps your words fresh." A
  repeating notification's text is fixed at scheduling, so it cannot honestly say
  "3 words due".
- **Settings:** a Daily reminder toggle, a time picker (whole hours 7am–10pm) while
  it is on, and — after a refusal — an "Open phone settings" button, because the
  app cannot re-ask on Android 13+ once refused.
- ⚠️ **Permission is asked only when the learner turns it on.** From Settings, or
  the **one-time offer** in `CelebrationOverlay`: a quiet "Remind me to practise
  daily" under the main button on the first finished lesson or story — the same
  `adBreak` opt-in as ads, so never on the Pro purchase screen. Shown once means
  offered, whatever the answer.
- Android: a `daily-reminder` channel is created before scheduling.
- ⚠️ **Native module → a new EAS build**, like ads. No `expo-notifications` config
  plugin was added: it only sets the icon/colour, and needs a monochrome icon asset
  the repo does not have. Without one, Android may draw the app icon as a plain
  white shape in the status bar — cosmetic, worth an asset before launch.
- ⚠️ **Imported WITHOUT `.js`** in Settings and the overlay, for the same reason as
  ads: an explicit extension makes Metro bundle the native file on web.

## 5. Verification

- eslint on every touched file: no new errors or warnings. Remaining: `Footer`
  unused on Home and `FadeInUp` unused in the overlay — both predate this.
- `expo export --platform android`: succeeds, notifications module in the bundle.
- `expo export --platform web`: succeeds, **no** notifications or AdMob native code.
- ⚠️ **Not run on a device.** None of: the toast's position under the header, the
  permission prompt, a reminder actually firing, the share sheet, the stats row's
  width on a small phone (four columns at `text-xl`).

## 6. Open

- Fill in `src/data/links.js`: blog URL and social links.
- A monochrome notification icon + the `expo-notifications` plugin entry.
- Decide whether "+1 XP" on every Known tap is too chatty (§2).
- The unit reward size — still +10, the same as one lesson.

Related: [2026-11-13-devibe-pass-ads-and-product-plans],
[2026-11-02 PathRewards — see src/components/path/PathRewards.jsx], [TODO].
