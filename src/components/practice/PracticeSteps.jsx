import { useEffect, useMemo, useState } from 'react'
import { View, Text, Pressable, Linking } from 'react-native'
import AudioButton from '../common/AudioButton.jsx'
import Button from '../ui/Button.jsx'
import { useRecorder } from '../../hooks/useRecorder.js'
import { useAbCompare } from '../../hooks/useAbCompare.js'
import { useAudio } from '../../hooks/useAudio.js'
import { shuffle } from '../../lib/sentenceBuilder.js'
import ComprehensionStep from './ComprehensionStep.jsx'
import WordBuildStep from './WordBuildStep.jsx' // 2026-11-22, the final Foundations block
import Icon from '../ui/Icon.jsx' // the "Can't speak now" button (2026-11-24)
import TranslateStep from './TranslateStep.jsx'

// VOCAB PRACTICE — one component per step type. Added 2026-11-19.
//
// Same idea as src/components/speak/LessonSteps.jsx: a lesson is DATA (a list of
// typed steps in src/data/vocabPractice.js) and this file is a `switch` on
// step.type. The runner (PracticeRunner.jsx) owns WHICH step is showing; a step
// owns only what happens inside its own card.
//
// ── THE ONE CONTRACT every step follows ─────────────────────────────────────
//
//   <SomeStep step={step} onResult={fn} />
//
//   onResult(true)   the learner got it right
//   onResult(false)  they got it wrong → the runner re-queues the step at the end
//                    of the lesson and logs a miss for step.item
//   onResult(null)   done, but nothing to judge (a concept card, a skip)
//
// Call it ONCE. After it fires, the runner shows the feedback bar and Continue.
// A step never navigates and never saves anything itself. That is what keeps
// every step type small and swappable.
//
// 🧭 Building build/match yourself? Read that contract, then look at PickStep:
// it is the smallest complete example (state → tap → onResult).
//
// ⚠️ Static className strings only, never a style FUNCTION on a Pressable —
// NativeWind drops those on native and the button renders invisible.

/** Which types actually work. The runner hides the rest from learners. */
// 'match' added 2026-11-22 (MatchStep below).
// + 'wordbuild' (2026-11-22): build a real word from consonant / vowel / tone pieces (WordBuildStep.jsx).
export const IMPLEMENTED_TYPES = ['concept', 'speak', 'pick', 'comprehension', 'match', 'wordbuild']

/**
 * Can a LEARNER be shown this step? (2026-11-22) A type in IMPLEMENTED_TYPES, or a
 * `build` whose direction is built: 'hmong-english' (TranslateStep). The other build
 * directions are still stubs and stay admin-only. The runner filters with this.
 */
export function isImplemented(step) {
  if (IMPLEMENTED_TYPES.includes(step?.type)) return true
  return step?.type === 'build' && step.direction === 'hmong-english'
}

export function PracticeStep({ step, onResult }) {
  switch (step.type) {
    case 'concept':
      return <ConceptStep key={step.id} step={step} onResult={onResult} />
    case 'speak':
      // key= gives each speak step a FRESH recorder. Without it, two speak steps
      // in a row reuse one component and the last take carries over.
      return <SpeakStep key={step.id} step={step} onResult={onResult} />
    case 'comprehension':
      return <ComprehensionStep key={step.id} step={step} onResult={onResult} />
    case 'pick':
      return <PickStep key={step.id} step={step} onResult={onResult} />
    case 'build':
      // hmong-english is REAL since 2026-11-22 (TranslateStep: hear the Hmong, tap words
      // for meanings, build the English). The other directions are still stubs.
      if (step.direction === 'hmong-english') return <TranslateStep key={step.id} step={step} onResult={onResult} />
      return <StubStep key={step.id} step={step} onResult={onResult} what={BUILD_TEXT[step.direction] || 'Build the sentence'} />
    case 'wordbuild':
      return <WordBuildStep key={step.id} step={step} onResult={onResult} />
    case 'match':
      // Real since 2026-11-22 (author: "create a placeholder Match"). Was:
      // <StubStep key={step.id} step={step} onResult={onResult} what="Match each Hmong word to its English" />
      return <MatchStep key={step.id} step={step} onResult={onResult} />
    default:
      return (
        <View className="rounded-md border-2 border-dashed border-cream-300 p-4">
          <Text className="text-stone-600 text-center">No UI for step type “{step.type}”</Text>
        </View>
      )
  }
}

