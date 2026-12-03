# Making the app linear: the journey card + reorder (2026-11-26)

Author: *"is there any way to make the app more linear, rather than super scrambled the way it
is?"* and *"ideally my goal is Foundations for the alphabet and pronunciation, then Paths, then
Writing, then Reading, then Comprehension, then Conversations."* Chose **next-step card +
reorder**, with soft order (nothing locked).

## The order, and where each stage lives
| Stage | Where | "Done" when |
|---|---|---|
| 1 Foundations | Speak → Vocab (`/practice/topic/pronouns`) | the three final checks: `vp-cons-final`, `vp-tone-final`, `vp-words-5` |
| 2 Paths | Learn (`/path`) | every live unit complete |
| 3 Writing | Build by grammar (`/words/sentences/mix`) | not tracked |
| 4 Reading | the story library (`/reading`) | not tracked |
| 5 Comprehension | **not built**, shown as "soon" | — |
| 6 Conversations | Speak → Conversations (`/speak?tab=conversations`) | not tracked |

## What changed
- **"Your journey" card, first thing on Home under the welcome**
  (`src/components/home/JourneyCard.jsx`).
  - **The stages** sit in a row with › between them: done = green ✓, current = clay, Comprehension
    greyed "· soon". Below that: the current stage's name, one line on what it is, and **one
    button** for its next step (e.g. "Continue Foundations: Single consonants · Part 2").
  - **Current stage** = the first tracked stage not done (Foundations, then Paths); after both,
    Writing.
  - **Every chip is tappable** (soft order).
  - **If Speak is off,** Foundations and Conversations are left out.
- **Home order:** the Foundations ("Vocab practice") card now comes **before** the path's
  Continue card. The old spot is commented.
- **Tabs:** **Speak now comes before Learn**, since Foundations lives in Speak and Paths in Learn
  (`GlobalTabBar.jsx` SECTIONS). Was Home, Learn, Speak, Words, Reference.
- **Speak opens on its Vocab (Foundations) tab** instead of Conversations (`useState('practice')`).
  `?tab=` still opens any tab.

## Restyled "as if academic", same day
Author: *"make the UI better, as if academic."* Same card and button, read like a syllabus:
- **Title:** "**Course of study**", with "Six stages, taken in order. Every stage remains open."
- **The stages** are a ruled list numbered **I–VI** (serif). Each has its subject in a scholarly
  register (I Foundations, "Phonology: the alphabet, vowels and tones"; II Paths, "Grammar and core
  vocabulary, unit by unit"; III Writing, "Composition: building sentences"; IV Reading, "Reading:
  short texts and stories"; V Comprehension, "Listening comprehension"; VI Conversations, "Spoken
  interaction in context").
- **Status in quiet italics:** *Completed* (green), *In progress* (clay), *Upcoming*, *Forthcoming*
  (Comprehension). The current row is bold. Rows are still tappable.
- **Above the button:** "STAGE II · IN PROGRESS" over the stage name.
- **Was:** coloured pills joined by "›".

## Not done (options for later)
- **Soft "recommended after…" notes** on the later stages' own screens (Reading, Conversations).
- **Tracking Writing and Reading** (e.g. a number of sentence sessions or stories), so the card
  can move past them on its own.
- **A Comprehension stage**, once the module exists.
- **Hard gates:** deliberately not done.

## Checks
- Lint is clean; web and android build.
- Not looked at on the phone. Check the stage row wraps nicely on a small screen.
