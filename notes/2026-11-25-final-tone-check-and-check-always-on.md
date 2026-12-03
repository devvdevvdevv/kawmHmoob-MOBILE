# Final tone check (random) + Check is always on in every builder (2026-11-25)

## 1. Check is always enabled in every builder
Author: *"for the no tone builders … the check still applies, this can cause users to cheat:
no tone e, chips e s, user can put in es and the check will not be open. Check needs to be
open at all times to prevent cheating; this applies for every other builder."*

**The leak:** Check unlocked only when the learner had placed exactly the answer's number of
pieces. With a decoy chip on the table, a greyed-out Check said "wrong number of pieces". For
a mid-tone syllable (e), placing e + s kept it grey, which gave the answer away.

**Now** Check is enabled at all times; extra or missing pieces are simply wrong.

| Builder | File | Was |
|---|---|---|
| Comprehension (sentences, letters, syllables) | `src/components/practice/ComprehensionStep.jsx` | `disabled={!ready}` (placed = answer length) |
| Hear Hmong → build English | `src/components/practice/TranslateStep.jsx` | `disabled={!allPlaced}` |
| Words → sentence builder (has decoy words) | `app/words/sentences/[groupId].jsx` | `disabled={!complete}` |
| Build words | `WordBuildStep.jsx` | already always on |

The gating variables are commented out with a restore note.

## 2. ★★ Final tone check · Everything, mixed (`vp-tone-final`)
Author: *"one more for the tone differences, a final one, that's comprehension based … randomized
and uses everything so learners would have to use their unexpected knowledge."*

- **Where:** the last lesson of **Tones on every vowel**, after the ★ build review.
- **The pool:** every vowel (13) × every tone (8), in two formats, so 208 questions:
  - **build it** from letters (the decoy is the partner tone; the compare cards play the pair)
  - **which tone?** (4 options, always including the partner)
- **Random every visit:** the runner draws **40** at random and shuffles them each time the
  lesson starts. A restart gives a new set.
- **The intro** lists the four confusable pairs with their cues.

**The runner change** (`src/components/practice/PracticeRunner.jsx`): a lesson can now set
`shuffle: true` (new random order of the steps after the opening concept cards, each start)
and `sample: N` (only N of them). Lessons without these behave exactly as before. To make any
other lesson random, add those two fields.

## 3. ★ Final consonant review · Everything (`vp-cons-final`)
Author: *"there needs to be a final consonants review that contains everything: single,
double, triple, quad."*

- **Where:** the last lesson of the **Consonant review** section, after the two listening parts.
- **What's in it:** every one of the **56 consonants once**.
  - **Half are builds** (from the consonant's letters plus a look-alike decoy letter). The
    other half are **listen-and-pick**, with look-alikes from the whole alphabet.
  - Which half is which is fixed but mixed across levels.
- **Random order every visit:** `shuffle: true`, but no `sample`, so it always contains all 56.
- **The intro** recaps the three cues: hum = n in front, puff of air = h after, quiet breathy
  start = h in front.
- **Code:** `lessonConsonantFinal` in `src/data/consonantPractice.js`.
- **Checks:** check-foundations passes (49 lessons, 1,445 steps, 0 problems). Lint is clean;
  web and android build.

## Checks
- `node scripts/check-foundations.mjs`: 48 lessons, 1,388 steps (the final lesson's 209 are
  its pool), 0 problems.
- Lint is clean on the changed files; web and android build.
- Not tried on the phone.
