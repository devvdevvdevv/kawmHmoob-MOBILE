# Finished path units always pay their XP (2026-11-02)

Author: *"make it so that users who complete paths will get points, updates their xp if it
doesn't already."*

## What was wrong

The +10 XP for finishing a unit was awarded by a `useEffect` on the unit screen
(`app/path/[unitId]/index.jsx`), so it only ran while **that screen was open**. Finish the last step
(a quiz, the reading), go back to Home, and the unit showed as complete everywhere while the XP never
arrived. The leaderboard view reads `progress.data->'xp'`, so it never saw it either.

## The fix

- **`src/components/path/PathRewards.jsx`**: renders nothing and is mounted once in
  `app/_layout.jsx` (inside `ProgressProvider`). Whenever progress changes, it awards
  `markLessonComplete(unitLessonId(unit.id))` to every live unit that `isUnitComplete` but hasn't been
  rewarded yet.
- **Backfill for free.** Learners who finished units before this shipped get the XP on their first
  launch afterwards. That's +10 per finished-but-unrewarded unit, plus a streak day if today wasn't counted yet.
- **`ProgressContext` now exposes `hydrated`.** PathRewards waits for it, so it never acts on the
  empty `initialState` while a user's progress is still loading.
- The unit screen's own effect **stays** as the instant path, and a comment there points here.

## Why it can't double-pay

`markLessonComplete` checks `completedLessons.includes(id)` *inside* the state updater, so two
callers for the same unit (this and the unit screen) resolve to one award. Unlocking never reads the
reward; it's derived from the steps in `lib/pathProgress.js`.

## Cost

`isUnitComplete` runs for each live unit on every progress change. `stepAvailability` is cached per
unit, so this is a few array lookups per unit, not the sentence tokenising it would otherwise be.

## Not done

- No celebration or toast when a backfilled reward lands. It just shows up in the XP total.
- The amount is still +10, the same as any lesson. Change it in `markLessonComplete` (or give units
  their own action) if a unit should be worth more.
