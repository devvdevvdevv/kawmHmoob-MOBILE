# Big vocabulary sets split by meaning, for flashcards (2026-11-26)

Author: *"I need to separate the vocab categories a bit for the flashcards."* Asked which and how:
*"anything big, but not main: the free ones, or family; anything pertaining to main vocab (verbs,
nouns, conjunctions, etc.) do not, but misc things you can"*, and **by meaning**.

Follows the High-Frequency Verbs split from the day before (`2026-11-25-verbs-split.md`). Same
mechanism.

## What was split
The six **non-core, non-free sets of 25+ words**:

| Was | Now |
|---|---|
| Cooking (29) | 🍳 **Cooking: Methods** 16 · 🧂 **Cooking: Seasonings & Ingredients** 13 |
| Geography (27) | 🗺️ **Geography: Continents** 9 · 🌊 **Geography: Water** 10 · ⛰️ **Geography: Land & Terrain** 8 |
| Tools & Household (37) | 🧹 **Tools: Kitchen & Dining** 10 · 🛏️ **Tools: Home & Bedding** 15 · ⛏️ **Tools: Farm, Fire & Work** 12 |
| Senses, Actions & Health (27) | 🫀 **Senses & Body Actions** 16 · 🩹 **Injuries & Skin** 11 |
| War & Conflict (39) | 🕊️ **War: The Basics** 12 · ⚔️ **War: Fighting & Combat** 17 · 🎖️ **War: Soldiers & Ranks** 10 |
| Weapons (40) | 🏹 **Weapons: Blades & Bows** 16 · 🔨 **Weapons: Clubs & Striking** 9 · 💥 **Weapons: Guns & Explosives** 15 |

**Not split, as asked:**
- the free sets
- family (Relatives 31)
- the core grammar sets: verbs (already split), Common Descriptions, Conjunctions, Numbers,
  Classifiers, Tau, Yog…
- Reading Support (the reader's dictionary)

## How
- **`SET_SPLITS`** in `src/data/vocabulary.js`. Each part is its own named set (part-level `id`,
  `title`, `emoji`). The **first part keeps the original id**, so existing progress, theme slot
  and links stay attached. **Word ids are unchanged.**
- **`applySplits` fix:** a first part now keeps its set's own tier (War, Weapons and Geography
  were secondary and stay so). Was: first part always primary.
- **The new sets are added** to their Words-page themes (Food & Kitchen, Nature & Animals, Home &
  Places, The Body, Countries & Culture), right after their first part. The Tools parts are also
  added to `partsOfSpeech.js`'s noun sources.
- **No path unit uses these six sets,** so no path changes were needed.
- **Access is unchanged:** all of them were Pro and stay Pro.

## Checks
- **By script:** every word of every split landed in a named part (29/29, 27/27, 37/37, 27/27,
  39/39, 40/40). Titles, tiers and themes are as above.
- **check-vocabulary** passes; **check-path** shows only the 9 known older problems;
  **check-foundations:** 49 lessons, 0 problems.
- **Lint** is clean; web and android build.

**To regroup:** move ids between a split's `parts` lists. Any word left unlisted falls into the
last part, so nothing can disappear.
