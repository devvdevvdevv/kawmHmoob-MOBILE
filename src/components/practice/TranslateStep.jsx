import { useMemo, useState } from 'react'
import { View, Text, Pressable } from 'react-native'
import AudioButton from '../common/AudioButton.jsx'
import Button from '../ui/Button.jsx'
import { shuffle } from '../../lib/sentenceBuilder.js'
import { lookupWord } from '../../lib/wordLookup.js'

// HEAR THE HMONG, REBUILD IT IN ENGLISH — 2026-11-22 (author: "hear the Hmong rebuild in
// english … provides the hmong hearing and also when tapping on sentence gives brief
// definition of single word, for example, tapping on kuv = me / i, but only for me / i").
//
// Data: a `build` step with direction 'hmong-english' (see vocabPractice.js):
//   { id, type: 'build', direction: 'hmong-english', item, hmong, english, audio, glosses? }
//     glosses  { word: meaning } for THIS sentence, e.g. nyob = "to be (a state of feeling)"
//              in "Kuv nyob zoo" (withContextGlosses in vocabPractice.js)
// The contract: onResult(true | false) once, on Check (same as every step).
//
// ── DUOLINGO-STYLE REDESIGN — 2026-11-22, later (author: "I need the translatestep for
// english ui to be better, kinda like Duo Lingo … make the border bigger, definitions
// bigger too"):
//   • "Write this in English" heading, then the speaker beside the Hmong sentence.
//   • Each Hmong word is underlined and tappable. The meaning shows in a BIG bubble right
//     under the sentence (text-lg). It sits under the sentence, not floating over the word:
//     a floating popover gets drawn under later siblings on Android.
//   • Two ruled answer lines; the English tiles sit on them.
//   • Word bank tiles: white, rounded, a THICK border (2px, 5px along the bottom, so they
//     look pressable). A placed tile leaves a grey gap of the same size in the bank, so the
//     other tiles don't jump around.
//   • After Check, the Check button disappears. The Hmong sentence and "Words in this
//     sentence" show in the Correct / Not quite sheet (FeedbackSheet.jsx), not here.
// The previous layout is kept at the bottom of this file (OLD_LAYOUT) for a restore.
//
// Tap-only tiles, plain Pressables (the version that works on the phone, see
// ComprehensionStep's ⚠️ notes). Static classNames + static style objects only.

// The pronouns, exactly as the author wants them glossed: one sense, short.
const SHORT_GLOSSES = {
  kuv: 'I / me',
  koj: 'you',
  nws: 'he / she',
}

const clean = (w) => w.replace(/^["“‘(]+|[.,!?;:"”’)]+$/g, '')

