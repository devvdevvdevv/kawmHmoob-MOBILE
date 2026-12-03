# Struggle log + practice pool (2026-11-25)

Author: *"We need to keep track of everything a user struggled on, so if a user fails a part
more than twice in a related group, for example ag, as, etc, it should log that during the
lesson complete: issues with these specific tones. We would ask if the user would want to add
that to the dedicated practice pool."*

## How it works

1. **During a lesson** (`PracticeRunner.jsx`): every miss, retries included, is logged in
   `tally.fails`, keyed by the step's `item`:
   `{ count, label, group, step }`.
   - **Group:** from the item prefix. `tone-` / `syl-` → Tones, `cons-` → Consonants,
     `vowel-` → Vowels, `word-` → Words, `pron-` → Pronouns, `sent-` → Sentences.
   - **Label:** what the learner reads, e.g. `ag`, `as`, `ph`, `noj`.
   - **Step:** a clean copy of the missed step (no retry flags), kept so it can be asked again
     exactly.
2. **On the finish screen** (`LessonCompleteModal.jsx`): `struggleGroups(fails)` returns every
   group whose misses add up to **more than two** (3+). The card reads **"You struggled with ·
   Tones: ag, as ×2"**, then *"Add these to your practice pool to work on them later?"* with
   **Add to my pool** / **Not now**.
   - The answer resets each time the modal opens (a redo asks again).
   - Speak lessons don't pass `struggles`, so they look the same as before.
3. **The pool** (`src/lib/practicePool.js`, new): saved per user (AsyncStorage
   `practice-pool:v1:<user>`), one entry per item, with its step, the lesson it came from and
   when it was added. `usePracticePool()` → `{ entries, count, add, remove }`.
4. **Practising** (`app/practice/pool.jsx`, new route `/practice/pool`):
   - All pooled items run as one mixed lesson, in a new random order each time (`shuffle`).
   - **Graduating:** an item right on the **first try** leaves the pool when the lesson is
     finished. Missed ones stay, and repeat until right within the run as usual.
   - The finish line reads "N cleared from your pool · M still to practise".
   - An empty pool shows how to add to it.
5. **Entry point:** a **"My practice pool · N"** card at the top of the Foundations topic
   screen, shown once the pool has something in it.

**Threshold:** "more than twice" = a group's misses ≥ 3 in one run (`struggleGroups(fails, 2)`).
Change the `2` to tune it.

## Checks
- **The grouping**, tested on a sample run (ag ×1, as ×2, ph ×1): Tones shows (ag, as ×2), and
  Consonants (1 miss) doesn't.
- **Lint** is clean on all six files; web and android build.
- **Not tried on the phone:** check that the card fits on a small screen (the modal's scroll
  area grew from 280 to 380).

## Also today: Foundations consonants in Emily's voice

Author: *"replace the consonants with Emily's recording if possible."* In
`src/data/consonantPractice.js`, every consonant step, card row, build and review now plays
`consAudio(c)` = Emily's `audioFemale` when she recorded it, else the original male clip.

- **Emily's coverage:** 37 of 56, meaning every double, triple and quadruple **except hm and
  nqh**.
- **Still male:** she recorded **none of the 17 single consonants**, so the singles (plus hm,
  nqh) stay in the male voice. They switch automatically once her recordings are added to
  reference.js.
- **Checked:** check-foundations confirms all her files are in audioMap (49 lessons, 0
  problems). Lint is clean; web and android build.
- **To record (for the checklist):** Emily's 17 single consonants, plus hm and nqh, so the whole
  consonant course is one voice.

## Files
- `src/components/practice/PracticeRunner.jsx`: `fails`, `logFail`, `struggleGroups`,
  `GROUP_LABEL`.
- `src/components/speak/LessonCompleteModal.jsx`: the struggles card and the pool question.
- `src/lib/practicePool.js` (new), `app/practice/pool.jsx` (new).
- `app/practice/[lessonId].jsx`: passes `struggles` and adds to the pool.
- `app/practice/topic/[topicId].jsx`: the pool card.
