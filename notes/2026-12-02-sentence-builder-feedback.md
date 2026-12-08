# Sentence builder: feedback after Check (2026-12-02)

Steps 1–7 of `learning/feature-logic/sentence-builder-feedback-guide.md`. Steps 1–6 were written by the author with Claude teaching (2026-11-27 → 2026-12-02). The rest Claude added on the author's request (*"add everything that I wanted, BUT document everything … I will learn it later"*): the LCS switch, `w-full`, the tidy-up, and Step 7. The goal is from `notes/2026-11-27-writing-vision.md`: when a build is wrong, show **where** it went wrong and **why**, inside the builder.

## What the learner sees now

**After a wrong Check**, in the result panel (`app/words/sentences/[groupId].jsx`):
1. **"You built" row** (`CompareRows`). The learner's words as tiles: green if right, red with ✗ if wrong. A tile named by the grammar hint gets a small **"Rule"** label, so the colour and the explanation point at the same word.
2. **"Grammar in this sentence"** (`SentenceGrammar`). A closed drop-down listing the concepts the sentence uses, each with its blurb. Each title, with an arrow icon, links to that concept's drill (`/words/sentences/<id>`).
3. **Partial credit, then the answer** (Hmong, English), then the Next button. Unchanged.
4. **The grammar hint card** (`grammarHint`), below the button: one rule explaining the mistake, with a link to its lesson.

**On the finish screen:** under the three stats, **"What tripped you up"** lists up to 3 of the hints that fired this session, most-repeated first, with a count ("2× →"). Each row links to the rule's lesson.

## The parts

| File | What it does |
|---|---|
| `src/lib/sentenceBuilder.js` → `compareBuild(placed, tokens)` | Slot by slot: is word *i* the answer's word *i*? Returns `[{ text, ok }]`. **No longer used by the UI**, kept as the simple version to learn from. |
| `src/lib/sentenceBuilder.js` → `compareBuildLcs(placed, tokens)` | **What `CompareRows` uses (since 2026-12-02).** Same output, but matched by longest common subsequence. One missing or extra word doesn't turn every word after it red, and it loops over `placed`, so pressing Check early can't make blank tiles. |
| `src/components/sentences/CompareRows.jsx` | Props `placed`, `tokens`, `culprits`. Draws the tile row; `culprits` is `hint?.words \|\| []`. |
| `src/lib/grammarHints.js` | Word rules added 2026-12-01, checked before the two word-type rules: **can't vs not yet** (`tsisTauHint`, ruling 2026-09-26) and **trick word picked** (`trickWordHint`: decoy chips, plus no yog before an adjective, ruling 2026-09-28). Every hint returns `{ id, title, body, lessonHref, lessonLabel, words }`. |
| `src/components/sentences/SentenceGrammar.jsx` | Prop `hmong`. `conceptsOf(hmong)` gives the ids, `GRAMMAR_CONCEPTS.filter(c => ids.includes(c.id))` gives title + blurb, and it returns `null` when there are none. `w-full` because the result panel is `items-center`. Rendered with `key={exercise.id}`, so each sentence starts closed. |
| `[groupId].jsx` → `struggles` state | The struggle log (Step 7). In `check()`, each hint that fires is counted under its `id`. `start()` resets it. The finish screen turns it into `topStruggles`. |

## How the struggle log works (to learn later)

**1. The state is an object keyed by hint id, not a list:**
```js
{ 'tsis-tau-means-not-yet': { title, lessonHref, lessonLabel, count: 2 },
  'trick-yog-for-hu ua':    { title, lessonHref, lessonLabel, count: 1 } }
```
Making the same mistake twice bumps one count instead of adding a second row. It's the same "lookup object" idea as `TRICK_WORDS` in `grammarHints.js`.