/** One short meaning for a Hmong word in this sentence. */
function glossFor(word, stepGlosses) {
  const key = clean(word).toLowerCase()
  if (!key) return null
  if (stepGlosses?.[key]) return stepGlosses[key]
  if (SHORT_GLOSSES[key]) return SHORT_GLOSSES[key]
  const entry = lookupWord(key)
  if (!entry?.english) return null
  // The first meaning only: cut at ';' or ' / ' or a parenthesis.
  return String(entry.english).split(/;|\s\/\s|\(/)[0].trim()
}

// Thick tile borders (static objects: the widths are the point, so they aren't left to
// class-name support). Colours stay in className so they follow the theme.
const TILE = { borderWidth: 2, borderBottomWidth: 5 }
const LINE_GAP = 58 // one ruled line per row of tiles (a tile is ~50px tall)

export default function TranslateStep({ step, onResult }) {
  const hmongWords = useMemo(() => step.hmong.trim().split(/\s+/), [step.hmong])
  // The answer: the English as words, punctuation stripped. Case is ignored at Check.
  const answer = useMemo(() => step.english.trim().split(/\s+/).map(clean).filter(Boolean), [step.english])
  const chips = useMemo(
    () => shuffle(answer.map((text, i) => ({ id: `${step.id}-${i}`, text }))),
    [step.id, answer]
  )

  const [placed, setPlaced] = useState([])
  const [checked, setChecked] = useState(false)
  const [tapped, setTapped] = useState(null) // index of the Hmong word showing its meaning

  const place = (c) => { if (!checked && !placed.includes(c)) setPlaced((p) => [...p, c]) }
  const unplace = (c) => { if (!checked) setPlaced((p) => p.filter((x) => x !== c)) }
  // Unused since Check became always-enabled (2026-11-25). Kept for a restore.
  // const allPlaced = placed.length === chips.length

  const check = () => {
    if (checked) return
    const built = placed.map((c) => c.text).join(' ').toLowerCase()
    const right = answer.join(' ').toLowerCase()
    setChecked(true)
    onResult(built === right)
  }

  const gloss = tapped != null ? glossFor(hmongWords[tapped], step.glosses) : null

  return (
    <View className="rounded-md bg-cream-50 shadow-warm p-5">
      <Text className="font-serif text-2xl text-stone-900 mb-4">Write this in English</Text>

      {/* Speaker + the Hmong sentence, every word tappable. */}
      <View className="flex-row items-center gap-3">
        <AudioButton audioSrc={step.audio} wordId={step.id} size="lg" />
        <View className="flex-1 flex-row flex-wrap gap-x-2 gap-y-1">
          {hmongWords.map((w, i) => (
            <Pressable
              key={`${w}-${i}`}
              onPress={() => setTapped(tapped === i ? null : i)}
              className={tapped === i ? 'border-b-2 border-clay-600 bg-clay-600/15 rounded-t-md px-1' : 'border-b-2 border-stone-400 px-1'}
              accessibilityRole="button"
              accessibilityLabel={`${clean(w)}, tap for its meaning`}
            >
              <Text className="text-2xl font-semibold text-stone-900">{w}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      {!step.audio && <Text className="text-xs text-stone-500 mt-2">No native recording yet</Text>}

      {/* The meaning bubble: big, bordered, right under the sentence. */}
      <View className="min-h-16 justify-center mt-3 mb-4">
        {tapped != null ? (
          // 2026-12-07: rounded-xl → rounded-md, the card corner (check-theme). Was rounded-xl.
          <View className="self-start rounded-md border-2 border-stone-300 bg-cream-100 px-4 py-3">
            <Text className="text-lg text-stone-800">
              <Text className="font-bold text-stone-900">{clean(hmongWords[tapped])}</Text>
              {gloss ? `  ${gloss}` : '  (no short meaning yet)'}
            </Text>
          </View>
        ) : (
          <Text className="text-base text-stone-500">Tap a Hmong word to see what it means.</Text>
        )}
      </View>

      {/* Answer: two ruled lines with the placed tiles on top. */}
      <View style={{ minHeight: LINE_GAP * 2 }} className="mb-5">
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: LINE_GAP - 2 }} className="h-0.5 bg-stone-300" />
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: LINE_GAP * 2 - 2 }} className="h-0.5 bg-stone-300" />
        <View className="flex-row flex-wrap gap-x-2" style={{ rowGap: LINE_GAP - 50 }}>
          {placed.map((c) => (
            <Pressable key={c.id} onPress={() => unplace(c)} disabled={checked} style={TILE} className="rounded-xl border-stone-300 bg-cream-50 px-4 py-2 active:bg-cream-100">
              <Text className="text-xl font-semibold text-stone-900">{c.text}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Word bank: every tile in its shuffled spot; a placed one leaves a grey gap. */}
      <View className="flex-row flex-wrap justify-center gap-2 mb-5">
        {chips.map((c) =>
          placed.includes(c) ? (
            <View key={c.id} style={TILE} className="rounded-xl border-cream-300 bg-cream-300 px-4 py-2">
              <Text className="text-xl font-semibold text-cream-300">{c.text}</Text>
            </View>
          ) : (
            <Pressable key={c.id} onPress={() => place(c)} disabled={checked} style={TILE} className="rounded-xl border-stone-300 bg-cream-50 px-4 py-2 active:bg-cream-100">
              <Text className="text-xl font-semibold text-stone-900">{c.text}</Text>
            </Pressable>
          )
        )}
      </View>

      {/* Check, full width; gone once pressed (the sheet takes over). */}
      {!checked && (
        // ALWAYS ENABLED — 2026-11-25 (author: "check needs to be open at all times to prevent
        // cheating … applies for every other builder"). Was: disabled={!allPlaced}
        <Button variant="primary" size="lg" onPress={check}>
          Check
        </Button>
      )}
    </View>
  )
}

/* ── OLD_LAYOUT (before the 2026-11-22 Duolingo-style redesign) — TO RESTORE, put this
   back as TranslateStep's return (and re-add `pool`, `wasCorrect`, the SentenceWords /
   Translation imports):

    <View className="rounded-md bg-cream-50 shadow-warm p-5">
      <Text className="text-xs uppercase tracking-wider text-stone-500 text-center mb-2">
        Hear the Hmong, build it in English
      </Text>
      <View className="items-center mb-3">
        <AudioButton audioSrc={step.audio} wordId={step.id} size="hero" />
      </View>
      <View className="flex-row flex-wrap justify-center gap-x-2 gap-y-1">
        {hmongWords.map((w, i) => (
          <Pressable key={`${w}-${i}`} onPress={() => setTapped(tapped === i ? null : i)}
            className={tapped === i ? 'rounded-md bg-clay-600/15 px-1.5' : 'rounded-md px-1.5'}>
            <Text className="font-serif text-2xl text-clay-700 underline">{w}</Text>
          </Pressable>
        ))}
      </View>
      <View className="min-h-8 items-center justify-center mt-2 mb-4">
        {tapped != null
          ? <Text className="text-sm text-stone-700"><Text className="font-semibold text-stone-900">{clean(hmongWords[tapped])}</Text>{gloss ? ` = ${gloss}` : ' (no short meaning yet)'}</Text>
          : <Text className="text-xs text-stone-500">Tap a Hmong word to see what it means.</Text>}
      </View>
      <View className="flex-row flex-wrap justify-center gap-2 min-h-14 pb-2 mb-4 border-b-2 border-cream-400">
        {placed.map((c) => (
          <Pressable key={c.id} onPress={() => unplace(c)} disabled={checked} className="rounded-md border-2 border-b-4 border-clay-600 bg-cream-200 px-4 py-2">
            <Text className="text-lg font-semibold text-clay-700">{c.text}</Text>
          </Pressable>
        ))}
      </View>
      <View className="flex-row flex-wrap justify-center gap-2 min-h-14 mb-4">
        {pool.map((c) => (
          <Pressable key={c.id} onPress={() => place(c)} disabled={checked} className="rounded-md border-2 border-b-4 border-cream-400 bg-cream-200 px-4 py-2">
            <Text className="text-lg font-semibold text-stone-900">{c.text}</Text>
          </Pressable>
        ))}
      </View>
      {!checked ? (
        <View className="flex-row justify-center">
          <Button variant="primary" onPress={check} disabled={pool.length > 0}>Check</Button>
        </View>
      ) : (
        <>
          <Translation label="In Hmong" text={step.hmong} />
          <SentenceWords tokens={hmongTokens} tone={wasCorrect ? 'correct' : 'neutral'} defaultOpen />
        </>
      )}
    </View>
*/
