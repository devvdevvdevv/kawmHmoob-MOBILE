# "Spell it out" now uses the Foundations word builder (2026-11-26)

Author: *"You see the word builder within the vocab? Replace it with the word builder we built in
the Foundations."*

- **Where:** Words → **Spell it out** (`/words/typing`), still **admin-only** on the Words page
  (the tile's existing `isAdmin` gate is unchanged).
- **Now:** the default export is `SpellItOut`. It runs the Foundations `wordbuild` step through
  `PracticeRunner`, giving each word:
  - the play button, "Sound it out, then rebuild it"
  - consonant / vowel / tone rows with look-alike traps (b ↔ j, v ↔ d)
  - per-piece sounds, and "a tone needs a vowel"
  - Check always on
  - the Correct / Not quite sheet, misses repeating until right, and the Foundations finish
    screen
- **The words:** each run draws a **random 10** from `wordBuildPool()` (new in
  wordBuildPractice.js): every recorded, one-syllable dictionary word that splits cleanly into
  consonant + vowel + tone. That's **115** today.
- **`?unit=<id>`** (the path's disabled "tone" step link) narrows to that unit's words when it has
  at least 3.
- **The old typing drill** (`TypingDrill`) is kept in the same file, no longer exported. **To
  restore:** make it the default export again.
- **What changes for content:**
  - Multi-syllable words and words without a recording, which the old drill covered by reading
    the English, aren't in the new one.
  - The old drill's daily quota / Pro gate isn't applied either. It's admin-only today; add one
    before showing it to learners.
- **Checks:** lint is clean; web and android build. Not tried on the phone.
