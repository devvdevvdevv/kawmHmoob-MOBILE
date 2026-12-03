# How the Foundations content works

*Written 2026-11-22, for you (the author) while you're learning the codebase. It covers the
newer Vocab Practice content: the consonant lessons, the dual and plural pronouns, the
review lessons, the letter-building step, and the smaller UI pieces that came with them.
Concrete examples first, then the code idea behind each one.*

If you've read `vocab-practice-guide.md`, you already know the shape:
**topic → section → lesson → step**, and every step calls `onResult(true | false | null)`
once. This guide only covers what's new.

---

## 1. The course order lives in ONE list

Open `src/data/vocabPractice.js` and find `practiceTopics`. The "Foundations" topic has a
`sections` array, and **the order of that array is the order of the course**:

```
Singular pronouns  →  Single consonants  →  Dual pronouns  →  Double consonants
→  Plural pronouns  →  Triple  →  Quadruple  →  Consonant review
```

Two screens read that list top to bottom:
- **The topic screen** draws one heading per section.
- **The Home card** finds the first lesson you haven't finished.

So to move a block, you move one line. Nothing else changes.

> **Try it (in your head):** if you swapped the `dual` and `cons-single` lines, what would
> the Home card show a brand-new learner after they finish Kuv, Koj, Nws?
> <details><summary>Answer</summary>Wb, Neb, Nkawd, because it would now be the next
> section.</details>

---

## 2. Consonant lessons are GENERATED, not hand-written

There are 56 consonants. Writing 12 lessons by hand, each with an intro, a say-it step per
letter and a pick per letter, would be hundreds of near-identical objects. So
`src/data/consonantPractice.js` **builds** them from the alphabet list in `reference.js`.

### The recipe

```js
const PARTS = {
  single: [ { letters: ['c', 'd', 'f', 'h', 'k', 'l'] }, … ],
  double: [ { letters: ['ph', 'th', …], note: '…' }, … ],
  …
}
```

`PARTS` is the only thing you edit to regroup letters. A loop walks it, and **each part
becomes one lesson**:

```
part { letters: ['ph','th','kh'] }
   │
   ├─ concept step        "Double consonants, part 1" + every letter with a play button
   ├─ speak step × 3      say ph · say th · say kh
   └─ pick step  × 3      "Which letter do you hear?" (shuffled order)
```

Think of `PARTS` as the ingredient list and the loop as a cookie cutter: same shape every
time, different dough.

### Where the letter's data comes from

```js
const byLetter = Object.fromEntries(consonants.map((c) => [c.letter, c]))
byLetter['ph']  // → { letter: 'ph', sound: 'p-h', audio: '/assets/…/ph.mp3', … }
```

`Object.fromEntries` turns the list into a lookup table, so the loop can go from `'ph'` to
its recording in one step. **Why this matters:** when you re-record a letter in
`reference.js`, the Alphabet tab and these lessons both pick it up. There's one source.

---

## 3. The wrong answers are look-alikes (and only ones you've learned)

A pick step needs 3 wrong options. Random ones would be too easy: nobody confuses `ph` with
`z`. So `distractors()` picks the letters that **look most like** the answer:

```
answer: nph   →   wrong options: ph, np, nth
answer: ph    →   wrong options: rh, qh, kh
```

### How "looks like" is measured

`likeness(a, b)` counts shared letters, with a bonus if one contains the other and a
penalty for different lengths. `nph` vs `ph` shares 2 letters and contains it, so it scores
high. `nph` vs `z` shares nothing, so it scores low.

### "Only ones you've learned"

```js
const known = []        // grows as the loop goes
// part 1 of singles:  known = [c, d, f, h, k, l]
// part 2 of singles:  known = [c, d, f, h, k, l, m, n, p, q, r, s]
```

Each part adds its letters to `known` **before** making its picks, and the picks only draw
from `known`. So Part 1 can never ask you to tell `ph` from `p`: you haven't met `ph` yet.

### The tie problem (a bug that got fixed)

Single letters share nothing, so **every** candidate scored the same. The sort kept them in
alphabet order, and every question offered `c, d, f`. The fix is two tiebreakers:
1. Letters from the **same part** first.
2. Then a fixed per-letter shuffle.

> **Lesson:** when you sort by a score, ask "what happens when everything ties?"

---

## 4. "Fixed" shuffles (seededShuffle)

The lessons are built **when the app starts**. If they used `Math.random()`, the order
would change every launch, so a learner reopening Part 2 would see a different lesson.

`seededShuffle(list, 'vp-cons-double-1')` turns the text into a number (the **seed**) and
shuffles with that. The same text always gives the same order. It's like shuffling a deck
the same way every time because you always start from the same trick.

(The chips inside a step still use the normal `shuffle`. Those are *meant* to change.)

---

## 5. The explanations: rules first, your words on top

Each letter shows one line, picked by `hintFor(c)`. It tries three things in order:

```js
EXPLAIN[c.letter]      // 1. your own words (hl, hm, hn, ml, pl, ny, ts, tx, xy)
|| builtFrom(c.letter) // 2. the + h / n + rule
|| soundHint(c)        // 3. the old "sounds like" from reference.js
```

`||` means "if the left side is empty, try the right". So your hand-written line always
wins, and the rule fills in everything that fits a pattern.

### The rule (`builtFrom`)

```
ends in h, and what's before it is a real consonant   →  "p with a breath after"
starts with n, and the rest is a real consonant       →  "p with a nasal 'n' at the beginning"
both                                                  →  "p with … and a breath after"
```

