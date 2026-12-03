import { useMemo, useState } from 'react'
import { View, Text, Pressable } from 'react-native'
import AudioButton from '../common/AudioButton.jsx'
import { useAudio } from '../../hooks/useAudio.js' // the pieces' own sounds (2026-11-25)
import Button from '../ui/Button.jsx'
import { shuffle } from '../../lib/sentenceBuilder.js'

// BUILD A REAL WORD — 2026-11-22 (author: "need a final foundational, building actual words
// … the tones and vowels will be included, the only difference would be number of
// consonants … 4 vowels and 4 tones, 1 correct, 1 trick, and 4 consonants … keep the
// consonants similar with a random outlier, e.g. r, rh, nrh and plh … for mid tone the user
// would put the vowel by itself … check will always be available; if they check and it's not
// correct it's not correct, to prevent cheating and spam").
//
// Data (src/data/wordBuildPractice.js):
//   { id, type: 'wordbuild', item, hmong, english, audio,
//     pieces: ['n', 'oo', 'g'],                  the answer, in order (no consonant / no tone
//                                                 → that piece is simply missing: wb = ['w','b'])
//     kinds:  ['consonant', 'vowel', 'tone'],    which row each answer piece comes from
//     options: { consonant: [4], vowel: [4], tone: [4] } }
//
// On screen: play the word (its meaning shown as a hint), an answer row, then three labelled
// rows of pieces. Tap a piece to add it to the end of the answer; tap a placed piece to send
// it back. CHECK IS ALWAYS ENABLED: checking an empty or half-built word is just wrong (it
// comes back later, the runner's repeat-until-right rule). onResult(correct, { built }).
// Plain Pressables, static classNames + static style objects only.

const TILE = { borderWidth: 2, borderBottomWidth: 5 }
const ROWS = [
  { key: 'consonant', label: 'Consonant' },
  { key: 'vowel', label: 'Vowel' },
  { key: 'tone', label: 'Tone' },
]

