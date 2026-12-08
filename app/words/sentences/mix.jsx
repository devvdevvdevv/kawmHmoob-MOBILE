import { useMemo, useState } from 'react'
import { View, Text, Pressable } from 'react-native'
import { useRouter, Link } from 'expo-router'
import TabScreen from '../../../src/components/TabScreen.jsx'
import Breadcrumbs from '../../../src/components/common/Breadcrumbs.jsx'
import Icon from '../../../src/components/ui/Icon.jsx'
import {
  GRAMMAR_CONCEPTS,
  exercisesForConcepts,
  mixGroupId,
  MIX_ALL,
  SESSION_LENGTH,
  TRICK_DRILLS, // 2026-11-26
} from '../../../src/lib/sentenceBuilder.js'

// BUILD BY GRAMMAR — the concept picker. Route: /words/sentences/mix. 2026-11-26.
//
// Author: "a sentence is provided in English, something that uses different Hmong grammar concepts
// but is an everyday phrase, that the user has to build … like the comprehension modules, the user
// picks which they want to learn, e.g. classifiers with adjectives with pointers: 'this dog is very
// big' → tus aub no loj heev … they can pick whatever they want … and a module where everything is
// randomized."
//
//   • Tap concepts to choose (any number). The live count is how many reviewed sentences use ALL
//     of them (exercisesForConcepts, an intersection), so the learner sees at once when a combo
//     has too few.
//   • Start opens the normal sentence builder on `mix-<ids>` (English shown, Hmong built from
//     chips; same session, free taste, daily allowance and Pro rules as every builder group).
//   • "Everything, mixed" = every reviewed sentence that combines 2+ concepts, shuffled.
// No new Hmong: the concepts are read from the reviewed sentences' own words.
//
// MIN_TO_START = one full session (SESSION_LENGTH, 5). Fewer, and the builder would repeat
// sentences inside a session, and a free learner would hit the Pro card (groupOpenFor needs 5).
const MIN_TO_START = SESSION_LENGTH

// The chips' three headings (2026-11-26). A concept not listed here still shows, under "More".
const CONCEPT_SECTIONS_BASE = [
  { title: 'Word building', ids: ['gp-classifiers', 'gp-pointers', 'gp-describing', 'gp-pronouns', 'gp-numbers', 'gp-family'] },
  { title: 'Verbs & time', ids: ['gp-to-be', 'gp-direction', 'gp-aspect', 'gp-tau', 'gp-yog', 'gp-wanting', 'gp-time', 'gp-location'] },
  { title: 'Questions & joining', ids: ['gp-yesno', 'gp-questions', 'gp-negation', 'gp-commands', 'gp-connectors', 'gp-particles'] },
]
const listedIds = new Set(CONCEPT_SECTIONS_BASE.flatMap((s) => s.ids))
const CONCEPT_SECTIONS = [
  ...CONCEPT_SECTIONS_BASE,
  { title: 'More', ids: GRAMMAR_CONCEPTS.map((c) => c.id).filter((id) => !listedIds.has(id)) },
]

