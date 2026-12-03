# High-Frequency Verbs split into three sets (2026-11-25)

Author: *"I need you to separate the vocab grammar words. High-frequency verbs: separate everything
after nyiam; vam and everything else goes into other verb categories."*

| Set (id) | Title | Words |
|---|---|---|
| `verbs` (unchanged id) | High-Frequency Verbs 💬 | txuas … nyiam: **32** single verbs |
| `verb-phrases` (new) | Verb Phrases: Verb + Noun 🔗 | noj mov, nyeem ntawv, sau ntawv, mloog lus, hais lus, haus dej, ua haujlwm, mloog nkauj, tham lus, nug lus, ntxuav tais diav, ntxuav khaub ncaws, ua noj, thaij duab, yos noj: **15** |
| `verbs-more` (new) | More Verbs ➕ | vam, tsuj, tsuj raug, tsawv, mag, tom, yeej: **7** |

**tsuj raug** has a space, but it's verb + result, not verb + noun, so it sits with tsuj.

## How
- **Via `SET_SPLITS`** in `src/data/vocabulary.js` (the existing split mechanism), not by
  moving entries in the file. Word **ids are unchanged**, so progress, notebook and flashcard
  marks stay attached. A split overrides the old "fundamentals are not split" note, at the
  author's request.
- **`applySplits` gained a part-level `id`, `title` and `emoji`,** so a part can be its own named
  set instead of "High-Frequency Verbs 2". Other splits behave as before.
- **Both new sets are in the Grammar Essentials theme,** right after High-Frequency Verbs.
- **Both are FREE** (`vocabAccess.js`), as their words were. The free unit Verb + Noun reads
  `verb-phrases`.

## Paths and lessons that followed the words
- **u-verb-noun (Verb + Noun):** categories `verbs` → `verb-phrases`.
- **u-siab (Feelings):** `verbs` → `verbs-more` (for vam).
- Both are swaps, not adds, to keep the 3-set-per-unit cap.
- **The Verb + Noun lesson** (`lessons/verb-noun.js`) now links `vocab: 'verb-phrases'`.
- **Core Verbs (u-verbs)** is unchanged: its 20 words are all in the 32.

## Checks
- **check-path:** back to the 9 known older problems. The split briefly made u-siab and
  u-verb-noun bundle 4 sets; fixed with the swaps above.
- **check-vocabulary** passes; **check-foundations:** 49 lessons, 0 problems.
- **Lint** is clean; web and android build.
- **Scripted:** 32 / 15 / 7 words, every word's `category` matches its set, all free.
