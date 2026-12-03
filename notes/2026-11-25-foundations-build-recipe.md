# How Foundations was built: a recipe to replicate it (2026-11-25)

Written so the author can build the next block (Yog, or a whole new topic) the same way.

**Where else to look:**
- `notes/2026-11-22-foundations-course.md`: what's in the course and the teaching reasons.
- `learning/feature-logic/foundations-content-guide.md`: a beginner-friendly walk through
  the code.
- This note: **the steps, in order**, plus the patterns to copy.

---

## 0. The shape (don't change this)

```
TOPIC (practiceTopics in src/data/vocabPractice.js)
 └ SECTION   { id, title, blurb, lessons: [...] }      ← the ORDER of sections = the course order
    └ LESSON { id, title, badge, blurb, steps: [...] }  ← id is a progress key: never rename
       └ STEP { id, type, item, ... }                   ← id unique INSIDE the lesson
```

- **The contract:** every step calls `onResult(true | false | null)` exactly once (optionally
  `onResult(value, { built })`). The runner does the rest: Continue, scoring, repeat until
  right.
- **`item`** is the per-word progress key (`cons-ph`, `tone-b`, `word-noj`). Two steps that
  test the same thing share an item, so misses add up per word.

## 1. Pick the step types you need

| type | What the learner does | Key fields |
|---|---|---|
| `concept` | reads a card, plays examples | `title`, `body` (strings or `{ text, list: true }`; `**bold**`), `examples: [{ hmong, english, audio }]` |
| `speak` | hears it, records it (any recording passes) | `hmong`, `english` (may use `**bold**`), `audio`, `reps`, `revealEnglish` |
| `pick` | multiple choice | `options`, `answer` (must be in options), `promptLang`: `'hmong'` / `'english'` / **`'audio'`** (listen only, nothing shown), optional `heading` |
| `comprehension` | hears it, builds it from chips | `hmong`, `audio`. **Letter mode:** `letters: 'nph'`, `decoys: ['l']`, `heading`. Optional `compare: { answer, trap }` for side-by-side cards |
| `build` + `direction: 'hmong-english'` | hears Hmong, builds the English | `hmong`, `english`, `audio`, `glosses` |
| `match` | taps pairs | `pairs: [{ hmong, english }]` |
| `wordbuild` | sounds out a word and rebuilds it | `pieces`, `kinds`, `options: { consonant, vowel, tone }`, `breakdown` |

**A new type** means: a component in `src/components/practice/`, a `case` in `PracticeStep`
(PracticeSteps.jsx), and its name in `IMPLEMENTED_TYPES`. Otherwise learners never see it.

## 2. Put the data in its own file, generated from a source list

Don't hand-write hundreds of steps. Every block was **generated** from data that already
existed:

| Block | Source | Generator file |
|---|---|---|
| Consonants | `reference.js` `consonants` (letters, hints, audio) | `src/data/consonantPractice.js` |
| Vowels + tones | `reference.js` `vowels`, `tones` + `vowelToneAudio.js` (Emily) | `src/data/vowelTonePractice.js` |
| Build words | `vocabulary.js` entries that have `audioFile` | `src/data/wordBuildPractice.js` |
| Pronouns | hand-written (few steps), definitions from `lessons/pronouns.js` | `src/data/vocabPractice.js` |

**The generator pattern** (copy this):

```js
const PARTS = { groupA: [{ letters: [...], note: '…' }, …], groupB: [...] }  // the ONLY thing you edit
const known = []                                   // grows part by part
export const lessons = PARTS.groupA.map((part, pi) => {
  const items = part.letters.map((l) => byLetter[l])
  known.push(...part.letters)                      // wrong answers come only from `known`
  const id = `vp-xxx-${pi + 1}`
  return {
    id, title: `… · Part ${pi + 1}`, badge: String(pi + 1), blurb: '…',
    steps: [
      { id: 'concept', type: 'concept', … },        // meet them
      ...items.map(speakStep),                      // say them
      ...seededShuffle(items, id).map((c) => hearStep(c, [...known])),  // pick them
    ],
  }
})
```

