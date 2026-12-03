# Learning guides

Teaching-style guides for building/understanding parts of the app — grouped by topic.
Most are written to be *implemented yourself*, not copy-pasted.

> 🎓 **The language underneath these guides** (JavaScript → TypeScript, taught
> from this app's own code, with runnable practice) is a separate course:
> [`../js-ts-course/README.md`](../js-ts-course/README.md).

## 💳 monetization/
Subscriptions, the paywall, and free-tier gating.
- **revenuecat-integration-guide.md** — the whole RevenueCat subscription system.
- **paywall-page-and-hydration-guide.md** — building the paywall screen (offerings hydration).
- **quota-enforcement-guide.md** — applying the daily-quota pattern to each surface.

## 🗄️ supabase/
Backend: auth, data, and the leaderboard.
- **supabase-setup-guide.md** — the schema (`profiles`/`progress`), RLS, signup trigger.
- **supabase-leaderboard-lesson.md** — build the leaderboard (a read-only VIEW + wiring), with SQL concepts.

## 🎤 pronunciation/
The Speak feature — recording + tone scoring (DSP). Read the record step first.
- **voice-record-step-lesson.md** — Box 1 only: mic → a `.wav` file, in depth.
- **voice-recording-pronunciation-guide.md** — the full pipeline (record → parse → pitch detect → compare), build-it-yourself DSP.

## 📖 reading/
Building the Reading module from nothing — a genre library of Hmong stories,
each with a comprehension quiz. Written to be implemented yourself, in order.
- **01-the-library-guide.md** — data shape, derived genres, the library, genre and story screens.
- **02-comprehension-quiz-guide.md** — questions in the story, the quiz as a state machine, scoring, progress, quota.
- **03-listening-comprehension-guide.md** — the Comprehension module (audio clips +
  a quiz): the licensing decision first, folder routes, a second player hook,
  and the listening-specific UX rules. You build it.
- **04-story-images-and-lightbox-guide.md** — pictures between paragraphs (why they
  are not lines, why the `require` map is its own file), then a tap-to-open lightbox
  (Modal, three ways to close, the flash-on-close fix), then optional pinch-zoom and
  swipe-to-close. You build it.

## 🤖 training/
Turning the app's Hmong↔English data into an AI training set (also feeds the NyobZoo Ai annotation work).
- **01-training-playbook.md** — what "training" means, what you need, the ~4,800 pairs we have and
  which to keep out (unreviewed GPT sentences), the master JSONL record, the 9-step pipeline,
  compute/cost, evaluation with ruling checks, pitfalls. Try-it-yourself at the end.
- **training-playbook.html** — the same content as a page; open it in a browser.

## 🧩 ui-patterns/
Reusable UI/interaction patterns.
- **collapsible-dropdown-lesson.md** — an accordion (boolean + conditional render).
- **logout-confirm-success-modal-lesson.md** — sequencing two modals (confirm → success) as a state machine.
- **modal-swipe-gesture-guide.md** — adding real swipe with gesture-handler + reanimated.
- **send-status-and-result-screens.md** — telling someone whether their submit worked:
  four states, named failures with a `retry` flag, and never destroying an unsent draft.
  From the /contact form. Exercises at the end.

## 🧠 feature-logic/
How existing app features work (explainers + a conversion guide).
- **auth-context-explained.md**: who the user is: Supabase Auth (the ID card) vs the
  `profiles` table (the file), the startup flow, each function, what `getSession()`
  returns, and a quick check.
- **progress-tracking-explained.md**: HOW PROGRESS IS TRACKED, start to finish: the one
  blob in `ProgressContext`, where it's saved (guest vs Supabase) and when, the four
  writers and their XP, step ids, "derived, never stored" (path, lessons, quizzes,
  SRS), what lives outside the blob, and the gotchas. Exercises at the end.
- **notebook-logic-explained.md**
- **quiz-engine-explained.md** — the one engine behind every quiz: id → config + dataset,
  prefs, `buildQuestions`, the four gates, the reducer, one tap end to end. Exercises at the end.
- **theme-logic-explained.md** — HOW THE THEME CHANGE WORKS, and the checklist for
  adding a fourth theme: the token engine (why there is no `dark:` in this app), the two
  paths colour travels, the four files a new theme touches, and ⚠️ the missing-token trap
  that `check-theme` does not catch. Exercises at the end.
- **search-logic-explained.md**
- **words-page-logic-explained.md**
- **reference-page-conversion-guide.md**
- **path-spine-explained.md** — HOW THE PATHS WORK, kept current: the 41 units field by
  field, introLesson and placeholder lessons, the five steps, derived completion and
  positional unlocking, access rules, and ⚠️ which fields a rewrite may change vs which
  ids destroy progress. Exercises at the end.
- **path-into-learn-guide.md** — DRAFT build guide: putting the path inside the Learn tab,
  with a "Lesson" step linking each unit to its Learn lessons. You build it.
- **notebook-quiz-guide.md** — BUILD IT YOURSELF: a quiz made only from the learner's
  saved notebook words. The design choice (how per-user ids reach a pure data file), six
  steps, the too-few-words and easy-distractor problems, a test checklist and exercises.
- **splitting-vocab-sets-guide.md** — how the Vocabulary page is organised (themes,
  primary vs secondary sets) and how to split a big set into "Animals 1, 2, 3" yourself —
  `SET_SPLITS`, why progress survives, `check-splits`. Exercises at the end.
- **dictionary-headwords-guide.md** — one word, numbered definitions: why cards are NOT
  merged (decks, notebook, progress), how the headword is built and repeats folded, how to
  pin a line's meaning (`means: { yog: 'yog-to-be-is' }`), glossary taps that show the
  dictionary too, and the two scripts. Try-it-yourself at the end.
- **fill-the-blank-drill-guide.md** — FUTURE, not built: a fill-the-blank drill that puts
  learned words back into sentences (pick the right conjunction, the right pronoun), with 3
  strikes. Measured readiness, the "secretly right wrong answer" problem, where to start.
- **feedback-sheet-guide.md**: the Vocab Practice "Correct! / Not quite + Continue"
  panel that slides up from the bottom (2026-11-22). Lifting state up, why it isn't a
  `<Modal>`, the `nextRef` trick, layout animations, sitting above the tab bar.
- **foundations-content-guide.md** (2026-11-22): how the newer Foundations content works.
  One list sets the course order; consonant lessons GENERATED from the alphabet; look-alike
  wrong answers drawn only from letters already taught (and the tie bug); fixed shuffles;
  your explanations over the + h / n + rule; the two-part review; letter mode + decoys in
  the comprehension step; the panel's sentence details; nyob's meaning in context.
- **vocab-practice-guide.md**: HOW VOCAB PRACTICE WORKS, and BUILD IT YOURSELF: the
  five files, tap → URL → lesson → step, the `onResult` contract, two tracking layers,
  who sees what; then the comprehension step (hear → build from chips) in four stages
  with hints and self-checks, a troubleshooting table, and how to add content.
- **second-voice-audio-guide.md** — how Emily's (female) recordings were wired in: files
  into `assets/`, why the audio map needs a literal `require` per file, an ADDED
  `audioFemale` field rather than a rename, `pickVoice` and when a fallback is honest,
  ⚠️ the "I cannot hear Emily" bug (two copies of one preference) and its shared-store fix,
  and why the Speak drill isn't voice-aware yet. You wire the singles yourself at the end.

## 📐 concepts/
General, transferable programming patterns (not app-specific).
- **navigation-return-context.md** — "back" that remembers where you came from: history
  back vs hierarchy back, passing `?fromGroup=` / `?fromUnit=` / `?fromStory=` in the link
  (and `dismissTo` vs `push` for a stateful screen underneath), and why the
  context must be validated. Exercises at the end.
- **lookup-ranking-and-fallbacks.md** — when several sources can answer one question:
  exact beats partial, collisions that silently discard data, and how to guard a
  fallback. From the "every tus meant tus xov" bug.
- **stored-null-guard-pattern.md** — read-with-fallback + `&&` guard + create-on-first-write.
- **useref-vs-usestate.md** — which one to reach for, and why a ref survives a render.
- **hook-state-vs-one-device-resource.md** — a hook CREATES state, it does not share it:
  why 30 audio buttons meant 30 native players, one speaker, and audio that died until
  restart. When state belongs at module scope instead. Now also covers the second time
  it happened (2026-10-24): a PREFERENCE, not a device — the voice toggle wrote one copy
  and the letter grid read another. Exercises at the end.
- **arrow-function-bodies-and-handlers.md** — `() => x` vs `() => { x }`, and event handlers.
- **nativewind-classname-on-third-party.md** — why `className` is silently dropped on
  an Animated.View or any component NativeWind does not map.
- **accessibility-role-and-state.md** — roles, labels and state for screen readers.

---
_Add new guides into the folder that fits; create a new folder only when a topic has ≥2 guides._
