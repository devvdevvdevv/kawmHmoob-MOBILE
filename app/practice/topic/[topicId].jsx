import { View, Text, Pressable } from 'react-native'
import { Link, useLocalSearchParams } from 'expo-router'
import TabScreen from '../../../src/components/TabScreen.jsx'
import Breadcrumbs from '../../../src/components/common/Breadcrumbs.jsx'
import Icon from '../../../src/components/ui/Icon.jsx'
import { useProgress } from '../../../src/hooks/useProgress.js'
import { usePracticeProgress } from '../../../src/lib/practiceProgress.js'
import { useAuth } from '../../../src/context/AuthContext.jsx'
import { useSubscription } from '../../../src/context/SubscriptionContext.jsx'
import { isAdmin } from '../../../src/lib/admin.js'
import { getPracticeTopic, lessonIsReady } from '../../../src/data/vocabPractice.js'
import { usePracticePool } from '../../../src/lib/practicePool.js' // 2026-11-25

// ONE PRACTICE TOPIC: its sections and their lessons. Route:
// /practice/topic/[topicId]. Added 2026-11-19.
//
//   Pronouns
//     First person    → Kuv
//     Second person   → Koj
//     Third person    → Nws
//
// Each lesson card shows ✓ when finished and "N to review" when the learner
// has missed words in it (from practiceProgress.js). That count is the
// tracking surfacing: the learner can see what to fix.
export default function PracticeTopicScreen() {
  const { topicId } = useLocalSearchParams()
  const { completedLessons = [] } = useProgress()
  const { weakItems } = usePracticeProgress()
  const { user } = useAuth()
  const { isPro } = useSubscription()
  const admin = isAdmin(user)
  const { count: poolCount } = usePracticePool() // the practice pool card (2026-11-25)

  const topic = getPracticeTopic(topicId)
  if (!topic) {
    return (
      <TabScreen>
        <Breadcrumbs items={[{ label: 'Speak', to: '/speak' }, { label: 'Not found' }]} />
        <Text className="font-serif text-2xl text-stone-900">Topic not found</Text>
      </TabScreen>
    )
  }
  const locked = !topic.free && !isPro

  return (
    <TabScreen>
      <Breadcrumbs items={[{ label: 'Speak', to: '/speak' }, { label: topic.title }]} />
      <Text className="font-serif text-4xl text-stone-900 mb-2">{topic.title}</Text>
      <Text className="text-base font-medium text-stone-700 mb-8">{topic.blurb}</Text>

      {/* MY PRACTICE POOL — 2026-11-25: shown once the learner has added something they
          struggled with (the finish screen's "Add to my pool"). Opens /practice/pool. */}
      {/* THE ALPHABET, one card at the top — 2026-11-25 (author: "make the nav button a single
          button at the top of Foundations and make the UI better"). Two halves of one card:
          the full alphabet to LOOK UP (Reference) and the pronunciation lab to SAY anything
          freely (Speak → Alphabet). Only on the Foundations topic. */}
      {topic.id === 'pronouns' && <AlphabetCard />}

      {/* ALWAYS SHOWN since the pools became editable (2026-11-25, later): a learner can
          build a pool themselves. Was: only when poolCount > 0, titled "My practice pool". */}
      <Link href="/practice/pool" asChild>
        <Pressable className="rounded-md bg-cream-50 shadow-warm flex-row items-center gap-4 p-5 mb-8 active:bg-cream-100">
          <View className="h-12 w-12 rounded-full bg-clay-600 items-center justify-center">
            <Text className="font-serif text-lg text-cream-50">{poolCount}</Text>
          </View>
          <View className="flex-1">
            <Text className="font-serif text-lg text-stone-900">My practice pools</Text>
            <Text className="text-sm text-stone-600 mt-0.5">
              {poolCount > 0
                ? `${poolCount} item${poolCount === 1 ? '' : 's'} to practise: consonants, vowels and tones, and words.`
                : 'Choose the consonants, vowels or tones you want to focus on.'}
            </Text>
          </View>
          <Icon name="arrowRight" size={18} tone="muted" />
        </Pressable>
      </Link>

      {topic.sections.map((section) => {
        const lessons = section.lessons.filter((l) => admin || lessonIsReady(l))
        if (lessons.length === 0) return null
        return (
          <View key={section.id} className="mb-8">
            <Text className="font-serif text-2xl text-stone-900 mb-1">{section.title}</Text>
            <Text className="text-sm font-medium text-stone-600 mb-3">{section.blurb}</Text>
            {/* → REFERENCE, as a footnote — 2026-11-25 (author: "connect the reference to the
                Foundations and vice versa, in a way where they do not interject, only as
                reference: 'See entire alphabet'"). Alphabet sections only (consonants, vowels,
                tones); a quiet text link, never a card. */}
            {/* ⚠️ COMMENTED OUT the same day (author: "for the alphabet, please make the nav button
                a single button at the top of Foundations and make the UI better"): one
                AlphabetCard at the top replaces this link repeated under every alphabet section.
                TO RESTORE: uncomment.
            {referenceTabFor(section.id) && (
              <Link href={`/reference?tab=${referenceTabFor(section.id)}`} asChild>
                <Pressable className="self-start -mt-1 mb-3 py-0.5" hitSlop={6} accessibilityRole="link">
                  <Text className="text-xs font-semibold text-clay-700 underline">See the entire alphabet →</Text>
                </Pressable>
              </Link>
            )} */}
            <View className="gap-3">
              {lessons.map((lesson) => {
                const items = [...new Set(lesson.steps.map((s) => s.item).filter(Boolean))]
                return (
                  <LessonCard
                    key={lesson.id}
                    lesson={lesson}
                    done={completedLessons.includes(lesson.id)}
                    toReview={weakItems(items).length}
                    unready={!lessonIsReady(lesson)}
                    locked={locked}
                  />
                )
              })}
            </View>
          </View>
        )
      })}
    </TabScreen>
  )
}