**Helpers to reuse** (exported from consonantPractice.js):
- **`seededShuffle(list, seedText)`:** a fixed shuffle. Use it in data, never `Math.random()`,
  or the lesson reshuffles on every launch.
- **`distractors(answer, known, sameParts)`:** the 3 most look-alike options from `known`.
  Ties go to the same part, then to a fixed shuffle (the c-d-f bug fix).

## 3. The patterns that made it work (reuse them)

- **Group by sound, not alphabet.** Letters, vowels and tones that are easy to confuse go in the
  same part, so they're told apart side by side.
- **Each part's rhythm: meet → say → pick.**
- **Wrong answers are look-alikes the learner has already met** (`known` + `distractors`).
- **The decoy is the trap.** In builds, the one extra chip is the likeliest mistake:
  - ph gets an **n**, so "np" is a trap
  - a vowel + tone build gets the **partner tone** (b ↔ j, v ↔ d)
- **Look-alike tones are always offered** (b ↔ j, v ↔ d) in picks, builds and word building.
  s, g and mid stay random.
- **Side-by-side compare:** give a build `compare: { answer, trap }` and the sheet plays both.
- **★ review per level, then a mixed review across levels.**
- **Pair (.5) lessons** for the confusable pairs:
  - two-option questions
  - grouped **by vowel**, with say → questions → say (`vowelBlock2`)
  - a halfway card
- **Check is ALWAYS enabled in builders.** Never gate it on the number of placed pieces; that
  leaks the answer when there's a decoy (author, 2026-11-25).
- **Random lessons:** give the lesson `shuffle: true` and `sample: N`, and the runner draws N
  steps from the pool in a new order each visit (e.g. `vp-tone-final`).
- **Every tone shows its Cim name** (`toneName()` / `cimOf()`, from `reference.js` `example2`).
- **No new Hmong:** only text already in the app; the author's lines verbatim. English is fine.

## 4. Wire it in

1. Import the lessons in `src/data/vocabPractice.js`.
2. Add a section, in the right place in the course order:
   `{ id, title, blurb, lessons: myLessons }`.
3. To put a lesson at the END of another section (like the ★ build reviews), spread it in:
   `lessons: [...parts, review]`.
4. Badges: `'1'`, `'1.5'`, `'★'`. The circle shows `badge`, not the title.

## 5. Check it (every time)

```
node scripts/check-foundations.mjs                      # all lessons: ids, answers, audio, audioMap, visibility
npx eslint --quiet src/data/<your-file>.js
npx expo export --platform web     --output-dir %TEMP%\kh-web
npx expo export --platform android --output-dir %TEMP%\kh-android
node scripts/build-notes-index.mjs                      # after writing the note
```

`check-foundations.mjs` exits with an error and lists every problem. Common ones:
- **an answer not in its options:** a typo, or label text that differs
- **"no audio":** a speak step with `audio: ''`. It also HIDES the whole lesson from learners
  (`lessonIsReady`).
- **"not in audioMap":** the file exists but isn't registered in `src/lib/audioMap.js`, so it
  won't play.

## 6. Then write it down
- A section in the dated session note (what and why), plus the course note's table row.
- Comment out instead of deleting, with `Was:` and the author's quote.
- Mark placeholder wording `PLACEHOLDER` so it's easy to find and rewrite.

---

## Worked example: adding Yog (block 12), the same way
1. **Source:** the yog sentences you've ruled on and recorded (e.g. *Nws yog ib tug neeg zoo*).
   "No yog before an adjective" makes a perfect trap.
2. **File:** `src/data/yogPractice.js`. Concept card (the rule, ✗ / ✓) → speak the recorded
   sentences → `comprehension` builds → `pick` "which is right?" with the ✗ adjective version
   as the decoy → `build hmong-english`.
3. **Wire:** uncomment slot 12 in `practiceTopics`, then `lessons: yogLessons`.
4. **Check:** run the script, lint, both builds. Then write the note.
