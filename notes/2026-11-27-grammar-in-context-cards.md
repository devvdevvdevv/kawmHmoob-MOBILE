# Paths: Grammar in context cards (2026-11-27)

> **⏸ COMMENTED OUT 2026-12-02** (author: *"comment out all grammar in context"*). Nothing was deleted. To restore it, uncomment:
> - **`app/path/[unitId]/index.jsx`:** the `GrammarContextCard` import and the `<GrammarContextCard unitId={unit.id} />` line under `<UnitIntro>`.
> - **`src/data/quizzes.js`:** the `grammarQuizItems` import, the `questionCount` line (swap it back for the plain one), and `...grammarQuizItems(unitId)` in `getQuizDataset`.
>
> These files are untouched and still work: `src/data/grammarContext.js`, `src/components/path/GrammarContextCard.jsx`, and the fixed-choice support in `QuizEngine.jsx`. That support does nothing when no "Which is right?" items come in.

Author: *"can you elaborate on the grammar-in-context cards within the paths?"*, then *"sure, yes please build those entries."* This takes all three suggestions:
- the card is a fold-out on the unit screen;
- each card's mistake becomes a "Which is right?" quiz question;
- Claude drafted the English as placeholders.

## What it is
A unit's intro explains the grammar. This card shows **how it goes wrong**, using the author's rulings, which until now lived only in notes and memory. It has four parts, the same on every unit:

1. **The pattern:** the word order as a formula.
2. **In a sentence:** 1–3 examples, with ▶ if an example has `audio`. None do yet.
3. **Common mistake:** ✗ wrong / ✓ right, plus one line on why.
4. **When not to use it:** the boundary.

## Where
- **On the unit screen** (`app/path/[unitId]/index.jsx`), right under the intro card, with the same footprint (cream-50, rounded-md). No banner.
- **Open on the first visit** to a unit, closed after that. "Seen" is stored in AsyncStorage `grammar-context-seen:v1` as a list of unit ids. When closed, its subtitle reads "The pattern, and the common mistake".
- **Not a step:** it has no completion record, so it can't change what "complete" means for a unit.
- **Placeholder badge:** shown to admins only ("English wording is a draft"), as on lessons.

## The 8 entries (`src/data/grammarContext.js`)

All Hmong is the author's: either a ruling or a sentence already in the app. **No new Hmong.**

| Unit | ✗ → ✓ | Ruling |
|---|---|---|
| To Be: Yog (`u-yog`) | Nws yog zoo heev → Nws zoo heev | no yog before an adjective, 2026-09-28 |
| To Be: Nyob (`u-nyob`) | Muaj peb leej neeg hauv lub tsev → … **nyob** hauv lub tsev | a being somewhere takes nyob, 2026-09-28 |
| To Be: Muaj (`u-muaj`) | Kuv neesnkaum xyoo → Kuv **muaj** neesnkaum xyoo | age takes muaj, 2026-09-13 |
| Did, Got & Can (`u-tau`) | Kuv tsis tau mus (for "can't") → Kuv mus tsis tau | can't = verb + tsis tau, 2026-09-26 |
| Not & Don't (`u-negation`) | Kuv tsis mus tau → Kuv mus tsis tau | tsis + verb + tau is incorrect, 2026-09-26 |
| Time Markers (`u-tense`) | Naghmo kuv mus → Naghmo kuv **tau** mus | "went" takes tau, 2026-09-28 |
| Yesterday & Tomorrow (`u-day-frames`) | same card as Time Markers | — |
| Where Things Are (`u-location`) | nyob hauv Green Bay, Wisconsin → nyob hauv **Lub Nroog** Green Bay, **Xeev** Wisconsin | places take classifiers, 2026-09-14 (phrase from the Zong Vang story) |

**For the author to rewrite:** the `pattern`, `why` and `boundary` text. These are Claude's drafts, and each entry is marked `placeholder: true`.

- **Example glosses:** "Nws yog ib tug neeg zoo" is glossed "He / she is a good person", since Nws covers both.
- **Muaj example:** this card uses the app's most common spelling, **neesnkaum**. "nees nkaum" also appears twice in the app. That's an open spelling question; see below.

## The "Which is right?" quiz question
- **What it does:** each unit with a card gets one extra question in its unit quiz (`path-<unitId>`). It offers the ✓ and ✗ sentences as the only two choices, in shuffled order.
- **After answering:** the feedback shows the card's *why* whether the answer was right or wrong.
- **Tau:** its question reads **"Which means 'I can't go'?"** instead. "Kuv tsis tau mus" is real Hmong ("I haven't gone"), so a bare "Which is right?" would be unfair.
- **Code changes:**
  - **`getQuizDataset`** adds `grammarQuizItems(unitId)` to the unit's words, and `questionCount` counts it.
  - **`orientDataset`** leaves fixed-choice items alone, so the English → Hmong direction doesn't flip a sentence question.
  - **`QuizEngine` `buildQuestions`:** fixed-choice items are **always asked**, whatever the question count. Their sentences are **never used as distractors** for word questions, and they're kept out of matching pairs. They have no speaker button.
  - **Every other quiz** (vocab, alphabet, tones) is unchanged, since none of them has fixed-choice items.
- **Effect on the score:** one more question per affected unit. With the pass mark at a percentage, a learner who misses it loses ~5–15 points depending on the unit's size: Nyob's quiz is 6 questions, so one miss there is ~17%. Scores already saved are untouched.

## Adding more cards
Add an entry keyed by unit id in `grammarContext.js`; no code changes are needed. Add `quizPrompt` when both the ✗ and ✓ are real Hmong with different meanings. Units with no entry look exactly as before.

**Natural next ones** need a ruling first:
- `u-classifiers` (tus / lub / daim)
- `u-this-that` (no / ntawd / ko)
- `u-possession` (kuv tus aub)
- `u-hu-ua` (lub npe hu ua, not yog)

## Open questions for the author
- **neesnkaum vs nees nkaum:** both are in the app.
- **Nyob with things:** is "Muaj mov nyob hauv lub tub yees" needed? It isn't ruled yet, so the card says "a person or animal".

## Also
`app/path/[unitId]/index.jsx`: the `lastDoneCount` map (the 2026-11-23 after-ad) was moved below the imports, where it had tripped `import/first` 20 times.

## Checks
- **Lint:** clean on the new and changed files. The `QuizEngine` apostrophe error and its old warnings predate this change.
- **Builds:** web and android both build.
- **Unit and quiz check:** a script confirmed all 8 entries map to real units, and each quiz dataset/count went up by exactly 1.
- **check-path:** the 9 known older problems only.
- **Not tried on the phone.**
