import { View, Text, Pressable } from 'react-native'
import { Link } from 'expo-router'
import Icon from '../ui/Icon.jsx'
import Eyebrow from '../ui/Eyebrow.jsx'
import { practiceTopics, topicLessons, lessonIsReady } from '../../data/vocabPractice.js'
import { livePath } from '../../data/path.js'
import { isUnitComplete } from '../../lib/pathProgress.js'
import { SPEAK_ENABLED } from '../../lib/launch.js'

// YOUR JOURNEY — the app's order, as one card at the top of Home. 2026-11-26.
//
// Author: "is there any way to make the app more linear, rather than super scrambled the way it
// is? Ideally my goal is: Foundations for the alphabet and pronunciation, then Paths, then
// Writing, then Reading, then Comprehension, then Conversations." Chosen approach: a next-step
// card + reorder, with SOFT order (every stage stays open, nothing is locked).
//
// The six stages in a row, the CURRENT one highlighted, and one button for its next step:
//   Foundations    done when the three final checks are finished (consonants, tones, every word);
//                  next = the next unfinished, recorded Foundations lesson
//   Paths          done when every live unit is complete; next = /path
//   Writing        /words/sentences/mix (Build by grammar)        ┐ not tracked yet: once the
//   Reading        /reading                                       │ first two are done, Writing
//   Comprehension  not built: shown as "Soon", not tappable       │ is "current", and the rest
//   Conversations  /speak?tab=conversations                       ┘ are simply next in line
// Every stage chip is tappable (soft order). If Speak is switched off, Foundations and
// Conversations aren't reachable, so they're left out.
// Static classNames only (no function styles: they render invisible on native).

const FOUNDATIONS_FINALS = ['vp-cons-final', 'vp-tone-final', 'vp-words-5']

// Each stage's subject, in the syllabus register (2026-11-26, "as if academic").
const SUBJECT = {
  foundations: 'Phonology: the alphabet, vowels and tones',
  paths: 'Grammar and core vocabulary, unit by unit',
  writing: 'Composition: building sentences',
  reading: 'Reading: short texts and stories',
  comprehension: 'Listening comprehension',
  conversations: 'Spoken interaction in context',
}

