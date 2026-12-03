# Vocab Practice: the skeleton, the drills archive, and ads switched on (2026-11-19)

The author: *"This vocab speaking will replace the drills section. Archive the
current drills, do not delete them … pronouns will be broken into 3 main
sections, first person, second person, third person. We will start with Kuv,
Koj, Nws … I might need for you to make the skeleton to hold everything … if
you make anything ensure to document it all."* And: *"please wire in the ads."*

The author wants to **code part of this themselves, to learn**. So the skeleton
is complete and runnable, and two exercise types (**build**, **match**) were
left as marked stubs with a guide at the bottom of this note.

Plan this implements: [2026-11-19-content-implementation-plan.md](2026-11-19-content-implementation-plan.md) §4.4–4.5.

---

## 1. What a learner sees now

```
Speak tab
  [Conversations] [Vocab] [Alphabet]           ← "Vocab" took Drills' place
        │
        └ Pronouns 🙋  0/1 lessons              ← a TOPIC card
              │  /practice/topic/pronouns
              ├ First person   → Kuv            ← SECTIONS, each with LESSONS
              ├ Second person  → Koj            (hidden until recorded)
              └ Third person   → Nws            (hidden until recorded)
                    │  /practice/vp-pron-kuv
                    └ one step at a time:
                        concept → speak → pick → speak → (build)
```

**Lesson Kuv, step by step (what the learner actually does):**