/**
 * The alphabet card at the top of Foundations (2026-11-25). One card, two halves:
 *   Full alphabet       → Reference (look every letter up, both voices)
 *   Pronunciation lab   → Speak → Alphabet (say any letter or tone freely, record, compare)
 * Static classNames only (no function styles: they render invisible on native).
 */
function AlphabetCard() {
  return (
    <View className="rounded-md bg-cream-50 shadow-warm p-4 mb-4">
      <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-3">The alphabet</Text>
      <View className="flex-row gap-3">
        <Link href="/reference?tab=consonants" asChild>
          <Pressable className="flex-1 rounded-md border-2 border-stone-300 bg-cream-100 p-3 active:bg-cream-200" accessibilityRole="link">
            <Icon name="book" size={20} tone="accent" />
            <Text className="font-serif text-base text-stone-900 mt-2">Full alphabet</Text>
            <Text className="text-xs text-stone-600 mt-0.5">Every letter and tone, to look up</Text>
          </Pressable>
        </Link>
        <Link href="/speak?tab=tones" asChild>
          <Pressable className="flex-1 rounded-md border-2 border-stone-300 bg-cream-100 p-3 active:bg-cream-200" accessibilityRole="link">
            <Icon name="mic" size={20} tone="accent" />
            <Text className="font-serif text-base text-stone-900 mt-2">Pronunciation lab</Text>
            <Text className="text-xs text-stone-600 mt-0.5">Say any letter freely, record, compare</Text>
          </Pressable>
        </Link>
      </View>
    </View>
  )
}

/** Which Reference tab an alphabet section points at (2026-11-25), or null for other sections. */
// Unused since the per-section links became the AlphabetCard (same day); kept for a restore.
// eslint-disable-next-line no-unused-vars
function referenceTabFor(sectionId) {
  const id = String(sectionId)
  if (id.startsWith('cons-')) return 'consonants'
  if (id.startsWith('vowels-')) return 'vowels'
  if (id === 'tones' || id === 'tones-vowels') return 'tones'
  return null
}

function LessonCard({ lesson, done, toReview, unready, locked }) {
  return (
    <Link href={`/practice/${lesson.id}`} asChild>
      <Pressable className="rounded-md bg-cream-50 shadow-warm flex-row items-center gap-4 p-5 active:bg-cream-100">
        <View className="h-12 w-12 rounded-full bg-clay-600/12 items-center justify-center">
          {/* lesson.badge (2026-11-22): a short mark for the circle ("1", "2"…), so a long
              title like "Single consonants · Part 1" doesn't overflow it. Falls back to the title.
              Was: <Text …>{lesson.title}</Text> */}
          {locked ? <Icon name="lock" size={20} tone="muted" /> : <Text className="font-serif text-lg text-clay-700">{lesson.badge || lesson.title}</Text>}
        </View>
        <View className="flex-1">
          <Text className="font-serif text-lg text-stone-900">{lesson.title}</Text>
          <Text className="text-sm text-stone-600 mt-0.5" numberOfLines={2}>{lesson.blurb}</Text>
          {toReview > 0 && (
            <Text className="text-xs font-semibold text-clay-700 mt-1">
              {toReview} {toReview === 1 ? 'word' : 'words'} to review
            </Text>
          )}
          {unready && (
            <Text className="text-[11px] font-semibold text-clay-700 mt-1">⚠️ Not recorded: hidden from learners</Text>
          )}
        </View>
        {done ? (
          <View className="h-6 w-6 rounded-full bg-emerald-100 items-center justify-center">
            <Text className="text-emerald-800 text-xs">✓</Text>
          </View>
        ) : (
          <Icon name="arrowRight" size={18} tone="muted" />
        )}
      </Pressable>
    </Link>
  )
}
