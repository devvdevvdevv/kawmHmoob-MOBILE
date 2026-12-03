# Words: free sets first, "How a Sentence Is Built" hidden (2026-11-23)

## "How a Sentence Is Built" is off the Words page
Author: *"comment out How a Sentence Is Built vocab."*
- `'sentence-structure'` is added to `PATH_ONLY_CATEGORIES` in `src/data/vocabulary.js`.
  That's the existing mechanism for this (common nouns use it).
- **Hidden from:** the Words tab, the quiz menu and the sentence builder's set list.
- **Kept:** the set itself, because path unit u-sentence-structure uses it (checked:
  `getCategory('sentence-structure')` still resolves).
- **TO RESTORE:** remove it from that set.

## Free and unlocked sets come first
Author: *"if a vocab group is free and not locked, push it to the top of the page in the words
vocab groups."*
- **Inside a theme** (`src/components/vocabulary/VocabGroup.jsx`): within each tier, sets the
  learner can open (`canOpenCategory`) come first and locked sets after. It's a stable sort,
  so each keeps its old order.
- **The theme cards** (`src/components/vocabulary/VocabCategoryGrid.jsx`): themes with at least
  one openable set come first, fully locked themes after (stable).
  - For a free learner today, only **Reading Support** and **More** are fully locked, so they
    move to the bottom; the rest keep their order.
  - The within-theme sort is the visible change.
- **Pro learners** can open everything, so they see the old order.
- **Was:** data order in both places.

## Checks
- Lint is clean on the changed files; web and android build.
- The order printed for a free learner by script (see above).
- Not looked at on the phone.
