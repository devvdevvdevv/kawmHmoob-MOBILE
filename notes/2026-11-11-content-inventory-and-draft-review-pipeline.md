# What the app actually contains, and the draft-review pipeline (2026-11-11)

The author: *"I need to add more content, and more vocabulary to make the app
better. Additionally, I need to make the app more linear and easily accessible."*

Measured first. **The app does not have a volume problem.** It has 2,091 words
and 864 finished sentences it cannot show anyone.

---

## 1. The inventory

| | count |
|---|---|
| Vocabulary words | **2,091** in 107 categories |
| …with an example sentence | 1,540 (74%) |
| …**of which AI-drafted, parked** | **864** |
| Human sentences usable in the builder | **462** |
| Drafts in the builder's unverified group | 752 |
| Path units | 45 — **19 short** on human sentences |
| Speak lessons | 21 — **6 ready** |
| Stories | 6, one per genre |

`source: 'ai'` is the entire gate (`INCLUDE_UNREVIEWED_AI`, false). So the repo
owns **1.6× more sentence content than it can use**, and unlocking it requires no
writing.

### ⚠️ The first-run experience is the thinnest part of the app

| unit | sentences | human | unverified |
|---|---|---|---|
| u-greetings (1, FREE) | 10 | 5 | **5** |
| u-pronouns (2, FREE) | 10 | 5 | **5** |
| u-common-nouns (4, FREE) | 10 | 2 | **8** |
| u-colors / u-family / u-verbs | 10–15 | all | 0 |

`u-greetings` carries **twenty words and one human-written example sentence**.
Units 5–7 are clean. The ladder is backwards: the polished units sit behind the
ones a stranger meets first. **Only 56 drafts sit in free units** — less than two
batches of review fixes the whole first impression.

### ⚠️ Speak is 71% invisible, and it is already written

`visibleSpeakCategories()` returns **2 of 7**. `cat-food` has five lessons and
zero visible; `cat-everyday` has six. They are gated on `ready`, which waits on
audio — not on authoring. A whole tab exists and cannot be reached.

## 2. Two things I guessed wrong, recorded so they are not re-guessed

- **"The drafts are templated boilerplate."** False. 779 of 864 have a UNIQUE
  sentence shape; only 85 share one and the worst repeat is 7× (`Kuv pom ib tus
  ___.`). They are worth reviewing, not discarding.
- **"The Words tab is a flat list of 107 categories."** False.
  `categoryGroups` (vocabulary.js) already builds **13 themed groups with
  emoji, title and blurb**, and `VocabCategoryGrid` renders them with search and
  a progress band. The grouping the author asked for mostly exists.

## 3. The pipeline that was missing

`export-sentences-needed.mjs` exports words with NO sentence, for writing new
ones. **Nothing exported the sentences that already existed.** Two scripts now
close that loop.

### `scripts/export-drafts-for-review.mjs`

864 drafts → 22 batches of 40 in `_incoming/review/`, plus `REVIEW.md` and
`SUMMARY.md`.

⚠️ **The ORDER is the feature.** Free path units first in course order, then the
rest of the course, then Words themes, then reading support last (the reader's
dictionary, not a deck — fewer eyes per mistake):

```
  56  free path units     ← batch-01
 317  other path units
 346  word themes
 145  reading support
```

Value is front-loaded deliberately, so stopping after two batches is a real win
rather than an unfinished job.

### `scripts/approve-sentences.mjs`

Reads a marked batch. `ok: true` approves, `false` leaves it parked, `null` is
skipped. Editing `hmong`/`english` and setting `ok: true` writes that text and
approves it in one pass. Approving deletes `source: 'ai'` and removes
`'unreviewed'` from `tags`; nothing else on the entry is touched.

⚠️ **It refuses rather than guesses**, and nothing is written unless EVERY
approved row resolves — an id that appears 0 or 2+ times, an entry whose
`source: 'ai'` cannot be pinned to exactly one line, an unparseable literal.
After writing it asserts the `source: 'ai'` count fell by exactly the number
approved, and refuses the write if it did not.

⚠️ **Two entries will always be refused**, and that is correct:
`yog-to-be-located` and `yog-pattern-nyob-place` carry two `source: 'ai'` on one
line (they have `moreExamples`). They need hand-editing. Note that
`grep -c "source: 'ai'"` reports **914** (matching LINES) while the real
occurrence count is **916** — those two lines are the difference.

### Self-tested, then reverted

Verified on a real copy: an unresolvable id refuses and exits 1; an approved row
loses only its tag; an edited row gets the new text, loses `source: 'ai'` AND the
`'unreviewed'` tag, and keeps `id`/`hmongRPA`/`english`/`category`/`audioFile`
byte-for-byte; a rejected row is untouched; `check-vocabulary` passes after the
write.

⚠️ **Then `vocabulary.js` was restored byte-identical and the batches rebuilt.**
No sentence was approved. Which drafts are correct Hmong is the author's call,
not a script's and not Claude's — see the standing rule that author-written
Hmong is imported verbatim.

## 4. On "more linear and easily accessible"

The author: *"a better more cohesive interface that describes everything, think
of duo lingo… everything is grouped. People like learning paths, so far we mostly
have this already for paths and speaking."*

What already has the shape: **Paths** (45 units inside Learn's chapters),
**Speak** (7 categories → lessons), **Words** (13 themed groups with blurbs).
`/course` was retired to a redirect on 2026-08-04, so that duplication is gone.

What does not, and is small:

- ⚠️ **Five sets describe nothing.** `categoryGroups` sweeps anything unassigned
  into a `more` group with **no blurb**: `dates`, `tense-patterns`,
  `misc-phrases`, `misc`, `general-vocabulary`. This is literally the one place
  the app fails to describe itself. Assigning them to real themes (or writing the
  group a blurb) is a data edit.
- **Reading has no progression.** 6 genres, one story each — grouped, but there
  is nothing to work *through*.
- **Three live routes to one unit**: Home's Continue card, Learn's chapters,
  `/path`'s full list.

What does not, and is NOT small:

- **There is no single spine across content types.** Home's Continue card
  sequences the path only. Nothing ever says "now read a story" or "now do a
  Speak lesson" — which is the actual Duolingo mechanic. Building that is a
  cross-section change, and ⚠️ a Paths redesign was reverted on 2026-09-25 for
  restructuring a working layout. **Not started; needs a decision first.**

Related: [2026-09-28-process-playbook], [2026-10-27-unverified-sentences-admin-only],
[2026-09-20-vocab-batch-import], [TODO].