// '**Kuv** is I' → ['', <bold>Kuv</bold>, ' is I']. Odd pieces of a split on ** are bold.
function renderBold(text) {
  return String(text).split('**').map((part, i) =>
    i % 2 === 1
      ? <Text key={i} className="font-bold text-stone-900">{part}</Text>
      : part
  )
}

// ── concept — the "showcase the idea briefly" card ──────────────────────────
// Read-only. It reports null straight away, so Continue is available at once;
// there is nothing to get wrong on a card that only explains.
function ConceptStep({ step, onResult }) {
  // Report once, when the card first appears. `[]` = run after the first
  // render only. (Calling onResult during render itself would update the
  // runner's state mid-render, which React forbids.)
  useEffect(() => {
    onResult(null)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View className="rounded-md bg-cream-50 shadow-warm p-5">
      <Text className="font-serif text-3xl text-stone-900 mb-3">{step.title}</Text>
      {/* Body lines — 2026-11-22 (author: "space this out and bold it"). A line is a
          string, or { text, list: true } for an indented, spaced list line. Inside any
          line, **double stars** make that part bold (e.g. '**Kuv** is I or me.').
          Was: every line a plain <Text className="… mb-2">{line}</Text>. */}
      {(step.body || []).map((line, i) => {
        const isList = typeof line === 'object' && line?.list
        const text = typeof line === 'object' ? line?.text || '' : line
        return (
          <Text
            key={i}
            className={isList ? 'text-lg text-stone-800 leading-relaxed mb-1.5 pl-4' : 'text-base text-stone-700 leading-relaxed mb-3'}
          >
            {renderBold(text)}
          </Text>
        )
      })}
      {step.examples?.length > 0 && (
        <View className="mt-3 pt-3 border-t border-cream-200 gap-2">
          {step.examples.map((ex) => (
            <View key={ex.hmong} className="flex-row items-center gap-3">
              <AudioButton audioSrc={ex.audio} wordId={`${step.id}-${ex.hmong}`} size="sm" />
              <Text className="font-serif text-xl text-clay-700 w-20">{ex.hmong}</Text>
              {/* renderBold (2026-11-22): the consonant explanations bold the letter to
                  listen for (e.g. a nasalized **"n"** before the **"y"**). Was: {ex.english} */}
              <Text className="text-base text-stone-700 flex-1">{renderBold(ex.english || '')}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

// ── speak — hear it, say it, hear it again ──────────────────────────────────
//
// The plan's cycle: play the native clip → learner records → hears the native
// again (and their own take, and an A/B) → repeat `reps` times → self-check.
//
// WHY SELF-CHECK AND NOT THE PITCH SCORE: Hmong is low-resource for speech
// recognition, and the pitch scorer is tuned for tone contours, not single
// syllables (see src/lib/pronounceScore.js). The plan says "for now, replicate
// the native speaker as well as you can" with a self-assessment fallback.
// "Not quite" counts as a miss and re-queues the word, which is the tracking the
// author wants. Swapping in a real score later = change what calls onResult.
//
// Always skippable ("Can't speak now"): a learner on a bus must not be stuck.
function SpeakStep({ step, onResult }) {
  const { status, uri, start, stop, playTake, playing } = useRecorder()
  const { compare, stop: stopAb, running: abRunning } = useAbCompare()
  const { playing: soundingId } = useAudio()
  const [takes, setTakes] = useState(0)
  const [answered, setAnswered] = useState(false)

  const reps = step.reps || 1
  const recording = status === 'recording'
  // Don't start recording while a clip is playing: the mic would record it.
  const busy = abRunning || playing || soundingId === step.id
  const showEnglish = step.revealEnglish !== 'after' || takes > 0
  // Unused since 2026-11-22 (one recording passes). Kept for a restore of the self-check:
  // const readyToCheck = takes >= reps
  void reps

  // ⚠️ RECORDING = PASS — 2026-11-22 (author: "if a user records something for the say
  // it, it passes", confirmed: "make it pass on any recording"). The first finished take
  // reports onResult(true) by itself, so Continue appears; no self-check. They can still
  // play their take, Compare, and record again for practice (Record stays enabled).
  // The self-check survives only when the mic is BLOCKED (nothing recorded to pass on).
  // Was: takes counted up to `reps`, then "I got it" / "Not quite" decided right / wrong.
  const toggle = async () => {
    if (recording) {
      await stop()
      setTakes((n) => n + 1)
      answer(true) // ignored after the first time (answer() locks)
    } else {
      start()
    }
  }

  const answer = (value) => {
    if (answered) return
    setAnswered(true)
    onResult(value)
  }

  return (
    <View className="rounded-md bg-cream-50 shadow-warm p-5">
      <Text className="text-xs uppercase tracking-wider text-stone-500 text-center mb-2">
        Say it
      </Text>
      <Text className="font-serif text-4xl text-clay-700 text-center mb-1">{step.hmong}</Text>
      <Text className="text-lg font-medium text-stone-700 text-center mb-4" style={{ opacity: showEnglish ? 1 : 0 }}>
        {renderBold(step.english || '')}{/* was {step.english}; bold letters, 2026-11-22 */}
      </Text>

      <View className="items-center mb-4">
        <AudioButton audioSrc={step.audio} wordId={step.id} size="hero" disabled={recording} />
        {!step.audio && <Text className="text-xs text-stone-500 mt-2">No native recording yet</Text>}
      </View>

      {status === 'denied' ? (
        <View className="rounded-md bg-cream-100 p-3">
          <Text className="text-sm text-stone-700 mb-2">
            Microphone access is off. Say it out loud anyway, then check yourself below.
          </Text>
          <Pressable onPress={() => Linking.openSettings()} className="self-start rounded-md bg-cream-200 px-3 py-1.5">
            <Text className="text-xs font-semibold text-stone-800">Open Settings</Text>
          </Pressable>
        </View>
      ) : (
        <Button
          size="lg"
          icon={recording ? 'square' : 'mic'}
          variant={recording ? 'danger' : 'primary'}
          onPress={toggle}
          // Was: disabled={busy || answered}. Recording again after passing is practice.
          disabled={busy}
        >
          {recording ? 'Stop' : takes === 0 ? 'Record' : 'Record again'}
        </Button>
      )}

      {/* Was a take counter ("Take 1 of 2" → "Nice. How did it sound?"). One recording
          passes now, so it just says so. */}
      <Text className="text-xs text-stone-500 text-center mt-2">
        {takes > 0 ? 'Nice! Record again to practise, or press Continue.' : 'Record yourself saying it.'}
      </Text>

      {uri && !recording && (
        <View className="flex-row gap-2 mt-3">
          <Button className="flex-1" variant="ghost" onPress={playTake} disabled={busy}>
            {playing ? 'Playing…' : 'Play mine'}
          </Button>
          {step.audio ? (
            <Button className="flex-1" variant="ghost" onPress={abRunning ? stopAb : () => compare(step.audio, uri)}>
              {abRunning ? 'Stop' : 'Compare'}
            </Button>
          ) : null}
        </View>
      )}

      {/* Self-check: ONLY with the mic blocked now (2026-11-22). Was: shown once
          readyToCheck (takes >= reps) OR denied. */}
      {status === 'denied' && !answered && (
        <View className="flex-row gap-2 mt-4 pt-4 border-t border-cream-200">
          <Button className="flex-1" onPress={() => answer(true)}>I got it</Button>
          <Button className="flex-1" variant="ghost" onPress={() => answer(false)}>Not quite</Button>
        </View>
      )}

      {/* ⚠️ A REAL BUTTON — 2026-11-24 (author: "make the can't speak right now button better,
          better UI"). It was grey underlined small text, easy to miss. Now a bordered,
          thumb-sized secondary button with a one-line explanation, under a hairline so it
          reads as "the other option", not competing with Record. Same action: skip ungraded.
          Was: <Pressable … className="self-center mt-4 py-1"><Text className="text-sm
               text-stone-500 underline">Can't speak now</Text></Pressable> */}
      {!answered && (
        <View className="mt-4 pt-4 border-t border-cream-200 items-center">
          <Pressable
            onPress={() => answer(null)}
            accessibilityRole="button"
            accessibilityLabel="Can't speak now. Skip speaking for this step"
            className="w-full flex-row items-center justify-center gap-2 rounded-md border-2 border-stone-300 bg-cream-100 px-4 py-3 active:bg-cream-200"
          >
            <Icon name="mic" size={18} tone="muted" />
            <Text className="text-base font-semibold text-stone-800">Can&apos;t speak now</Text>
          </Pressable>
          <Text className="text-xs text-stone-500 mt-1.5">Skips this one. It won&apos;t count against you.</Text>
        </View>
      )}
    </View>
  )
}

// ── match — tap pairs — 2026-11-22 ──────────────────────────────────────────
// Author: "create a placeholder Match". Data: { pairs: [{ hmong, english }] }.
//   • Two columns, each shuffled ONCE (useMemo on step.id), so they don't line up.
//   • Tap one from each column, in either order. Right → both turn green and lock.
//     Wrong → both flash red for a moment, and it counts as a miss.
//   • When every pair is matched: onResult(true) with no misses, else false (so the
//     runner re-queues it once, like any other miss).
// Static className strings only, picked by a ternary (the NativeWind rule).
function MatchStep({ step, onResult }) {
  const pairs = step.pairs || []
  const left = useMemo(() => shuffle(pairs.map((p, i) => ({ key: i, text: p.hmong }))), [step.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const right = useMemo(() => shuffle(pairs.map((p, i) => ({ key: i, text: p.english }))), [step.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const [pickL, setPickL] = useState(null) // key of the selected Hmong tile
  const [pickR, setPickR] = useState(null) // key of the selected English tile
  const [done, setDone] = useState([]) // keys of matched pairs
  const [wrong, setWrong] = useState(null) // { l, r } flashing red, or null
  const [misses, setMisses] = useState(0)
  const [reported, setReported] = useState(false)

  const tryPair = (l, r) => {
    if (l == null || r == null) return
    if (l === r) {
      const next = [...done, l]
      setDone(next)
      setPickL(null)
      setPickR(null)
      if (next.length === pairs.length && !reported) {
        setReported(true)
        onResult(misses === 0)
      }
    } else {
      setMisses((n) => n + 1)
      setWrong({ l, r })
      setTimeout(() => {
        setWrong(null)
        setPickL(null)
        setPickR(null)
      }, 450)
    }
  }

  const tapLeft = (k) => {
    if (done.includes(k) || wrong) return
    setPickL(k)
    tryPair(k, pickR)
  }
  const tapRight = (k) => {
    if (done.includes(k) || wrong) return
    setPickR(k)
    tryPair(pickL, k)
  }

  const tileClass = (k, picked, side) => {
    if (done.includes(k)) return 'rounded-md border-2 border-emerald-500 bg-emerald-100 px-3 py-3 opacity-80'
    if (wrong && wrong[side] === k) return 'rounded-md border-2 border-red-500 bg-red-100 px-3 py-3'
    if (picked === k) return 'rounded-md border-2 border-b-4 border-clay-600 bg-cream-200 px-3 py-3'
    return 'rounded-md border-2 border-b-4 border-cream-400 bg-cream-100 px-3 py-3 active:bg-cream-200'
  }

  return (
    <View className="rounded-md bg-cream-50 shadow-warm p-5">
      <Text className="text-xs uppercase tracking-wider text-stone-500 text-center mb-4">
        Match each Hmong word to its English
      </Text>
      <View className="flex-row gap-3">
        <View className="flex-1 gap-2">
          {left.map((t) => (
            <Pressable key={`l-${t.key}`} onPress={() => tapLeft(t.key)} className={tileClass(t.key, pickL, 'l')} accessibilityRole="button" accessibilityLabel={t.text}>
              <Text className="font-serif text-xl text-stone-900 text-center">{t.text}</Text>
            </Pressable>
          ))}
        </View>
        <View className="flex-1 gap-2">
          {right.map((t) => (
            <Pressable key={`r-${t.key}`} onPress={() => tapRight(t.key)} className={tileClass(t.key, pickR, 'r')} accessibilityRole="button" accessibilityLabel={t.text}>
              <Text className="text-base font-semibold text-stone-900 text-center">{t.text}</Text>
            </Pressable>
          ))}
        </View>
      </View>
      <Text className="text-xs text-stone-500 text-center mt-3">
        {done.length === pairs.length ? 'All matched!' : `${done.length} of ${pairs.length} matched`}
      </Text>
    </View>
  )
}

// ── pick — multiple choice, the quick "spice" between speaking steps ────────
// The smallest complete step: shuffle once → tap → lock → report.
function PickStep({ step, onResult }) {
  // useMemo with [step.id]: shuffle ONCE per step. Shuffling on every render
  // would move the buttons under the learner's finger.
  const options = useMemo(() => shuffle(step.options), [step.id]) // eslint-disable-line react-hooks/exhaustive-deps
  const [chosen, setChosen] = useState(null)

  const choose = (opt) => {
    if (chosen) return // locked after the first tap
    setChosen(opt)
    onResult(opt === step.answer)
  }

  // promptLang 'audio' — 2026-11-22, for the consonant lessons (src/data/consonantPractice.js):
  // LISTEN ONLY. No prompt text (it would give the answer away), a big play button, and
  // the options are what they heard (letters). `step.heading` overrides the small label.
  const listenOnly = step.promptLang === 'audio'
  const heading = step.heading || (listenOnly ? 'Which one do you hear?' : step.promptLang === 'hmong' ? 'What does this mean?' : 'Which is the Hmong?')

  return (
    <View className="rounded-md bg-cream-50 shadow-warm p-5">
      <Text className="text-xs uppercase tracking-wider text-stone-500 text-center mb-2">
        {heading}
      </Text>
      {!listenOnly && (
        <Text className={`text-center mb-3 ${step.promptLang === 'hmong' ? 'font-serif text-4xl text-clay-700' : 'font-serif text-3xl text-stone-900'}`}>
          {step.prompt}
        </Text>
      )}
      {step.audio ? (
        <View className="items-center mb-4">
          <AudioButton audioSrc={step.audio} wordId={step.id} size={listenOnly ? 'hero' : 'lg'} />
        </View>
      ) : null}

      <View className="gap-2">
        {options.map((opt) => {
          // Colour only after a choice: the right answer goes green, a wrong
          // pick goes red, everything else fades.
          const isAnswer = opt === step.answer
          const tone = !chosen
            ? 'bg-cream-100 border-cream-200'
            : isAnswer
              ? 'bg-emerald-100 border-emerald-500'
              : opt === chosen
                // Was border-red-400: red has no 400 in the theme, so the wrong pick
                // had no red edge at all (fixed 2026-11-22).
                ? 'bg-red-100 border-red-500'
                : 'bg-cream-100 border-cream-200 opacity-50'
          return (
            <Pressable
              key={opt}
              onPress={() => choose(opt)}
              accessibilityRole="button"
              className={`rounded-md border-2 px-4 py-3 ${tone}`}
            >
              {/* font-semibold (was font-medium), 2026-11-22: answer selections heavier.
                  font-serif is already the bold face, so the English options are unchanged. */}
              <Text className={`text-lg text-stone-900 ${step.promptLang === 'english' ? 'font-serif' : 'font-semibold'}`}>
                {opt}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

// ── comprehension — MOVED 2026-11-21 to its own file: ComprehensionStep.jsx ──
// (imported at the top of this file; the switch above still routes to it).
// Your code was moved verbatim, nothing changed. Build Stages 2–4 in that file.


























// ── build / match — 🚧 STUBS, yours to build ─────────────────────────────────
//
// Learners never see these (the runner filters out types not in
// IMPLEMENTED_TYPES unless you are an admin). Admins see this card, so the
// lesson can be walked end to end before the exercise exists.
//
// To build one: write a component that follows the contract at the top of this
// file, add a `case` for it, and add its type to IMPLEMENTED_TYPES. Guide:
// notes/2026-11-19-vocab-practice-skeleton.md → "Your turn: the build step".
const BUILD_TEXT = {
  'hmong-hmong': 'Hear the Hmong, rebuild it in Hmong',
  'hmong-english': 'Hear the Hmong, build the English',
  'english-hmong': 'Read the English, build the Hmong',
}

function StubStep({ step, onResult, what }) {
  const [done, setDone] = useState(false)
  return (
    <View className="rounded-md border-2 border-dashed border-clay-600/40 bg-cream-50 p-5">
      <Text className="text-xs uppercase tracking-wider text-clay-700 mb-1">🚧 {step.type} · not built yet</Text>
      <Text className="font-serif text-xl text-stone-900 mb-2">{what}</Text>
      {step.hmong ? <Text className="text-stone-700 mb-1">{step.hmong}</Text> : null}
      {step.english ? <Text className="text-stone-500 mb-3">{step.english}</Text> : null}
      {step.pairs ? (
        <Text className="text-stone-700 mb-3">{step.pairs.map((p) => `${p.hmong} = ${p.english}`).join('  ·  ')}</Text>
      ) : null}
      <Text className="text-xs text-stone-500 mb-3">Admins only. Learners skip this step until it is built.</Text>
      {!done && (
        <Button variant="ghost" onPress={() => { setDone(true); onResult(null) }}>
          Skip for now
        </Button>
      )}
    </View>
  )
}