export default function BuildByGrammar() {
  const router = useRouter()
  const [picked, setPicked] = useState([])

  // How many sentences each concept has on its own (shown on its chip).
  const solo = useMemo(
    () => Object.fromEntries(GRAMMAR_CONCEPTS.map((c) => [c.id, exercisesForConcepts([c.id]).length])),
    []
  )
  const concepts = GRAMMAR_CONCEPTS.filter((c) => solo[c.id] > 0)
  const matching = useMemo(() => (picked.length ? exercisesForConcepts(picked) : []), [picked])
  const mixedCount = useMemo(() => exercisesForConcepts(['all']).length, [])
  const drillCounts = useMemo(
    () => Object.fromEntries(TRICK_DRILLS.map((d) => [d.id, exercisesForConcepts([d.id]).length])),
    []
  )
  const canStart = picked.length > 0 && matching.length >= MIN_TO_START

  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  return (
    <TabScreen>
      <Breadcrumbs
        items={[
          { label: 'Words', to: '/words' },
          { label: 'Sentence builder', to: '/words/sentences' },
          { label: 'Build by grammar' },
        ]}
      />
      <Text className="font-serif text-3xl text-stone-900 mb-1">Build by grammar</Text>
      <Text className="text-sm font-medium text-stone-700 mb-5">
        Choose one or more. You&apos;ll get everyday sentences in English that use all of them, and build the Hmong.
      </Text>

      {/* Everything, mixed: the randomized module. */}
      <Link href={`/words/sentences/${MIX_ALL}`} asChild>
        <Pressable className="rounded-md bg-cream-50 shadow-warm p-4 mb-6 flex-row items-center gap-3 active:bg-cream-100" accessibilityRole="button">
          <View className="h-10 w-10 rounded-md bg-clay-600/12 items-center justify-center">
            <Icon name="zap" size={20} tone="accent" />
          </View>
          <View className="flex-1">
            <Text className="font-serif text-lg text-stone-900">Everything, mixed</Text>
            <Text className="text-xs font-medium text-stone-600 mt-0.5">
              Random sentences that combine two or more kinds of grammar · {mixedCount} to draw from
            </Text>
          </View>
          <Icon name="arrowRight" size={18} tone="accent" />
        </Pressable>
      </Link>

      {/* DRILLS WITH TRICK CHOICES — 2026-11-26 (author: "dedicated to certain grammar groups,
          e.g. to be, with muaj, yog, hu ua, nyob, with a bunch of trick questions"). Each drill's
          sentences carry the set's OTHER words as extra chips (DECOY_WORDS in sentenceBuilder.js). */}
      <Text className="font-serif text-lg text-stone-900 mb-2">Drills with trick choices</Text>
      <View className="gap-2 mb-6">
        {TRICK_DRILLS.map((d) => {
          const n = drillCounts[d.id] || 0
          if (n < MIN_TO_START) return null
          return (
            <Link key={d.id} href={`/words/sentences/${d.id}`} asChild>
              <Pressable className="rounded-md bg-cream-50 shadow-warm p-4 flex-row items-center gap-3 active:bg-cream-100" accessibilityRole="button">
                <View className="flex-1">
                  <Text className="font-serif text-lg text-stone-900">{d.title}</Text>
                  <Text className="text-sm font-semibold text-clay-700 mt-0.5">{d.words}</Text>
                  <Text className="text-xs text-stone-600 mt-0.5">{d.blurb} · {n} sentences</Text>
                </View>
                <Icon name="arrowRight" size={18} tone="accent" />
              </Pressable>
            </Link>
          )
        })}
      </View>

      {/* UI polish, 2026-11-26 (author: "make the UI a tad bit better"): the chips are grouped
          under three short headings, a Clear link appears once something is picked, and the
          status box turns green when there are enough sentences. Was: one flat run of chips and
          a plain status box. */}
      <View className="flex-row items-center justify-between mb-3">
        <Text className="font-serif text-lg text-stone-900">Or choose your own</Text>
        {picked.length > 0 && (
          <Pressable onPress={() => setPicked([])} hitSlop={8} accessibilityRole="button">
            <Text className="text-xs font-semibold text-clay-700 underline">Clear ({picked.length})</Text>
          </Pressable>
        )}
      </View>

      {CONCEPT_SECTIONS.map((section) => {
        const inSection = concepts.filter((c) => section.ids.includes(c.id))
        if (inSection.length === 0) return null
        return (
          <View key={section.title} className="mb-4">
            <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">{section.title}</Text>
            <View className="flex-row flex-wrap gap-2">
              {inSection.map((c) => {
                const on = picked.includes(c.id)
                return (
                  <Pressable
                    key={c.id}
                    onPress={() => toggle(c.id)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityLabel={`${c.title}${on ? ', chosen' : ''}`}
                    className={on
                      ? 'flex-row items-center gap-1.5 rounded-full border-2 border-clay-600 bg-clay-600 pl-3.5 pr-2 py-1.5'
                      : 'flex-row items-center gap-1.5 rounded-full border-2 border-stone-300 bg-cream-50 pl-3.5 pr-2 py-1.5 active:bg-cream-100'}
                  >
                    <Text className={on ? 'text-sm font-bold text-cream-50' : 'text-sm font-semibold text-stone-800'}>
                      {on ? '✓ ' : ''}{c.title}
                    </Text>
                    {/* The count sits in its own little pill, so it reads as a number, not part of the name. */}
                    <View className={on ? 'rounded-full bg-cream-50/25 px-1.5 py-0.5' : 'rounded-full bg-cream-200 px-1.5 py-0.5'}>
                      <Text className={on ? 'text-[11px] font-bold text-cream-50' : 'text-[11px] font-semibold text-stone-600'}>{solo[c.id]}</Text>
                    </View>
                  </Pressable>
                )
              })}
            </View>
          </View>
        )
      })}

      {/* What the choice gives: the live count, and a preview of one sentence. Green = ready. */}
      <View
        className={
          picked.length > 0 && matching.length >= MIN_TO_START
            ? 'rounded-md border-2 border-emerald-200 bg-emerald-50 p-4 mb-4 mt-1'
            // 2026-12-07: border-cream-200 → border-transparent (no card hairlines; border-2
            // kept so the box doesn't shift when it turns green). Was border-cream-200.
            : 'rounded-md border-2 border-transparent bg-cream-50 p-4 mb-4 mt-1'
        }
      >
        {picked.length === 0 ? (
          <Text className="text-sm text-stone-600">Tap one or more above.</Text>
        ) : matching.length === 0 ? (
          <Text className="text-sm text-stone-700">
            No sentences use all of these together yet. Try removing one.
          </Text>
        ) : (
          <>
            <Text className={matching.length >= MIN_TO_START ? 'text-sm font-semibold text-emerald-800' : 'text-sm font-semibold text-stone-900'}>
              {matching.length} sentence{matching.length === 1 ? '' : 's'} use all of these
              {matching.length < MIN_TO_START ? `: you need ${MIN_TO_START} for a session.` : '.'}
            </Text>
            <Text className="text-sm text-stone-700 mt-1.5">
              For example: <Text className="font-semibold">&ldquo;{matching[0].english}&rdquo;</Text>
            </Text>
          </>
        )}
      </View>

      <Pressable
        onPress={() => canStart && router.push(`/words/sentences/${mixGroupId(picked)}`)}
        disabled={!canStart}
        accessibilityRole="button"
        className={canStart ? 'rounded-md bg-clay-600 py-3.5 items-center active:bg-clay-700' : 'rounded-md bg-cream-200 py-3.5 items-center'}
      >
        <Text className={canStart ? 'text-base font-bold text-cream-50' : 'text-base font-semibold text-stone-500'}>
          {canStart ? `Start · ${matching.length} sentences` : 'Choose grammar to start'}
        </Text>
      </Pressable>
    </TabScreen>
  )
}
