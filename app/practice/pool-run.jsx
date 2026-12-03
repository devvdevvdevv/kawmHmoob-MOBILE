import { useState, useEffect } from 'react'
import { View, Text } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import TabScreen from '../../src/components/TabScreen.jsx'
import Breadcrumbs from '../../src/components/common/Breadcrumbs.jsx'
import Button from '../../src/components/ui/Button.jsx'
import PracticeRunner from '../../src/components/practice/PracticeRunner.jsx'
import FeedbackSheet from '../../src/components/practice/FeedbackSheet.jsx'
import LessonCompleteModal from '../../src/components/speak/LessonCompleteModal.jsx'
import { usePracticePool, POOL_KINDS } from '../../src/lib/practicePool.js'
import { buildPoolLesson, POOL_TITLE } from '../../src/lib/poolLesson.js'
import { useAdBeforeStart } from '../../src/lib/ads'

// PRACTISE ONE POOL — /practice/pool-run?kind=consonants|vowels|words. 2026-11-25.
//
// The pool runs as one lesson (src/lib/poolLesson.js): per item, say it ONCE, then listen and
// build (author: "only record once for each … focus on the comprehension"). Items come in a
// new random order each run.
// GRADUATING: when the lesson is finished, every item none of whose questions was missed on the
// FIRST try leaves the pool; anything missed stays. (Moved here from the old single-pool
// screen, app/practice/pool.jsx, which is now the hub.)
export default function PoolRunScreen() {
  useAdBeforeStart()
  const { kind: kindParam } = useLocalSearchParams()
  const kind = POOL_KINDS.includes(String(kindParam)) ? String(kindParam) : 'vowels'
  const router = useRouter()
  const { byKind, remove, ready } = usePracticePool()
  // Built ONCE per run from the pool as it was when it started.
  const [lesson, setLesson] = useState(null)
  const [runKey, setRunKey] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [finished, setFinished] = useState(null)

  useEffect(() => {
    if (!ready || lesson) return
    setLesson(buildPoolLesson(kind, byKind(kind)))
  }, [ready, lesson, kind, byKind])

  const back = () => router.replace('/practice/pool')

  if (!ready || !lesson) {
    return <TabScreen><Text className="text-stone-600">Loading your pool…</Text></TabScreen>
  }

  const crumbs = [{ label: 'Practice pools', to: '/practice/pool' }, { label: POOL_TITLE[kind] }]

  if (lesson.steps.length <= 1) {
    return (
      <TabScreen>
        <Breadcrumbs items={crumbs} />
        <View className="rounded-md bg-cream-50 p-6">
          <Text className="font-serif text-2xl text-stone-900 mb-2">This pool is empty</Text>
          <Text className="text-stone-700 mb-5">Add items with Edit, or from the end of a lesson.</Text>
          <Button onPress={back}>Back to your pools</Button>
        </View>
      </TabScreen>
    )
  }

  const finish = (tally) => {
    const pooled = [...new Set(lesson.steps.filter((s) => s.type !== 'concept').map((s) => s.item))]
    const cleared = pooled.filter((item) => !tally.missed.includes(item))
    remove(cleared)
    setFinished({ ...tally, cleared: cleared.length, left: pooled.length - cleared.length })
  }

  return (
    <>
      <TabScreen>
        <Breadcrumbs items={crumbs} />
        <Text className="font-serif text-3xl text-stone-900 mb-4">{POOL_TITLE[kind]}</Text>
        <PracticeRunner key={runKey} lesson={lesson} onFinish={finish} onFeedback={setFeedback} />
      </TabScreen>

      <FeedbackSheet feedback={finished ? null : feedback} />

      <LessonCompleteModal
        visible={Boolean(finished)}
        lessonTitle={POOL_TITLE[kind]}
        stats={finished ? { total: 1, label: `${finished.cleared} cleared from your pool · ${finished.left} still to practise` } : null}
        nextLesson={null}
        onRedo={() => {
          setFinished(null)
          setLesson(buildPoolLesson(kind, byKind(kind)))
          setRunKey((k) => k + 1)
        }}
        onExit={back}
      />
    </>
  )
}
