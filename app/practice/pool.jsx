import { View, Text, Pressable } from 'react-native'
import { Link } from 'expo-router'
import TabScreen from '../../src/components/TabScreen.jsx'
import Breadcrumbs from '../../src/components/common/Breadcrumbs.jsx'
import Icon from '../../src/components/ui/Icon.jsx'
import { usePracticePool } from '../../src/lib/practicePool.js'
import { POOL_TITLE } from '../../src/lib/poolLesson.js'

// MY PRACTICE POOLS — the hub. Route: /practice/pool. 2026-11-25.
//
// ⚠️ REWORKED THE SAME DAY (author: "make the practice pool editable, so users can add whatever
// tones they feel they need to focus on. Give it a small UI, but also make the words the user
// chose from the other checks accessible like it is currently. We should make a pool for each:
// consonants and vowels; tones will be a part of vowels").
// Was: this file WAS the pool lesson (one mixed pool, lesson-added items only). Now it lists
// three pools; each opens its practice run (/practice/pool-run?kind=…) or its editor
// (/practice/pool-edit?kind=…).
const BACK = '/practice/topic/pronouns' // the Foundations topic (its id stayed 'pronouns')

const POOLS = [
  { kind: 'consonants', blurb: 'Monographs, digraphs, trigraphs and tetragraphs.', editable: true },
  { kind: 'vowels', blurb: 'Simple vowels, diphthongs, nasalised vowels and the eight tones.', editable: true },
  { kind: 'words', blurb: 'Words and sentences you added from a lesson\'s "You struggled with".', editable: false },
]

export default function PracticePoolsScreen() {
  const { countOf, ready } = usePracticePool()

  return (
    <TabScreen>
      <Breadcrumbs items={[{ label: 'Foundations', to: BACK }, { label: 'Practice pools' }]} />
      <Text className="font-serif text-3xl text-stone-900 mb-1">My practice pools</Text>
      <Text className="text-sm font-medium text-stone-600 mb-6">
        What you want to work on. Add items yourself, or from the end of a lesson. Get an item right on the first try and it leaves the pool.
      </Text>

      <View className="gap-3">
        {POOLS.map((p) => {
          const n = ready ? countOf(p.kind) : 0
          return (
            <View key={p.kind} className="rounded-md bg-cream-50 shadow-warm p-4">
              <View className="flex-row items-center gap-3 mb-3">
                <View className="h-10 w-10 rounded-full bg-clay-600 items-center justify-center">
                  <Text className="font-serif text-base text-cream-50">{n}</Text>
                </View>
                <View className="flex-1">
                  <Text className="font-serif text-lg text-stone-900">{POOL_TITLE[p.kind]}</Text>
                  <Text className="text-xs text-stone-600 mt-0.5">{p.blurb}</Text>
                </View>
              </View>
              <View className="flex-row gap-2">
                {n > 0 ? (
                  <Link href={`/practice/pool-run?kind=${p.kind}`} asChild>
                    <Pressable className="flex-1 flex-row items-center justify-center gap-2 rounded-md bg-clay-600 py-2.5 active:bg-clay-700" accessibilityRole="button">
                      <Text className="text-sm font-bold text-cream-50">Practise</Text>
                      <Icon name="arrowRight" size={16} tone="onDark" />
                    </Pressable>
                  </Link>
                ) : (
                  <View className="flex-1 items-center justify-center rounded-md bg-cream-200 py-2.5">
                    <Text className="text-sm font-semibold text-stone-500">Empty</Text>
                  </View>
                )}
                <Link href={`/practice/pool-edit?kind=${p.kind}`} asChild>
                  <Pressable className="flex-1 items-center justify-center rounded-md border-2 border-stone-300 bg-cream-100 py-2 active:bg-cream-200" accessibilityRole="button">
                    <Text className="text-sm font-semibold text-stone-800">{p.editable ? 'Edit' : 'View'}</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          )
        })}
      </View>
    </TabScreen>
  )
}