**2. Adding to it, in `check()`:**
```js
setStruggles((log) => ({ ...log, [found.id]: { …, count: (log[found.id]?.count || 0) + 1 } }))
```
- `(log) => …` is the updater form of a setter: React hands you the current value.
- `...log` copies every existing entry. React state is never edited in place; you make a new object.
- `[found.id]:` is a *computed key*: the key is the value of `found.id`, not the literal word "found.id".
- `log[found.id]?.count || 0`: the first time there's no entry, so `?.` gives `undefined`, and `|| 0` turns that into 0. Then `+ 1`.

**3. Showing it, on the finish screen:**
```js
Object.entries(struggles).sort((a, b) => b[1].count - a[1].count).slice(0, 3)
```
- `Object.entries` turns the object into a list of `[id, info]` pairs, so it can be sorted and mapped.
- `b[1].count - a[1].count` sorts biggest count first (`[1]` is the info half of the pair).
- `slice(0, 3)` keeps the top three, because the finish screen is `scroll={false}` and a long list would push the buttons off it.
- Rendered with the same `<Link asChild><Pressable>` pattern as `SentenceGrammar` and `GrammarHintCard`.

## Decisions
- **The drop-down only appears after a wrong Check.** Some blurbs name words ("Tus, lub, cov", "No, ntawd, ko"), so above the tray they hinted at the answer. The author placed it with `CompareRows`, in the wrong-answer block. Earlier advice was to move it below the Next button, but the author's placement was kept.
- **The "You built" row is for wrong answers only.** On a correct answer it would just repeat "Correct".
- **One hint at a time**, the first rule that matches. Unchanged.
- ~~**Concept links go to the drill, not a lesson.**~~ **Changed 2026-12-03 (author: "link to the paths"):** concept titles now link to the path unit, at `/path/<unit id>`. `CONCEPT_UNIT` at the top of `SentenceGrammar.jsx` is a lookup object, concept id → unit id, matched by unit title in `src/data/path.js`. A concept with no entry shows its title with no link or arrow. Five have no clear unit yet and are commented out: direction, aspect, to-be, wanting, yesno. Note that `/words/paths/…` was never a route, because the paths live at `/path`.
- **The struggle log was session-only at first.** It's now also saved, and shown on the hub (see "Struggle log, saved").

## Struggle log, saved (2026-12-02)
The author said *"go ahead and add that too"* (saving the struggle log between sessions). Claude picked where it shows: the sentence builder hub, not the practice pool.

**Why not the practice pool:** pool items are things the practice runner can *replay* (a consonant, a vowel, a word step). A grammar hint is a rule with a lesson, so there's nothing to replay.

**The pieces:**

| File | What |
|---|---|
| `src/lib/struggleLog.js` (new) | `useStruggleLog()` → `{ top(n), record(hint), clear(), count, ready }`. Saved per user in AsyncStorage `sentence-struggles:v1:<user>` as `{ entries: { <hint id>: { id, title, lessonHref, lessonLabel, count, lastAt } } }`. A copy of the `practicePool.js` pattern: module cache + listeners + fire-and-forget save. Every part is commented. |
| `[groupId].jsx` → `check()` | `struggleLog.record(found)` next to the session log. It records at Check, not at the end, so a session quit halfway still counts. |
| `app/words/sentences/index.jsx` (hub) | **"Mistakes you make most"**: the top 3 by count (ties go to the most recent), as plain rows like "Yours to practise", each with "N×" and a link to the lesson, plus a small **Clear** link. It sits below Up next, because Up next stays the screen's one main thing. It only shows when there's something saved. |

