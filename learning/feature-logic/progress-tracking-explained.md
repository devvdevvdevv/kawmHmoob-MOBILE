# Learning: how progress is tracked

Everything the app remembers about *what you've done*: XP, streak, finished lessons,
quiz scores, which words you know, and where the path thinks you are. This guide
follows one tap from the button to the database and back to the screen.

Written 2026-11-25 from the code as it stands. If a file disagrees with this guide,
**trust the file** and fix the guide.

---

## 0. The picture in one paragraph

There is **one blob** of progress per user, held in `ProgressContext`. Screens never
edit it directly. They call one of **four write functions**. Each write changes
the blob in memory, and half a second later the whole blob is saved: to the phone
for a guest, or to Supabase for a signed-in user. Everything else you see (path
ticks, "unit complete", lesson bars, today's word queue) is **worked out from that
blob each time it's shown**. It is never saved as its own flag.

```
  tap "Continue"
       │
       ▼
  markStepComplete('path:u-greetings:reading')      ← one of 4 writers
       │   (setState: add id, +2 XP, bump streak)
       ▼
  ProgressContext state (in memory)  ──500ms──▶  saveProgress()
       │                                          ├─ guest  → AsyncStorage
       │                                          └─ signed in → Supabase `progress` row
       ▼
  every screen re-renders, and pathProgress.js / lessonProgress() work out
  "done?" again from the new state
```

---

## 1. What's in the blob

`initialState` in [ProgressContext.jsx](../../src/context/ProgressContext.jsx):

```js
{
  completedLessons: [],   // ids of whole lessons/units finished   (each paid +10 XP)
  completedSteps:   [],   // ids of single steps finished          (each paid +2 XP)
  quizScores:       [],   // EVERY quiz attempt, in order (append-only log)
  vocabProgress:    {},   // wordId → 'learning' | 'known'
  vocabSchedule:    {},   // wordId → { intervalIdx, dueDate, lastReviewedAt }  (SRS)
  streakData: { currentStreak: 0, lastActiveDate: null },
  xp: 0,
}
```

Think of `completedSteps` and `completedLessons` as **bags of stamps**. A stamp is
just a string id. The app never asks "what step am I on?" It asks "is this stamp in
the bag?"

---

## 2. Where it's saved (and when)

```js
async function saveProgress(userId, state) {
  if (userId === 'guest') { await saveJSON('kawmhmoob.progress.guest', state); return }
  await supabase.from('progress').upsert({ user_id: userId, data: state, updated_at: … })
}
```

| Who | Where | Key |
|---|---|---|
| Guest | AsyncStorage on this phone | `kawmhmoob.progress.guest` |
| Signed in | Supabase table `progress`, column `data` (JSON) | one row per `user_id` |

**When:** a `useEffect` watches `state`. Every change starts a 500 ms timer. Another
change inside that window cancels the timer and starts a new one. So ten fast taps
become **one** save, and it always sends the **whole blob**, not just the change.

**Loading (hydration):** when `userId` changes (app start, sign in, sign out), the
provider sets `hydrated = false`, loads the blob, then sets `hydrated = true`. Saving
waits for `hydrated`. Without that, the empty `initialState` would be saved over your
real progress before the real progress had finished loading.

> ⚠️ **Guest progress is not merged into an account.** Signing in switches to the
> account's row. The guest blob stays on the phone, untouched, and comes back if you
> sign out. Nothing copies it across.

The table's schema and RLS policies (why it needs both `insert` *and* `update`) are
in [supabase-setup-guide.md](../supabase/supabase-setup-guide.md).

---

## 3. The four writers

These are the **only** ways progress changes. All four also bump the streak.

| Function | Adds | XP | Called from (examples) |
|---|---|---|---|
| `markStepComplete(stepId, { lessonId, lessonComplete })` | id → `completedSteps` | **+2** (and +10 more if `lessonComplete` finishes the lesson) | Learn lessons, Speak, story quiz, path reading, sentence builder, typing drill, Vocab Practice |
| `markLessonComplete(lessonId)` | id → `completedLessons` | **+10** | alphabet/course tabs, path unit reward, `PracticeRunner` |
| `recordQuizScore(entry)` | entry (+ date) → `quizScores` | **+5** *every* attempt | `QuizEngine` |
| `setVocabStatus(wordId, status)` | `vocabProgress[wordId]` + new `vocabSchedule` entry | **+1** only the first time a word becomes `known` | `Flashcard`, `WordDetail` |

### Idempotent = "can't pay twice"

`markStepComplete` and `markLessonComplete` both start with:

```js
if (s.completedSteps.includes(stepId)) return s   // already stamped → change nothing
```

That check is **inside** the `setState` updater, so two callers firing at the same
moment still only pay once. That's why it's safe for `PathRewards` *and* the unit
screen to both try to reward the same unit.

`recordQuizScore` is **not** idempotent, on purpose. Every retake is logged and
pays +5.

### The streak (`nextStreak`)

- Already active today → no change.
- Last active **yesterday** → `currentStreak + 1`.
- Anything older (or never) → reset to `1`.

Dates are `toISOString().slice(0, 10)`, which is a **UTC** date, not your local one.

---

## 4. Step ids: the stamps themselves

The id *is* the progress. Rename it and everyone's progress on that thing is gone
(the stamp is still in their bag, but nothing asks for it any more).

| Thing | Id shape | Built by |
|---|---|---|
| Path step | `path:<unitId>:<step>` e.g. `path:u-greetings:reading` | `stepId()` in [pathProgress.js](../../src/lib/pathProgress.js) |
| Path unit reward | `path:<unitId>` | `unitLessonId()` |
| Path quiz | `path-<unitId>` (a `quizId` in `quizScores`) | `pathQuizId()` |
| Story read | `reading-<storyId>` | `storyStepId()` in `data/stories.js` |
| Speak phrase | the bare phrase id | `speakStepId()` in `data/speak.js` |
| Vocab Practice step | `<lessonId>:<stepId>` | `practiceStepKey()` in `data/vocabPractice.js` |
| Learn / Speak lesson step | the step's own `id` field in the data file | `lessons.js`, `speakLessons.js` |

---

## 5. Derived, never stored

The most important rule in the system. **"Done", "complete" and "unlocked" are worked
out from the data every time.** They are never saved as flags.

### Path ([pathProgress.js](../../src/lib/pathProgress.js))

`stepsDone(unit, progress)` answers each step from the blob:

| Step | Done when… | Reads |
|---|---|---|
| flashcards | every word in the unit has *any* `vocabProgress` status | `vocabProgress` |
| quiz | best score on `path-<unitId>` ≥ `PASS_MARK` (70) | `quizScores` |
| sentences | `path:<unitId>:sentences` is stamped | `completedSteps` |
| reading | `path:<unitId>:reading` is stamped | `completedSteps` |
| tone | (stamped, but the step is switched off: `TONE_STEP_ENABLED = false`) | `completedSteps` |

Then:

- `isUnitComplete`: every **available** step is done. A step the unit has no content
  for ("not ready yet") is skipped and doesn't block.
- `unitStatus`: `complete` / `locked` / `pro` / `available`. "Locked" comes from
  `completedUnitIds()`, which is again derived.
- `stepLockedBy`: steps open in order (Flashcards → Quiz → Sentences → Reading).
- `continueTarget`: the first unfinished unit plus its first unfinished step.

Studying a unit's words anywhere in the app (the Words tab, a category) ticks
that unit's flashcard step, because both read the same `vocabProgress`.

### The unit reward ([PathRewards.jsx](../../src/components/path/PathRewards.jsx))

Mounted once in `app/_layout.jsx`. It draws nothing. After hydration it walks every
live unit, and if one is complete but `path:<unitId>` isn't in `completedLessons`, it
calls `markLessonComplete`. That gives **+10 XP**, so the reward arrives wherever you
are, not only on the unit screen.

`completedLessons` entries for path units are a **receipt for the reward**. Nothing
reads them back to decide unlocking.

### Lessons and Speak

`lessonProgress(lesson, completedSteps)` (in both `data/lessons.js` and
`data/speakLessons.js`) counts how many of the lesson's step ids are stamped. That's
the progress bar on `LessonCard` and the Today card.

### Quiz scores ([quizProgress.js](../../src/lib/quizProgress.js))

`quizScores` is a raw log. `bestScoresByQuiz()` reduces it to `quizId → best
accuracy`. It keeps the **best**, not the latest, so a worse retake doesn't erase a pass.

> ⚠️ **Two pass marks.** `quizProgress.js` says `QUIZ_PASS_SCORE = 80` (the green chip,
> category quizzes). `pathProgress.js` says `PASS_MARK = 70` (path quiz step). They're
> separate constants, so a path quiz at 75% completes the step but doesn't get the
> green chip.

### Words (spaced repetition)

`setVocabStatus(word, 'known')` moves the word one rung up `SRS_INTERVALS = [1, 3, 7,
14, 30, 90]` days. `'learning'` drops it back to rung 0 (due tomorrow).
`selectSession` builds today's queue (max `SESSION_LIMIT = 10`). Full walkthrough:
[words-page-logic-explained.md](words-page-logic-explained.md).

---

## 6. XP pop-ups

A `useEffect` in the provider remembers the last `xp` total. When `xp` goes up it
calls `emitXpGain(delta)` (in `lib/xpEvents.js`), and that's what makes the "+2" appear.

The baseline is reset whenever hydration restarts. Otherwise loading your saved
1,240 XP would announce itself as "+1240".

---

## 7. Progress that is *not* in the blob

These live in their own AsyncStorage keys, **on this phone only**. They don't sync,
give no XP, and don't touch the streak.

| What | File | Key | Why separate |
|---|---|---|---|
| Right/wrong count per word in Vocab Practice ("weak words") | [practiceProgress.js](../../src/lib/practiceProgress.js) | `practice-progress:v1:<userId>` | answers "what do they keep getting wrong?", which stamps can't |
| Scroll position + revealed lines in a story | [readingProgress.js](../../src/lib/readingProgress.js) | `kawmhmoob.reading.progress.<storyId>` | a bookmark, rewritten constantly, useless on another phone |
| Notebook | `NotebookContext.jsx` | its own prefix | see [notebook-logic-explained.md](notebook-logic-explained.md) |
| Daily quota / trial caps | `useDailyQuota.js`, `useTrialCap.js` | per hook | paywall counters, not learning progress |

---

## 8. Who reads XP outside the app

The leaderboard (`app/leaderboard.jsx`) reads a Supabase `leaderboard` view. The view
takes XP from `progress.data->'xp'`, the same blob. Guest XP never reaches it,
because guests have no row. See [supabase-leaderboard-lesson.md](../supabase/supabase-leaderboard-lesson.md).

---

## 9. Gotchas, collected

1. **Never rename an id** in section 4. Progress is stranded silently.
2. **Anything that writes on its own must wait for `hydrated`** (as `PathRewards`
   does). Otherwise it acts on the empty `initialState` while the real blob loads.
3. **Turning a path step back on re-locks finished units.** Completion is derived,
   so a unit finished on four steps becomes incomplete when a fifth counts (see the
   long comment above `TONE_STEP_ENABLED`).
4. **The whole blob is sent on every save.** Two devices signed in at once: the
   last save wins, and it can overwrite the other device's newer stamps.
5. **Streak days are UTC.** Someone studying at 7 pm in California is already on
   "tomorrow" in UTC.
6. **Guest → account doesn't carry progress over** (section 2).

---

## 10. Exercises

Try each one before looking anything up. Hints only.

1. **Trace a tap.** Finish a story quiz. Write down, in order: which function fires,
   which id it stamps, how much XP, and which AsyncStorage key or Supabase row gets
   written.
   *Hint:* start in `app/reading/story/[storyId]/quiz.jsx` and search `markStepComplete`.

2. **Why +12?** Finishing the last step of a Learn lesson gives 12 XP, not 2. Find
   the line that adds the extra 10, and say what the caller has to pass for it to happen.
   *Hint:* `remaining.length === 0` in `app/learn/[unitId]/[lessonId].jsx`.

3. **Derived on paper.** A unit has 6 words. `vocabProgress` has 5 of them. Best
   `path-<unit>` score is 72. `completedSteps` has `path:<unit>:sentences`. Which steps
   are done? Is the unit complete? What does `continueTarget` point at?
   *Hint:* go through `stepsDone` row by row. Check `PASS_MARK`, not the 80.

4. **Break it on purpose (then undo).** In `ProgressContext.jsx`, temporarily remove
   the `if (!hydrated) return` from the save effect. Sign in on web, reload, and watch
   what happens to your XP. Explain why. Put it back.
   *Hint:* what is `state` during the first 500 ms?

5. **Where would a "words mastered" count come from?** Without adding new storage,
   which field(s) would you derive it from? Would you use `vocabProgress` or
   `vocabSchedule`, and what would "mastered" mean?
   *Hint:* look at `intervalIdx` and `SRS_INTERVALS`.

6. **Design question.** If you wanted guest progress to carry over on sign-up, where
   would the merge go, and what should happen to `xp` and `quizScores` if both blobs
   have some?
   *Hint:* look at the `useEffect` that runs on `userId` change.
