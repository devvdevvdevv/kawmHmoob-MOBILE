# "Can't speak now" is a real button (2026-11-24)

Author: *"need to make the can't speak right now button better, have better UI."*

There are two of them; both were plain text links, easy to miss.

| Where | Was | Now |
|---|---|---|
| Vocab practice / Foundations say-it step (`src/components/practice/PracticeSteps.jsx`, SpeakStep) | small grey **underlined** text | a full-width bordered button (mic icon + "Can't speak now") under a hairline, with "Skips this one. It won't count against you." below |
| Speak conversation lessons (`src/components/speak/LessonScroll.jsx`) | bare clay text, no border | the same bordered button style, with "Turns speaking off for this lesson." below |

- **Look:** secondary on purpose (cream-100 background, stone-300 border, stone-800 text), so it
  never competes with the main Record button, and compact (no banner).
- **Behaviour is unchanged.** Practice skips the step ungraded (`answer(null)`); Speak lessons
  turn speaking off for the lesson (`setSpeakOff(true)`).
- **Old code:** kept as comments.
- **Checks:** lint is clean; web and android build. Not looked at on the phone.