The **"is a real consonant"** check is what keeps `hl` out (it would be "hl → h + l"
backwards) and the `NOT_N_PLUS` list keeps `ny` out (it's its own sound, not n + y).

### Bold inside the explanations

`'a nasalized **"n"** coming before the **"y"**'` is rendered by `renderBold()` in
`PracticeSteps.jsx`. It splits on `**` and makes every second piece bold. The same helper
draws the intro cards.

### The Reference tab version

Tiles are ~100px wide, so `consonantNote()` gives a **short** form ("nasal "n" + p +
breath"). It uses the same `breathBase` rule, so lessons and Reference can't disagree.

---

## 6. The listening review: every consonant, split in half

```js
const everyConsonant = …all 56, in course order…
const half = Math.ceil(56 / 2)                    // 28
reviewLesson('vp-cons-review',   1, everyConsonant.slice(0, half))   // first 28
reviewLesson('vp-cons-review-2', 2, everyConsonant.slice(half))      // last 28
```

`slice(0, 28)` is "the first 28", and `slice(28)` is "from 28 to the end". Part 1 kept the
old id (`vp-cons-review`) on purpose: anyone who finished the old review still has it ✓.

---

## 7. Building a consonant from scrambled letters (letter mode)

There's one build review **per level** (`consonantBuildLessons`: Single, Double, Triple,
Quadruple). It's the same `GROUP_ORDER.map(...)` cookie cutter as the parts, with each level
giving all of its letters. Each one reuses **ComprehensionStep**, the one you built. Normally it splits a
sentence on spaces, so each word is a chip. Two new fields change that:

```js
{ type: 'comprehension', letters: 'nph', decoys: ['l'], heading: 'Build the consonant…' }
```

- **`letters`:** `[...'nph']` → `['n', 'p', 'h']`. Each letter is a chip.
- **`decoys`:** extra wrong chips. For `nph` the spare is `l`, so `npl` is a tempting wrong
  build. For a single letter like `k` the spare is `n`, so it's "k or n?" instead of a
  one-chip gimme.

### Why Check needed a new rule

Before, Check unlocked when the pool was **empty**. With a decoy the pool never empties (the
decoy stays behind), so Check would never unlock. The new rule:

```js
const ready = placed.length === tokens.length   // placed as many chips as the answer has
```

Without decoys, this is exactly the old rule. That's the test of a good change: **the old
case still behaves the same**.

---

## 8. The Correct / Not quite panel now carries the sentence

For sentence steps (comprehension, and hear-Hmong-build-English), the sheet shows the
translation and "Words in this sentence". It stays **closed** until tapped, because it
errored when open by default.

Two small functions decide it, in `FeedbackSheet.jsx`:

```js
isSentenceStep(step)   // true for sentence steps, false for letter steps
sheetClearance(step)   // how much empty room the runner leaves below the step
```

Why `sheetClearance` exists: the sheet covers the bottom of the screen. The runner adds an
empty spacer the same height so you can still scroll your answer up above it. A taller
sheet needs a taller spacer. **If a sheet ever hides the step's last lines, this number is
the one to raise.**

---

## 9. A word's meaning in context (nyob)

The dictionary says **nyob** = "to be located; to live; to stay". In **Kuv nyob zoo** it
means a state of feeling. Changing the dictionary would break every other sentence, so the
meaning is attached **to the step** instead:

```js
function withContextGlosses(step) {
  if (!/\bnyob zoo\b/i.test(step.hmong)) return step        // not our sentence: unchanged
  return { ...step, glosses: { ...step.glosses, nyob: 'to be (a state of feeling)…' } }
}
lessonSingular.steps = [...].map(withContextGlosses)
```

- `\b` in the regex means "word boundary", so `nyob zoo` matches but `nyobzoo` wouldn't.
- `{ ...step, glosses: … }` copies the step and changes one field. The original stays
  untouched (the same "never mutate" idea as `setPlaced((p) => [...p, chip])`).

Anything that shows a word's meaning (the tap bubble, the word list) checks `step.glosses`
before the dictionary.

> **Try it:** a new sentence uses **mus** in a sense the dictionary doesn't list first. Where
> would you add it? <details><summary>Answer</summary>Give that step `glosses: { mus: '…' }`
> in the data, or add a rule like `withContextGlosses` if many steps need it.</details>

---

## 10. Why nkawd has no say-it step

`lessonIsReady(lesson)` hides any lesson that has a speak step **without audio**. A speaking
lesson with nothing to imitate is a broken lesson. **nkawd** isn't recorded, so giving it a
speak step would hide the whole Dual lesson. It's taught in the intro, the picks and the
match instead (they need no audio). Record it, add one `speakPron('nkawd', …)` line, done.

---

## Where to look

| What | File |
|---|---|
| Course order, pronoun lessons, nyob context | `src/data/vocabPractice.js` |
| Consonant parts, explanations, reviews | `src/data/consonantPractice.js` |
| Listen-only picks, bold in explanations | `src/components/practice/PracticeSteps.jsx` |
| Letter mode, decoys, `ready` | `src/components/practice/ComprehensionStep.jsx` |
| Duolingo-style English building | `src/components/practice/TranslateStep.jsx` |
| Sentence details in the panel | `src/components/practice/FeedbackSheet.jsx` |
| Reference tile notes | `src/components/reference/LetterGrid.jsx` |