export default function JourneyCard({ progress }) {
  const done = progress?.completedLessons || []

  const topic = practiceTopics[0]
  const nextFoundations = topic ? topicLessons(topic).filter(lessonIsReady).find((l) => !done.includes(l.id)) : null
  const foundationsDone = FOUNDATIONS_FINALS.every((id) => done.includes(id))
  const units = livePath()
  const pathsDone = units.length > 0 && units.every((u) => isUnitComplete(u, progress))

  const stages = [
    SPEAK_ENABLED && {
      id: 'foundations', label: 'Foundations', icon: 'music', done: foundationsDone,
      href: nextFoundations ? `/practice/${nextFoundations.id}` : `/practice/topic/${topic?.id || 'pronouns'}`,
      next: nextFoundations ? `Continue Foundations: ${nextFoundations.title}` : 'Review Foundations',
      why: 'The alphabet and pronunciation: consonants, vowels and tones.',
    },
    {
      id: 'paths', label: 'Paths', icon: 'award', done: pathsDone, href: '/path',
      next: 'Continue your path', why: 'Grammar and vocabulary, one unit at a time.',
    },
    {
      id: 'writing', label: 'Writing', icon: 'grid', href: '/words/sentences/mix',
      next: 'Build sentences by grammar', why: 'Put everyday sentences together yourself.',
    },
    {
      id: 'reading', label: 'Reading', icon: 'bookOpen', href: '/reading',
      next: 'Read a story', why: 'Short stories, with the English one tap away.',
    },
    {
      id: 'comprehension', label: 'Comprehension', icon: 'eye', soon: true,
      next: 'Coming soon', why: 'Listening to real Hmong and understanding it.',
    },
    SPEAK_ENABLED && {
      id: 'conversations', label: 'Conversations', icon: 'mic', href: '/speak?tab=conversations',
      next: 'Practise a conversation', why: 'Speaking in real situations.',
    },
  ].filter(Boolean)

  // Current = the first stage not done (tracked ones), else the first untracked, available one.
  const current = stages.find((s) => s.done === false) || stages.find((s) => s.done === undefined && !s.soon) || stages[0]
  const currentIndex = stages.findIndex((s) => s.id === current.id)

  // ⚠️ RESTYLED "AS IF ACADEMIC" — 2026-11-26 (author: "make the UI better, as if academic").
  // Same card, same footprint, read like a course syllabus: "Course of study", the stages as a
  // numbered list (I–VI) with a scholarly one-line subject, and a plain status word (Completed /
  // In progress / Upcoming / Forthcoming) instead of coloured pills. The current stage's row is
  // set in bold; the next step stays one button. Was: a wrapping row of coloured chips joined by
  // "›", then the stage name and blurb.
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI']
  const statusOf = (s, i) => (s.done ? 'Completed' : s.soon ? 'Forthcoming' : i === currentIndex ? 'In progress' : 'Upcoming')

  return (
    <View className="rounded-lg bg-cream-50 shadow-warm p-5 mb-4">
      <Eyebrow tone="accent" className="mb-1">Course of study</Eyebrow>
      <Text className="text-xs font-medium text-stone-500 mb-3">Six stages, taken in order. Every stage remains open.</Text>

      {/* The syllabus: one row per stage, numbered. Each row opens its stage (nothing is locked). */}
      <View className="border-t border-cream-200 mb-4">
        {stages.map((s, i) => {
          const isCurrent = i === currentIndex
          const status = statusOf(s, i)
          const row = (
            <View className="flex-row items-baseline gap-3 py-2 border-b border-cream-200">
              <Text className={isCurrent ? 'font-serif text-sm font-bold text-clay-700 w-6' : 'font-serif text-sm text-stone-400 w-6'}>{ROMAN[i]}.</Text>
              <View className="flex-1">
                <Text className={isCurrent ? 'font-serif text-base font-bold text-stone-900' : s.soon ? 'font-serif text-base text-stone-400' : 'font-serif text-base text-stone-800'}>
                  {s.label}
                </Text>
                <Text className="text-[11px] text-stone-500 leading-snug" numberOfLines={1}>{SUBJECT[s.id]}</Text>
              </View>
              <Text
                className={
                  status === 'Completed'
                    ? 'text-[11px] font-semibold italic text-emerald-700'
                    : status === 'In progress'
                      ? 'text-[11px] font-semibold italic text-clay-700'
                      : 'text-[11px] italic text-stone-400'
                }
              >
                {status}
              </Text>
            </View>
          )
          return s.href ? (
            <Link key={s.id} href={s.href} asChild>
              <Pressable className="active:bg-cream-100" accessibilityRole="link" accessibilityLabel={`Stage ${ROMAN[i]}, ${s.label}, ${status}`}>{row}</Pressable>
            </Link>
          ) : (
            <View key={s.id}>{row}</View>
          )
        })}
      </View>

      {/* The current stage and its one next step. */}
      <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500">Stage {ROMAN[currentIndex]} · in progress</Text>
      <Text className="font-serif text-2xl text-stone-900 mt-0.5">{current.label}</Text>
      <Text className="text-sm font-medium text-stone-700 mt-1 mb-4">{current.why}</Text>
      {current.href ? (
        <Link href={current.href} asChild>
          <Pressable className="flex-row items-center justify-center gap-2 rounded-md bg-clay-600 py-3 active:bg-clay-700" accessibilityRole="button">
            <Text className="text-base font-bold text-cream-50" numberOfLines={1}>{current.next}</Text>
            <Icon name="arrowRight" size={16} tone="onDark" />
          </Pressable>
        </Link>
      ) : null}
    </View>
  )
}
