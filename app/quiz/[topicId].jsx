import { Redirect, useLocalSearchParams } from 'expo-router'
import TabScreen from '../../src/components/TabScreen.jsx'
import QuizEngine from '../../src/components/quiz/QuizEngine.jsx'
import { useProgress } from '../../src/hooks/useProgress.js'
import { useSubscription } from '../../src/context/SubscriptionContext.jsx'
import { useAuth } from '../../src/context/AuthContext.jsx'
import { isAdmin } from '../../src/lib/admin.js'
import { unitFromPathId, canEnterUnit, stepLockedBy } from '../../src/lib/pathProgress.js'
import { useAdBeforeStart } from '../../src/lib/ads' // the before-ad (2026-11-23)

// ⚠️ A PATH UNIT'S QUIZ IS GUARDED HERE — 2026-11-22 (author: "you cannot complete
// the quiz until you review all the flashcards"). The unit screen already shows the
// step locked; this is the enforcement, because a deep link or back-stack entry walks
// past a locked row (guard the destination, not the doorway). Only `path-<unitId>`
// quizzes are affected; every other quiz opens exactly as before. Admins pass.
export default function QuizEngineScreen() {
  const { topicId } = useLocalSearchParams()
  // One ad when this opens, free users only, never within 60s of another ad (src/lib/ads.js).
  useAdBeforeStart()
  const progress = useProgress()
  const { isPro } = useSubscription()
  const { user } = useAuth()

  const unit = unitFromPathId(topicId)
  if (unit && !isAdmin(user)) {
    const blocked = !canEnterUnit(unit, progress, isPro) || stepLockedBy(unit, progress, 'quiz')
    if (blocked) return <Redirect href={`/path/${unit.id}`} />
  }

  return (
    <TabScreen>
      <QuizEngine />
    </TabScreen>
  )
}