| # | type | what happens |
|---|---|---|
| 1 | concept | "Pronouns: Hmong pronouns are one of the most important things you need to learn." Kuv / Koj / Nws with play buttons |
| 2 | speak | **Kuv**. Hear it → record → play mine / compare → record again (2 takes) → *I got it* / *Not quite* |
| 3 | pick | "Kuv": choose I / me · You (singular) · Him / her / them · Mine (**the spice in between**) |
| 4 | speak | **Kuv nyob zoo**. English stays hidden until the first take, then appears (the plan's "no English, then reveal") |
| 5 | build | 🚧 stub. Admins only; learners skip it until it's built |

**Getting it wrong:** a wrong pick or a "Not quite" shows the answer, says
*"We'll come back to this one"*, and puts that step **back at the end of the
lesson, once**. The miss is also saved per word (§4), and the topic screen shows
*"2 words to review"* on that lesson. That is the "if a user gets this wrong we
can fix it".

**Finishing:** the Speak lessons' finish modal, with "*3 of 4 right the first
time*", Practise again / Next lesson / Done. **Leaving it is the ad moment** (§6).

---

## 2. The files

| file | what it is |
|---|---|
| `src/data/vocabPractice.js` | **All the content.** Topics → sections → lessons → steps. Plus lookups (`getPracticeLesson`, `lessonIsReady`, `practiceStepKey`). No React. |
| `src/components/practice/PracticeSteps.jsx` | **One component per step type**, and the switch. concept / speak / pick are real; build / match are stubs. `IMPLEMENTED_TYPES` lists the real ones. |
| `src/components/practice/PracticeRunner.jsx` | **The engine.** Queue, retry-once rule, tracking, feedback bar, Continue. |
| `src/lib/practiceProgress.js` | **Right/wrong per word**, saved to AsyncStorage, per user. `usePracticeProgress()`. |
| `app/practice/topic/[topicId].jsx` | Topic screen: sections, lesson cards, ✓ and "N to review". |
| `app/practice/[lessonId].jsx` | Lesson screen: gates, leave-confirm, finish modal (= ads). |
| `app/(tabs)/speak.jsx` | Vocab tab added; Drills archived (§5). |
| `src/components/speak/LessonCompleteModal.jsx` | One addition: optional `stats.label`, so Practice can say "right the first time". |

## 3. How the pieces talk: one contract

Every step component gets `step` and `onResult`, and calls it **once**:

```
onResult(true)    right   → logged as a hit
onResult(false)   wrong   → logged as a miss, step re-queued at the end (once)
onResult(null)    nothing to judge (concept card, "Can't speak now", a skipped stub)
```

A step **never navigates and never saves**. The runner does both. That is why a
new exercise type is one component + one `case` and nothing else changes.

## 4. Tracking: two layers, on purpose

| question | where | key |
|---|---|---|
| Did they **finish** this step / lesson? (XP, ✓, resume) | `ProgressContext` (existing) | `completedSteps`: `vp-pron-kuv:speak-kuv` · `completedLessons`: `vp-pron-kuv` |
| Which **words** do they keep getting **wrong**? | `practiceProgress.js` (new) | `items['pron-kuv'] = { right, wrong, last, at }` |

The second layer is keyed by the step's **`item`**, not its id: the pick step
and the speak step for Kuv both write to `pron-kuv`, so misses add up per word.
`isWeak()` (last try wrong, or wrong ≥ right) is the single rule for "needs
review". Spaced repetition across days, when it comes, reads this same log.

## 5. The Drills archive

- The **Drills tab is gone for learners**. The `TABS` entry is commented out in
  place, with a restore hint.
- **Admins still see it** as **"Old drills"** (last tab), so both can be tested
  side by side, which was the ask ("for now, testing both").
- **Nothing deleted**: the phrase/grammar groups in `src/data/speak.js`,
  `/speak/group/[groupId]`, `GroupCard`. The tones and alphabet use the same
  group route and are untouched.
- **To restore Drills for everyone:** uncomment `{ id: 'drills', label: 'Drills' }`
  in `TABS` and change `tab === 'drills' && admin` back to `tab === 'drills'`.

## 6. Ads: switched on

`ADS_ENABLED = true` in `src/lib/launch.js`. What that does **today**:

- **Dev build (on a phone):** Google **test** ads. Rewarded on the sentence-builder
  wall; an interstitial after every 3rd finished lesson app-wide, **now including
  Vocab Practice lessons**, never within 3 minutes of the last, never for Pro.
- **Store build:** **nothing**, and the SDK isn't even loaded. That's a new guard
  in `ads()`: no unit ids in the env → don't touch AdMob. So shipping this flag
  can't show a test ad or run against Google's sample App ID.
- **To make them real:** [ads guide](2026-11-18-ads-guide.md) Part 2 (AdMob account
  → App ID in app.json → unit ids in eas.json → new build). The Play Console ads +
  advertising-ID declarations were already needed before the next upload.
- **Practice's only ad code is reusing `LessonCompleteModal`**, which already calls
  `noteCompletion()` on exit. No new placement.
- **Undo:** `ADS_ENABLED = false`.

## 7. Rules the skeleton follows (so new lessons do too)

- **A speak step with no recording hides its lesson from learners** (`lessonIsReady`,
  derived from `audio`). Same rule as Conversations. Admins see it, marked ⚠️.
  Right now that hides **Koj** and **Nws**: their sentences aren't recorded.
- **Unbuilt step types are hidden from learners** (`IMPLEMENTED_TYPES`), shown to admins.
- **Free:** the pronouns topic is `free: true` (unit 2 is inside the free first seven).
  A topic without it is behind `PaywallGate`.
- **No daily quota** on Practice yet. That's a monetisation call, not a skeleton one.
- **The Hmong is the author's, verbatim.** English for the three sentences is
  Claude's, marked `// confirm`.
- **Parked:** the closing line *"Kuv, koj, thiab nws yog phooj ywg!"* is commented
  out at the end of lesson Nws, pending the phooj ywg / phoojywg ruling.

## 8. Adding content

**A new lesson** (e.g. **Wb** in First person): copy `lessonKuv` in
`vocabPractice.js`, change ids/words/audio, and add it to that section's
`lessons: [lessonKuv, lessonWb]`. No screen changes.

**A new topic** (e.g. Classifiers): add an object to `practiceTopics`. A card
appears on the Vocab tab by itself. Leave out `free: true` and it's Pro.

**Step ids** only need to be unique **inside their lesson**. The saved key is
`lessonId:stepId`.

---

## 9. 🧭 Your turn: the build step

The plan's sentence builder: *"hear a sentence, build the words from what you
heard"*. Here's a path, not the answer.

**Start by reading `PickStep`** in PracticeSteps.jsx. It is the whole pattern in
40 lines: state → tap → lock → `onResult`. Build is the same shape with more state.

1. **What does the learner need on screen?** Write it as a list first, not code.
   (Hint: an audio button, a row of *placed* chips, a pool of *unplaced* chips, a Check button.)
2. **What state does that need?** Probably two arrays, `placed` and `pool`, plus
   `checked`. Ask yourself: what moves a chip from pool to placed? And back?
3. **Where do the chips come from?** For `'hmong-hmong'`, the Hmong split into
   words. There's already a function for that: `tokenizeSentence` in
   `src/lib/sentenceBuilder.js`. Look at what it does with "?" and ".".
   `shuffle` is in the same file (PickStep already imports it).
4. **How do you know it's right?** `isSentenceCorrect(placed, exercise)` exists
   in the same file. Read its comment about repeated words. What shape does it
   expect `placed` to be?
5. **Wrong answer:** the plan wants the learner to *see their sentence next to the
   correct one, and tap words for the dictionary*. Start with just showing both.
   The tap-to-define sheet is `src/components/reading/WordSheet.jsx` (fed by
   `src/lib/defineToken.js`). That's a good second pass.
6. **`'hmong-english'` / `'english-hmong'`:** same component, different chips.
   What changes, and what stays the same? (Maybe a small `chipsFor(step)` helper.)
7. **Switch it on:** add `'build'` to `IMPLEMENTED_TYPES`, and point the `case
   'build'` at your component.

**Concepts this practises:** state as arrays (`.filter`, spread `[...a, x]`),
`useMemo` for shuffle-once (why does PickStep use it?), and the `key=` trick
that resets a component per step (see the comment in the switch).
Lessons in `js-ts-course/`: arrays, then React state.

**match** is a good second one: two columns, tap one from each, and a pair
locks if it matches. It's the same ideas plus "which one is selected".

---

## 10. Update 2026-11-22: the comprehension step is live

The author built `src/components/practice/ComprehensionStep.jsx` (stages 1–4,
learning as they went); Claude finished it on request (*"I really need this
completed"*):

- **Hear → build from chips → Check.** Chips come from splitting `step.hmong`
  on spaces, NOT `tokenizeSentence`: that keeps dictionary phrases whole, and
  "kuv nyob zoo" is itself a dictionary entry, so it came back as one chip.
- **Words in this sentence** after Check, right or wrong: the sentence
  builder's own `SentenceWords` dropdown, each row linking to the dictionary.
- **Drag** as well as tap: pool → answer row (placed where dropped), reorder
  inside the row, drag out of the row → back to the pool. Details at the top of
  the file. `GestureHandlerRootView` wraps the card (app/_layout has none).
- `'comprehension'` is in `IMPLEMENTED_TYPES`, so learners get it.

**Open:** drag not yet tried on a phone inside the lesson's ScrollView (fallback
noted in the file: `.activateAfterLongPress(150)`). A dictionary row opened
from here shows "Back to the sentences" (it reuses `?fromBuilder=1`); the back
action itself is right.
