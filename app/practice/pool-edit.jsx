import { View, Text, Pressable } from 'react-native'
import { useLocalSearchParams, Link } from 'expo-router'
import TabScreen from '../../src/components/TabScreen.jsx'
import Breadcrumbs from '../../src/components/common/Breadcrumbs.jsx'
import { usePracticePool, POOL_KINDS } from '../../src/lib/practicePool.js'
import { POOL_TITLE } from '../../src/lib/poolLesson.js'
import { CONSONANT_LEVELS } from '../../src/data/consonantPractice.js'
import { VOWEL_SETS, TONE_LIST } from '../../src/data/vowelTonePractice.js'

// EDIT A PRACTICE POOL — /practice/pool-edit?kind=consonants|vowels|words. 2026-11-25.
//
// Author: "make the practice pool editable, so users can add whatever tones they feel they need
// to focus on. Give it a small UI, but also make the words the user chose from the other checks
// accessible like it is currently … separate each part: 1 consonants, 2 consonants … but write
// it better, more academic."
//
// A small UI: one section per part, a row of chips; tap a chip to put it in / take it out
// (filled = in the pool). Items added from the end of a lesson that aren't one of the chips
// (a syllable like ag, a word, a sentence) are listed under "From your lessons" with ×.
// The `words` pool has no chips: it's only what lessons added.

// Academic names for the parts (the author's "1 consonants, 2 consonants…").
const CONSONANT_SECTION = {
  single: { title: 'Monographs', blurb: 'Single-letter consonants' },
  double: { title: 'Digraphs', blurb: 'Two-letter consonants: one sound written with two letters' },
  triple: { title: 'Trigraphs', blurb: 'Three-letter consonants' },
  quadruple: { title: 'Tetragraphs', blurb: 'Four-letter consonants' },
}
const VOWEL_BLURB = {
  simple: 'One vowel quality, held steady',
  diphthong: 'The sound glides from one vowel toward another',
  nasal: 'Vowels that end in a nasal "ng"',
}

function sectionsFor(kind) {
  if (kind === 'consonants') {
    return CONSONANT_LEVELS.map((lvl) => ({
      id: lvl.id,
      ...CONSONANT_SECTION[lvl.id],
      chips: lvl.letters.map((l) => ({ item: `cons-${l}`, text: l, label: l })),
    }))
  }
  if (kind === 'vowels') {
    return [
      ...VOWEL_SETS.map((s) => ({
        id: s.id,
        title: s.title,
        blurb: VOWEL_BLURB[s.id],
        chips: s.letters.map((v) => ({ item: `vowel-${v}`, text: v, label: v })),
      })),
      {
        id: 'tones',
        title: 'Tones (Cov Cim)',
        blurb: 'Practised on several vowels, with the look-alike tone always offered',
        chips: TONE_LIST.map((t) => ({ item: t.item, text: `${t.letter} · ${t.label}`, label: t.label })),
      },
    ]
  }
  return []
}

export default function PoolEditScreen() {
  const { kind: kindParam } = useLocalSearchParams()
  const kind = POOL_KINDS.includes(String(kindParam)) ? String(kindParam) : 'vowels'
  const { byKind, has, toggle, remove, ready } = usePracticePool()

  const sections = sectionsFor(kind)
  const chipItems = new Set(sections.flatMap((s) => s.chips.map((c) => c.item)))
  // Lesson-added items that aren't a chip here (e.g. syl-ag, a word): listed with ×.
  const fromLessons = ready ? byKind(kind).filter((e) => !chipItems.has(e.item)) : []
  const n = ready ? byKind(kind).length : 0

  return (
    <TabScreen>
      <Breadcrumbs items={[{ label: 'Practice pools', to: '/practice/pool' }, { label: POOL_TITLE[kind] }]} />
      <Text className="font-serif text-3xl text-stone-900 mb-1">{POOL_TITLE[kind]}</Text>
      <Text className="text-sm font-medium text-stone-600 mb-5">
        {kind === 'words'
          ? 'Everything you added from the end of a lesson. Remove anything you no longer need.'
          : `Tap to add or remove. Filled means it’s in your pool (${n}).`}
      </Text>

      {sections.map((s) => (
        <View key={s.id} className="mb-5">
          <Text className="font-serif text-lg text-stone-900">{s.title}</Text>
          {s.blurb ? <Text className="text-xs text-stone-600 mb-2">{s.blurb}</Text> : null}
          <View className="flex-row flex-wrap gap-2">
            {s.chips.map((c) => {
              const on = ready && has(c.item)
              return (
                <Pressable
                  key={c.item}
                  onPress={() => toggle({ item: c.item, label: c.label })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${c.text}${on ? ', in your pool' : ''}`}
                  className={on
                    ? 'rounded-full border-2 border-clay-600 bg-clay-600 px-3.5 py-1.5'
                    : 'rounded-full border-2 border-stone-300 bg-cream-50 px-3.5 py-1.5 active:bg-cream-100'}
                >
                  <Text className={on ? 'text-sm font-bold text-cream-50' : 'text-sm font-semibold text-stone-800'}>{c.text}</Text>
                </Pressable>
              )
            })}
          </View>
        </View>
      ))}

      {(fromLessons.length > 0 || kind === 'words') && (
        <View className="mb-5">
          <Text className="font-serif text-lg text-stone-900">From your lessons</Text>
          <Text className="text-xs text-stone-600 mb-2">Added from a lesson&apos;s &ldquo;You struggled with&rdquo;. Tap × to remove.</Text>
          {fromLessons.length === 0 ? (
            <Text className="text-sm text-stone-500">Nothing yet.</Text>
          ) : (
            <View className="flex-row flex-wrap gap-2">
              {fromLessons.map((e) => (
                <Pressable
                  key={e.item}
                  onPress={() => remove([e.item])}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${e.label || e.item}`}
                  className="flex-row items-center gap-1.5 rounded-full border-2 border-clay-600 bg-cream-100 px-3 py-1.5 active:bg-cream-200"
                >
                  <Text className="text-sm font-semibold text-stone-900">{e.label || e.item}</Text>
                  <Text className="text-sm font-bold text-clay-700">×</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      )}

      <Link href={n > 0 ? `/practice/pool-run?kind=${kind}` : '/practice/pool'} asChild>
        <Pressable className="rounded-md bg-clay-600 py-3 items-center active:bg-clay-700" accessibilityRole="button">
          <Text className="text-base font-bold text-cream-50">{n > 0 ? `Practise these ${n}` : 'Back to your pools'}</Text>
        </Pressable>
      </Link>
    </TabScreen>
  )
}
