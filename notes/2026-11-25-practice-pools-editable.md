# Practice pools: three pools, editable, say-it-once + comprehension (2026-11-25)

Follows `2026-11-25-struggle-log-and-practice-pool.md` (the struggle log and the first, single
pool).

Author: *"for the practice pool add the recording voice too, but not so much, only record once
for each, that's it; focus on the comprehension and understanding. We need to make the
practice pool editable, so users can add whatever tones they feel they need to focus on. Give
it a small UI, but also make it so that the words the user chose from the other checks are
accessible like it is currently. We should make a pool for each, consonants and vowels; tones
will be a part of vowels. Make sure we separate each part, 1 consonants, 2 consonants … but
write it better, more academic."*

## The three pools
| Pool | Items | How they get in |
|---|---|---|
| **Consonant pool** | `cons-<letter>` | editor chips, or from a lesson |
| **Vowel and tone pool** | `vowel-<v>`, `tone-<m or mid>`, `syl-<v><m>` | editor chips (vowels, tones), or from a lesson (syllables like ag) |
| **Words from your lessons** | `word-`, `pron-`, `sent-`… | from a lesson only (the editor shows them with ×) |

`kindOfItem()` in `src/lib/practicePool.js` sorts items into pools by prefix. Entries saved
before this change get their pool from their item; the storage key is unchanged.

## The editor (`/practice/pool-edit?kind=…`): a small UI
One section per part, with academic names; tap a chip to add it or take it out (filled = in
the pool):
- **Consonants:**
  - **Monographs:** single-letter consonants
  - **Digraphs:** two-letter consonants (one sound written with two letters)
  - **Trigraphs:** three-letter consonants
  - **Tetragraphs:** four-letter consonants
- **Vowels and tones:**
  - **Simple vowels (monophthongs):** a e i o u w
  - **Diphthongs:** ai au aw ia ua
  - **Nasalised vowels:** ee oo
  - **Tones (Cov Cim):** each chip shows the letter and its name with the Cim (b · High · Cim
    Siab…)
- **"From your lessons":** items added at a lesson's end that aren't chips (ag, a word…),
  each with ×.

## Practising (`/practice/pool-run?kind=…`)
Built by `src/lib/poolLesson.js`. Per item: **say it once**, then comprehension.

| Item | Steps |
|---|---|
| consonant | say → hear and pick (look-alikes from the whole alphabet) → build from letters (+ decoy) |
| vowel | say → hear and pick → build |
| tone | say (on a) → name it on o, u, ee (look-alike always offered) → build on i (partner decoy + compare) |
| syllable (ag) | say → name its tone → build |
| word / sentence | say (if it has audio) → the exact step it was missed on |

- **Order:** each item stays one block (say first, then its questions); the blocks come in a
  new random order each run.
- **Graduating:** an item with no first-try miss leaves the pool when the run is finished.
- **Where the steps come from:** `consonantDrillSteps`, `CONSONANT_LEVELS` (consonantPractice.js);
  `vowelDrillSteps`, `toneDrillSteps`, `syllableDrillSteps`, `splitVowelTone`, `VOWEL_SETS`,
  `TONE_LIST` (vowelTonePractice.js).

## Screens
- `/practice/pool`: the hub. Three cards, each with a count, **Practise** (or "Empty") and
  **Edit** / **View**. This file used to be the single-pool lesson.
- The Foundations screen's **"My practice pools"** card is **always shown** now (you can build
  a pool yourself). Was: only once something had been added.
- The lesson finish screen's "Add to my pool" is unchanged; items land in the right pool by kind.

## Checks
- **Every chip, as a pool:**
  - consonants: 56 items → 168 steps
  - vowels and tones: 21 items → 79 steps
  - every item has exactly one say step and 2+ questions; no duplicate ids, no bad answers,
    audio everywhere
- **check-foundations:** 49 lessons, 0 problems.
- **Lint** is clean; web and android build.
- **Not tried on the phone.**
