import { useCallback, useState } from 'react'
import { View, Text, Pressable } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import TabScreen from '../../src/components/TabScreen.jsx'
import Breadcrumbs from '../../src/components/common/Breadcrumbs.jsx'
import Button from '../../src/components/ui/Button.jsx'
import Icon from '../../src/components/ui/Icon.jsx'
import PaywallGate from '../../src/components/common/PaywallGate.jsx'
import ConfirmModal from '../../src/components/common/ConfirmModal.jsx'
import LessonCompleteModal from '../../src/components/speak/LessonCompleteModal.jsx'
import PracticeRunner, { struggleGroups } from '../../src/components/practice/PracticeRunner.jsx' // + struggleGroups (2026-11-25)
import { usePracticePool } from '../../src/lib/practicePool.js' // the practice pool (2026-11-25)
import FeedbackSheet from '../../src/components/practice/FeedbackSheet.jsx'
import { useExitGuard } from '../../src/hooks/useExitGuard.js'
import { useAuth } from '../../src/context/AuthContext.jsx'
import { isAdmin } from '../../src/lib/admin.js'
import { getPracticeLesson, lessonIsReady } from '../../src/data/vocabPractice.js'
import { useAdBeforeStart } from '../../src/lib/ads' // the before-ad (2026-11-23)

// ONE VOCAB PRACTICE LESSON. Route: /practice/[lessonId]. Added 2026-11-19.
//
// The screen owns the WRAPPING (gates, leave-confirm, finish modal, ads). The
// lesson itself is PracticeRunner. Same split as app/speak/lesson/[lessonId].jsx.
//
// ADS: the finish modal is the Speak lessons' LessonCompleteModal, which calls
// useAds().noteCompletion() when the learner leaves it. That is the whole ad
// wiring: one interstitial at most every 3rd completion app-wide, never for
// Pro, never mid-lesson (see src/lib/ads.js and notes/2026-11-18-ads-guide.md).
//
// NO DAILY QUOTA here (unlike Speak lessons). The only topic is free, and the
// quota ladder is a monetisation decision for the author. Add it the way the
// Speak lesson screen does (useDailyQuota('speak', …)) if wanted.
export default function PracticeLessonScreen() {
  const { lessonId } = useLocalSearchParams()
  // One ad when this opens, free users only, never within 60s of another ad (src/lib/ads.js).
  useAdBeforeStart()
  const router = useRouter()
  const { user } = useAuth()
  const admin = isAdmin(user)

  const [finished, setFinished] = useState(null)
  const [runKey, setRunKey] = useState(0) // bump = remount the runner = fresh run
  const [stepIndex, setStepIndex] = useState(0)
  // What the bottom sheet shows: { step, result, last, onContinue }, or null =
  // hidden. Written by the runner (onFeedback). Guide:
  // learning/feature-logic/feedback-sheet-guide.md
  const [feedback, setFeedback] = useState(null)

  const found = getPracticeLesson(lessonId)
  const topicHref = found ? `/practice/topic/${found.topic.id}` : '/speak'
  const leave = useCallback(() => router.replace(topicHref), [router, topicHref])
  const { asking, ask, confirm, cancel } = useExitGuard(stepIndex > 0 && !finished, leave)
  // The practice pool (2026-11-25): the finish screen offers to add what the learner struggled
  // with. struggleGroups = groups missed MORE THAN TWICE this run (PracticeRunner).
  const { add: addToPool } = usePracticePool()
  const struggles = finished ? struggleGroups(finished.fails) : []

  // All hooks are above this line, so returning early is safe from here on.
  if (!found) {
    return (
      <TabScreen>
        <Breadcrumbs items={[{ label: 'Speak', to: '/speak' }, { label: 'Not found' }]} />
        <Text className="font-serif text-2xl text-stone-900 mb-4">Lesson not found</Text>
        <Button onPress={() => router.replace('/speak')}>Back to Speak</Button>
      </TabScreen>
    )
  }

  const { lesson, topic, next } = found
  const nextOpen = next && (admin || lessonIsReady(next)) ? next : null

  // The route is the real gate: hiding a card doesn't stop a deep link.
  if (!lessonIsReady(lesson) && !admin) {
    return (
      <TabScreen>
        <Breadcrumbs items={[{ label: topic.title, to: topicHref }, { label: lesson.title }]} />
        <View className="rounded-md bg-cream-50 p-6">
          <Text className="font-serif text-2xl text-stone-900 mb-2">Not ready yet</Text>
          <Text className="text-stone-700 mb-5">This lesson is waiting on a native-speaker recording.</Text>
          <Button onPress={leave}>Back</Button>
        </View>
      </TabScreen>
    )
  }

  const body = (
    <>
      <TabScreen>
        {/* No `to` on the parent crumb: its back pill would leave without asking.
            Our own pill below goes through the leave-confirm. */}
        <Breadcrumbs items={[{ label: topic.title }, { label: lesson.title }]} />
        <Pressable
          onPress={ask}
          className="self-start flex-row items-center gap-1.5 rounded-full bg-cream-100 pl-2.5 pr-4 py-2 mb-4"
          accessibilityRole="button"
          accessibilityLabel={`Back to ${topic.title}`}
        >
          <Icon name="arrowLeft" size={16} tone="accent" />
          <Text className="text-sm font-semibold text-clay-700">{topic.title}</Text>
        </Pressable>

        {!lessonIsReady(lesson) && (
          <Text className="text-xs font-semibold text-clay-700 mb-2">⚠️ Admin preview: missing recordings, hidden from learners</Text>
        )}

        <PracticeRunner
          key={runKey}
          lesson={lesson}
          admin={admin}
          onStepIndex={setStepIndex}
          onFinish={(tally) => setFinished(tally)}
          onFeedback={setFeedback}
        />
      </TabScreen>

      {/* Correct / Not quite + Continue, rising from the bottom (2026-11-22).
          OUT HERE, not in the runner: inside TabScreen's ScrollView it would
          scroll away with the content. Hidden once the finish modal is up. */}
      <FeedbackSheet feedback={finished ? null : feedback} />

      <ConfirmModal
        visible={asking}
        title="Leave this lesson?"
        message="Steps you've finished are saved. You'll start this lesson from the beginning next time."
        confirmLabel="Leave"
        cancelLabel="Keep going"
        destructive
        onConfirm={confirm}
        onCancel={cancel}
      />

      {/* Reused from Speak, and it carries the ad (see the top of this file). */}
      <LessonCompleteModal
        visible={Boolean(finished)}
        lessonTitle={lesson.title}
        stats={
          finished?.judged
            ? { total: finished.judged, label: `${finished.correct} of ${finished.judged} right the first time` }
            : null
        }
        nextLesson={nextOpen}
        onRedo={() => {
          setFinished(null)
          setStepIndex(0)
          setRunKey((k) => k + 1)
        }}
        // Don't clear `finished` before navigating: that re-arms the leave guard.
        onNextLesson={() => nextOpen && router.replace(`/practice/${nextOpen.id}`)}
        onExit={leave}
        // The struggle log (2026-11-25): groups missed more than twice this run, and the
        // offer to add them to the practice pool (src/lib/practicePool.js).
        struggles={struggles}
        onAddToPool={() => addToPool(struggles.flatMap((g) => g.items), lesson.title)}
      />
    </>
  )

  return topic.free ? body : <PaywallGate tier="pro" contentLabel={lesson.title}>{body}</PaywallGate>
}