export default function WordBuildStep({ step, onResult }) {
  // Every piece gets an id (a text can repeat across rows, e.g. vowel "w" vs consonant…).
  const rows = useMemo(
    () => ROWS.map((r) => ({
      ...r,
      chips: shuffle((step.options?.[r.key] || []).map((text, i) => ({ id: `${step.id}-${r.key}-${i}`, text, kind: r.key }))),
    })),
    [step.id, step.options]
  )
  const [placed, setPlaced] = useState([])
  const [checked, setChecked] = useState(false)
  const { play } = useAudio()

  // ── HEAR EACH PIECE — 2026-11-25 (author: "there should be an option to hear the sound too:
  // Ntsib, the user picks nts, ts, xy and can hear the sound for each part they're building.
  // For vowels and tones: the vowel by itself plays the vowel mid tone only; if the tone is
  // applied, play the vowel + tone sound. Vowel + tone must be needed: the user can't put in
  // just a tone, or consonant + tone").
  //   consonant → its own sound · vowel → the vowel (mid tone) · tone → the placed vowel + tone
  // Played when a piece is placed, and again from the ▶ on a placed piece. Recordings come from
  // step.sounds (wordBuildPractice.js).
  const lastVowel = (list) => [...list].reverse().find((x) => x.kind === 'vowel')
  const soundOf = (c, list) => {
    const s = step.sounds || {}
    if (c.kind === 'consonant') return s.cons?.[c.text]
    if (c.kind === 'vowel') return s.vowel?.[c.text]
    const v = lastVowel(list)
    return v ? s.syl?.[v.text + c.text] : null
  }
  const hear = (c, list) => {
    const src = soundOf(c, list)
    if (src) play(src, `${step.id}-piece-${c.id}`)
  }
  const hasVowel = placed.some((x) => x.kind === 'vowel')

  const place = (c) => {
    if (checked || placed.includes(c)) return
    // A tone needs a vowel to sit on: no "just a tone", no "consonant + tone".
    if (c.kind === 'tone' && !hasVowel) return
    const next = [...placed, c]
    setPlaced(next)
    hear(c, next)
  }
  const unplace = (c) => {
    if (checked) return
    // Taking out the last vowel takes its tone(s) out too, so a tone is never left alone.
    setPlaced((p) => {
      const rest = p.filter((x) => x !== c)
      return rest.some((x) => x.kind === 'vowel') ? rest : rest.filter((x) => x.kind !== 'tone')
    })
  }

  const check = () => {
    if (checked) return
    const built = placed.map((c) => c.text).join('')
    const right = (step.pieces || []).join('')
    // Compare piece by piece too, so "n + oo + g" built as "no + og" can never pass, and by
    // ROW (step.kinds), so the consonant "v" can't stand in for the tone "v" in kuv.
    const samePieces = placed.length === step.pieces.length &&
      placed.every((c, i) => c.text === step.pieces[i] && (!step.kinds || c.kind === step.kinds[i]))
    setChecked(true)
    onResult(samePieces && built === right, { built })
  }

  return (
    <View className="rounded-md bg-cream-50 shadow-warm p-5">
      <Text className="text-xs uppercase tracking-wider text-stone-500 text-center mb-1">Build the word</Text>
      {/* 2026-11-23 (author: "explain that the user will be sounding out a word, and rebuilding
          it using the consonant, vowel, and tone if applicable").
          Was: Listen, then build it: consonant + vowel + tone. */}
      <Text className="text-lg font-semibold text-stone-900 text-center">
        Sound it out, then rebuild it.
      </Text>
      <Text className="text-sm text-stone-600 text-center mb-3">
        Consonant + vowel + tone, if the word has them.
      </Text>

      <View className="items-center mb-2">
        <AudioButton audioSrc={step.audio} wordId={step.id} size="hero" />
      </View>
      {step.english ? (
        <Text className="text-base text-stone-600 text-center mb-4">Meaning: {step.english}</Text>
      ) : null}

      {/* The answer, built left to right */}
      <View className="flex-row flex-wrap justify-center items-center gap-2 min-h-16 pb-3 mb-4 border-b-2 border-stone-300">
        {placed.length === 0 ? (
          <Text className="text-sm text-stone-400">Tap the pieces below</Text>
        ) : (
          placed.map((c, i) => (
            <View key={c.id} className="flex-row items-center gap-2">
              {i > 0 && <Text className="text-lg font-semibold text-stone-400">+</Text>}
              <View className="items-center">
                <Pressable onPress={() => unplace(c)} disabled={checked} style={TILE} className="rounded-xl border-clay-600 bg-cream-100 px-4 py-2 active:bg-cream-200">
                  <Text className="font-serif text-2xl text-clay-700">{c.text}</Text>
                </Pressable>
                {/* ▶ replays this piece (a tone plays with its vowel). Tapping the piece itself
                    still sends it back. 2026-11-25. */}
                <Pressable
                  onPress={() => hear(c, placed)}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel={`Hear ${c.text}`}
                  // A little bigger, 2026-11-25 (author: "make the play button a little bit bigger").
                  // Was: px-2.5 py-0.5, text-xs.
                  className="mt-1.5 rounded-full bg-clay-600/15 px-4 py-1.5 active:bg-clay-600/25"
                >
                  <Text className="text-base font-bold text-clay-700">▶</Text>
                </Pressable>
              </View>
            </View>
          ))
        )}
      </View>

      {/* The pieces, one labelled row each */}
      {rows.map((r) => (
        <View key={r.key} className="mb-3">
          <Text className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
            {r.label}
            {/* The tone row waits for a vowel (2026-11-25). */}
            {r.key === 'tone' && !hasVowel ? <Text className="normal-case tracking-normal text-stone-400">  · place a vowel first</Text> : null}
          </Text>
          <View className={`flex-row flex-wrap gap-2 ${r.key === 'tone' && !hasVowel && !checked ? 'opacity-40' : ''}`}>
            {r.chips.map((c) =>
              placed.includes(c) ? (
                <View key={c.id} style={TILE} className="rounded-xl border-cream-300 bg-cream-300 px-4 py-2">
                  <Text className="font-serif text-xl text-cream-300">{c.text}</Text>
                </View>
              ) : (
                <Pressable key={c.id} onPress={() => place(c)} disabled={checked} style={TILE} className="rounded-xl border-stone-300 bg-cream-50 px-4 py-2 active:bg-cream-100">
                  <Text className="font-serif text-xl text-stone-900">{c.text}</Text>
                </Pressable>
              )
            )}
          </View>
        </View>
      ))}

      <Text className="text-xs text-stone-500 mb-3">
        Some words have no consonant, and a word with no tone letter takes the mid tone: leave those pieces out.
      </Text>

      {/* ALWAYS enabled (the author's rule); gone once pressed, the sheet takes over. */}
      {!checked && (
        <Button variant="primary" size="lg" onPress={check}>
          Check
        </Button>
      )}
    </View>
  )
}