**Behaviour to know:**
- **Titles refresh on each record,** so when the author rewrites a hint's English, the hub picks it up the next time that hint fires.
- **Clear has no "are you sure?".** The stakes are low (it's a counter); add one if wanted.
- **Guest and signed-in users have separate logs,** the same as the practice pool.

**To learn it:**
- **Read `practicePool.js` first,** then `struggleLog.js` side by side: they're the same machine with different data.
- **Concepts:** the async load (`loadJSON(...).then`), the `useEffect` subscribe/unsubscribe (the returned function), and the `useCallback` setters. That's course lessons 05 (async) and 07 (state and effects).

**Checked:** lint is clean and `expo export --platform web` builds. Not tried by hand yet.

## Grammar hints finished (2026-12-02)
The author asked to *"finish grammar hints"*. In `src/lib/grammarHints.js`:

**Commented out, not deleted:** the unfinished `tsis-tau-cant` entry and the two empty `{}` in `RULES`. None of them could ever fire:
- `RULES` compare word *types*, and `tagOf` only knows `classifier`, `noun` and `adjective`.
- `tagOf` returns `null` for anything else, so `before: ''` / `after: 'verb'` matched nothing.
- Can't vs not yet is already handled properly by `tsisTauHint`.

**Two new word rules**, which go where those slots were meant to go. Both are grounded in the app's own drill blurbs and use only the author's Hmong:

| id | Fires when | Example | Lesson |
|---|---|---|---|
| `pointer-after-noun` | The answer has no / ntawd / ko after a noun, and the learner put it **before** that noun. The noun is the nearest `tagOf` noun before the pointer, so "tus aub dub no" finds aub. `no` in hnub no / nim no / hmo no is skipped. | built "tus **no aub** loj heev" | This & that |
| `intensifier-after-word` | The answer has heev / kawg right after a word, and the learner put it **before** that word. tshaj / dua are left out ("more / most" works differently). | built "tus aub no **heev loj**" | Adjectives |

**Order is now:** trick word → can't / not yet → pointer → intensifier → the two type rules. The first match wins.

**Tested** with a scratch script:
- pointer swapped → `pointer-after-noun`
- very swapped → `intensifier-after-word` (twice)
- correct build → nothing
- "Hnub no kuv mus" with hnub no swapped → nothing (not a pointer)
- classifier swap → still `classifier-before-noun`
- can't vs not yet → still `tsis-tau-means-not-yet`

Lint is clean.

**Author:** the English titles and bodies are Claude drafts, like the rest of this file. The intensifier body glosses Nws as "he/she", so check that wording.

## Four more grammar hints: missing words (2026-12-05)
The author picked *"more grammar hints"* and said *"write them for me"*. Claude wrote them in `src/lib/grammarHints.js`, with every part commented, for the author to learn from later. Each one is a settled ruling that had no hint yet.

**New for this file:** these are the first rules that notice a **missing** word, not just a swapped one. That works because Check is always enabled (2026-11-25): a learner can press Check with chips still in the tray, so the skipped word just isn't in `built`.

| id | Ruling | Answer | Fires on a build like |
|---|---|---|---|
| `age-takes-muaj` | 2026-09-13 | `Kuv muaj neesnkaum xyoo` | `Kuv neesnkaum xyoo`; `muaj` after `xyoo` |
| `being-takes-nyob` | 2026-09-28 | `… neeg nyob hauv lub tsev` | no `nyob`; `nyob` after `hauv` |
| `went-takes-tau` | 2026-09-28 | `Naghmo kuv tau mus` | `Naghmo kuv mus` |
| `tau-after-verb-is-ability` | 2026-09-28 + author 2026-12-04 | `Naghmo kuv tau mus` | `Naghmo kuv mus tau` |
| `road-takes-txoj` | 2026-09-14 | `… txoj kev Webster …` | no `txoj`; `kev txoj` |

**How each one decides (same honesty rule as before):**
1. **The answer must contain the pattern,** so the sentence itself proves the rule applies:
   - age = `muaj` within 4 words before `xyoo` (numbers can be several words);
   - nyob = `nyob` right before `hauv`;
   - went = `tau mus` **and** the English says "went" or "gone";
   - road = `txoj kev`.
2. **The build must break it:** the word is missing or in the wrong place.
3. **If the key word appears twice in the answer, the rule says nothing** (`countOf`). It can't tell which copy the learner moved.

**Guards worth knowing:**
- **Went:** skips `yuav tau mus` (have to go) and `tsis tau mus` (that's `tsisTauHint`'s job, and it runs first). The English check stops it firing on a `tau mus` that isn't "went".
- **Nyob:** only fires when the *answer* has `nyob hauv`, so the open question about things (food, rooms; not ruled yet) never comes up.
- **Age:** `xyoo` without `muaj` (a year, a time span) is never treated as an age.
- **Road:** if the tokenizer ever makes `txoj kev` one chip, it can't be split, so the rule just stays silent.

**`mus tau` wording.** The author on 2026-12-04: *"more like the ability to do something rather than a direct 'can', but yes kind of … depending on the context."* So the hint says: "`mus tau` (after the verb) is about being ABLE to go, close to 'can go', depending on the context."

**Order is now:** trick word → can't / not yet → **age → nyob → went → road** → pointer → intensifier → the two type rules. The new four sit right after `tsisTauHint`, so `tsis tau mus` is never explained as "went".

**Tested:**
- **Scratch script:** 19 cases, each rule's correct build, missing word and wrong order, plus the guards (a year without `muaj`, possession without `nyob`, `yuav tau mus`, `tsis tau mus`, English that isn't "went", `kev` twice). All behaved as intended.
- **Over all 462 real builder exercises:**
  - **0** correct builds trigger a hint.
  - Dropping the key word fires the right hint on real sentences: age 1, nyob 4, went 4, road 2 (e.g. `Kuv nyob hauv tsev`, `Nws tau mus tsev`, `Kuv nrhiav tsis tau lwm txoj kev`). Most of the grep matches in `src/data` are stories or sentences too long for the builder, so the counts are small.
