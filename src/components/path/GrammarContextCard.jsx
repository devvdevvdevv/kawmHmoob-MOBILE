import { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import Collapsible from '../common/Collapsible.jsx'
import PlaceholderBadge from '../common/PlaceholderBadge.jsx'
import AudioButton from '../common/AudioButton.jsx'
import Eyebrow from '../ui/Eyebrow.jsx'
import { grammarContextFor } from '../../data/grammarContext.js'
import { loadJSON, saveJSON } from '../../lib/storage.js'

// GRAMMAR IN CONTEXT — the fold-out card under a unit's intro. 2026-11-27.
// Four parts, the same on every unit: the pattern, in a sentence, the common mistake (✗ / ✓ +
// why), and when not to use it. Data: src/data/grammarContext.js. Renders NOTHING for a unit
// with no entry, so those units look exactly as before.
//
// OPEN ON THE FIRST VISIT, closed after that (so it never pushes the steps down for a returning
// learner). "Seen" is a list of unit ids in AsyncStorage; the card waits for that read before
// rendering so it doesn't open and then snap shut.
// Same footprint as the intro card (cream-50, rounded-md, px-4): no banner, no accent bar.

const SEEN_KEY = 'grammar-context-seen:v1'

export default function GrammarContextCard({ unitId }) {
  const card = grammarContextFor(unitId)
  const [firstVisit, setFirstVisit] = useState(null) // null = not read yet

  useEffect(() => {
    if (!card) return
    let alive = true
    loadJSON(SEEN_KEY, []).then((seen) => {
      if (!alive) return
      const list = Array.isArray(seen) ? seen : []
      setFirstVisit(!list.includes(unitId))
      if (!list.includes(unitId)) saveJSON(SEEN_KEY, [...list, unitId])
    })
    return () => { alive = false }
  }, [card, unitId])

  if (!card || firstVisit === null) return null

  return (
    <View className="rounded-md bg-cream-50 px-4 mb-8">
      {card.placeholder ? <PlaceholderBadge className="mt-3" note="English wording is a draft" /> : null}
      <Collapsible
        title="Grammar in context"
        titleClassName="font-serif text-2xl text-stone-900"
        subtitle={firstVisit ? undefined : 'The pattern, and the common mistake'}
        defaultOpen={firstVisit}
      >
        <View className="pb-4">
          <Eyebrow className="mb-1.5">The pattern</Eyebrow>
          <Text className="text-base font-semibold text-stone-900 mb-5">{card.pattern}</Text>

          <Eyebrow className="mb-1.5">In a sentence</Eyebrow>
          <View className="gap-3 mb-5">
            {card.examples.map((ex) => (
              <View key={ex.hmong} className="flex-row items-center gap-3">
                {ex.audio ? <AudioButton audioSrc={ex.audio} wordId={`gc-${ex.hmong}`} /> : null}
                <View className="flex-1">
                  <Text className="text-lg font-semibold text-stone-900">{ex.hmong}</Text>
                  <Text className="text-sm font-medium text-stone-600">{ex.english}</Text>
                </View>
              </View>
            ))}
          </View>

          <Eyebrow className="mb-1.5">Common mistake</Eyebrow>
          <View className="rounded border border-cream-300 px-3 py-3 mb-5">
            <Text className="text-base font-semibold text-red-800 mb-1">✗  {card.mistake.wrong}</Text>
            <Text className="text-base font-semibold text-emerald-800 mb-2">✓  {card.mistake.right}</Text>
            <Text className="text-sm font-medium text-stone-700 leading-snug">{card.mistake.why}</Text>
          </View>

          <Eyebrow className="mb-1.5">When not to use it</Eyebrow>
          <Text className="text-sm font-medium text-stone-700 leading-snug">{card.boundary}</Text>
        </View>
      </Collapsible>
    </View>
  )
}
