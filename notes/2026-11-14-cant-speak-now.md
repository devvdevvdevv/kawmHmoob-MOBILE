# "Can't speak now" in the conversation lessons (2026-11-14)

The author is recording speech; the app side is making conversational basics easier
to get through. Of four proposed lesson fixes the author picked one: **a "Can't speak
now" button.**

## The problem, measured

`LessonScroll.jsx`'s `REQUIRES_ATTEMPT = { say, recall, dialogue }` locked Continue
on every speaking step until a take existed. In the six ready lessons that is **14 to
25 locked steps per lesson** (26–40 steps each). Anyone who could not speak aloud — on
a bus, at work, shy — could not finish a lesson at all. Only admins bypassed it.

## The fix

- Under the locked Continue, below "record your answer to continue": a **"Can't speak
  now"** text button (`text-sm`, clay, padded — a way out, not a hint).
- One tap sets `speakOff` — **for the rest of this lesson only.** State lives in
  LessonScroll, so the next lesson starts with speaking on again (Duolingo's version
  expires too). The footer then reads "speaking is off for this lesson · tap to turn
  it back on".
- Nothing else is hidden. The phrase, its audio, the recall step's **"Reveal the
  answer" (never tied to recording)** and the record button all stay.
- Continue still completes each step and the lesson. `LessonCompleteModal`'s
  "attempted" count still counts real takes, so it stays honest.

`gated` was `!bypassGate && !!REQUIRES_ATTEMPT[type]`; now `!bypassGate && !speakOff
&& …` — the old line is kept as a comment.

**Not built (offered, not picked):** tone hints in lessons (`syllableTones` already
exists and is used only by the single-phrase drills), breaking 26–40-step lessons into
parts, a "continue where you left off" row on Speak.

## Verification

eslint clean; `expo export --platform android` succeeds. ⚠️ Not tried on a device:
the button's position under Continue, and that a lesson can be finished end to end
with speaking off.

Related: [2026-11-13-home-stats-settings-reminder-xp], [TODO].