- `npx eslint src/lib/grammarHints.js`: clean.
- Not tried by hand in the browser yet.

**Author:** the English titles and bodies are Claude drafts, like the rest of the file.

## UI pass on the grammar drop-down (2026-12-02)
The author asked to *"make the ui for grammar in this sentence a bit better"*. Same card and footprint, with no restructure and no banner:
- **Before:** every line was `text-lg text-stone-700`, so concept titles and blurbs ran together.
- **Concept title:** `text-base font-semibold text-stone-900`, still with the arrow icon.
- **Blurb:** `text-sm font-medium text-stone-600 leading-snug`.
- **Between concepts:** a thin `border-t border-cream-300` (none above the first).
- **Drop-down title:** the same `text-lg` the author chose, only darker (`text-stone-900`).

The old classes are kept in `was:` comments.

**Also commented out 2026-12-02:** Grammar in context, the path card and its quiz question. See the top of `notes/2026-11-27-grammar-in-context-cards.md`.

## Checked
- `npx eslint` on all four files: clean.
- `npx expo export --platform web`: builds.
- Not yet tried by hand in the browser.

## Open
- [ ] **Try it in the browser.** Get a sentence wrong (with a decoy, and with the words in English order), open the grammar drop-down, tap a concept, finish a session with mistakes, and check "What tripped you up".
- [ ] **Author:** rewrite the draft English in `grammarHints.js` (Claude's placeholders). Hint titles also appear on the finish screen now. The blurbs could later become a `CONCEPT_TIPS` map in your own words.
- [x] ~~Author: decide whether and where the struggle log is saved~~: built 2026-12-02 on the hub (see "Struggle log, saved"). Move it if you'd rather it lived elsewhere.
- [x] ~~`grammarHints.js` has two empty `{}` entries and an unfinished `tsis-tau-cant` rule~~: commented out 2026-12-02, and replaced by the pointer and intensifier rules (see "Grammar hints finished").

## Mistakes worth remembering (from building it)
- **`import {X}` vs `import X`.** `Collapsible` is `export default`, so braces gave `undefined`, and React threw "Element type is invalid… got: undefined".
- **Rendering `<SentenceBuilder>` (the screen) inside itself** instead of the new component draws it forever. The name after `import` is the name used in the JSX.
- **`return` inside a helper function only leaves the helper.** The `return null` has to be directly in the component.
- **`.includes` belongs to the list:** `ids.includes(c.id)`, never `c.includes(…)`.
- **`a && <A/> && <B/>` renders only `<B/>`.** Give each its own `{cond && …}`.
- **A link to a route that doesn't exist** (`/grammar/<id>`) fails silently. Check that `app/` has a screen at that path.
