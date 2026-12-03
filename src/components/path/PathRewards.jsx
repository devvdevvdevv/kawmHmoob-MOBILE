import { useEffect } from 'react'
import { useProgress } from '../../hooks/useProgress.js'
import { livePath } from '../../data/path.js'
import { isUnitComplete, unitLessonId } from '../../lib/pathProgress.js'

// PATH REWARDS — root-mounted, renders nothing. Added 2026-11-02.
//
// Every finished path unit pays its reward (+10 XP and a streak day, via
// markLessonComplete) wherever the learner happens to be.
//
// ⚠️ WHY THIS EXISTS: until now the reward fired ONLY from the unit screen
// (app/path/[unitId]/index.jsx), in an effect that runs when that screen is open.
// Finish the last step, go back to Home instead of the unit, and no XP arrived —
// the leaderboard (which reads progress.data->'xp') never saw it. Units finished
// before this file existed are paid on the first launch after it ships.
//
// ⚠️ IT CANNOT DOUBLE-PAY. markLessonComplete ignores an id already in
// completedLessons, inside the state updater, so this and the unit screen's own
// effect can both fire for the same unit and only the first counts. Unlocking
// never reads the reward (lib/pathProgress.js derives it from the steps), so a
// missed or late reward can never lock or unlock anything.
//
// ⚠️ IT WAITS FOR `hydrated`. Before the saved progress loads, state is
// initialState; acting on it would race the load.
export default function PathRewards() {
  const progress = useProgress()
  const { hydrated, completedLessons, markLessonComplete } = progress

  useEffect(() => {
    if (!hydrated) return
    for (const unit of livePath()) {
      const id = unitLessonId(unit.id)
      if (!completedLessons.includes(id) && isUnitComplete(unit, progress)) {
        markLessonComplete(id)
      }
    }
  }, [hydrated, progress, completedLessons, markLessonComplete])

  return null
}
