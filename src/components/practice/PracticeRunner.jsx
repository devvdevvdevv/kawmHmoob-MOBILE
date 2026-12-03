import { useMemo, useState, useCallback, useEffect, useRef } from 'react'
import { View, Text } from 'react-native'
import Animated, { SlideInRight } from 'react-native-reanimated'
import Button from '../ui/Button.jsx'
import { PracticeStep, isImplemented } from './PracticeSteps.jsx'
import { answerFor, sheetClearance } from './FeedbackSheet.jsx' // was: { answerFor, SHEET_CLEARANCE }
import { useProgress } from '../../hooks/useProgress.js'
import { usePracticeProgress } from '../../lib/practiceProgress.js'
import { practiceStepKey } from '../../data/vocabPractice.js'

// THE PRACTICE RUNNER — walks one lesson, one step at a time. Added 2026-11-19.
//
// ── What it owns (and the steps don't) ──────────────────────────────────────
//   • the QUEUE: which step is on screen, what comes next
//   • the RETRY rule: a step answered wrong goes back on the end of the queue,
//     ONCE. The learner meets it again before the lesson ends. That is the
//     plan's "incorrect responses trigger corrections / repetitions" at its
//     simplest. (Spaced repetition across days comes later and will read the
//     same per-word log.)
//   • TRACKING: every judged answer is logged per word (practiceProgress.js),
//     and every finished step is saved to ProgressContext (XP + resume data)
//   • the feedback bar + Continue button
//
// ── Why a pager and not the chat-style scroll Conversations uses ────────────
// A quiz you can scroll back through is a quiz with the answers showing. The
// old LessonRunner.jsx kept the pager for exactly this ("a quiz where seeing
// previous answers would be cheating").
//
// 🧭 Learning note: `queue` is state because it can GROW (retries). `index`
// points into it. Everything else (current step, progress %) is DERIVED from
// those two on each render, never stored. Storing derived values is how two
// pieces of state end up disagreeing.

/**
 * @param lesson    { id, title, steps }
 * @param admin     true → also show steps whose type is not built yet (stubs)
 * @param onStepIndex(n)  reports position, so the screen can guard "leave?"
 * @param onFinish({ correct, judged, missed })  after the last Continue
 * @param onFeedback(state | null)  OPTIONAL. Given → the runner does NOT draw its
 *        own feedback bar + Continue; it hands { step, result, last, onContinue }
 *        up, and the screen shows it in <FeedbackSheet> at the bottom of the
 *        screen (2026-11-22). null = nothing answered yet → hide the sheet.
 *        Not given → the old inline bar + Continue button, unchanged.
 */
export default function PracticeRunner({ lesson, admin = false, onStepIndex, onFinish, onFeedback }) {
  const { markStepComplete, markLessonComplete } = useProgress()
  const { record } = usePracticeProgress()

  // Learners only get step types that work. Admins get everything, stubs too.
  const initial = useMemo(
    // Was: admin || IMPLEMENTED_TYPES.includes(s.type). isImplemented also lets through
    // the one built `build` direction, hmong-english (2026-11-22).
    // + RANDOM LESSONS — 2026-11-25 (author: a final tone lesson "that is randomized and uses
    // everything, so learners have to use their unexpected knowledge"). A lesson can set:
    //   shuffle: true   the steps after the opening concept card(s) come in a NEW random
    //                   order every time the lesson starts (a restart remounts, so it reshuffles)
    //   sample: N       …and only N of them, drawn at random from the whole pool
    // Lessons without these behave exactly as before.
    () => {
      const usable = lesson.steps.filter((s) => admin || isImplemented(s))
      if (!lesson.shuffle) return usable
      const lead = []
      let i = 0
      while (i < usable.length && usable[i].type === 'concept') lead.push(usable[i++])
      const rest = usable.slice(i)
      for (let k = rest.length - 1; k > 0; k--) {
        const j = Math.floor(Math.random() * (k + 1))
        ;[rest[k], rest[j]] = [rest[j], rest[k]]
      }
      return [...lead, ...(lesson.sample ? rest.slice(0, lesson.sample) : rest)]
    },
    [lesson, admin]
  )
  const [queue, setQueue] = useState(initial)
  const [index, setIndex] = useState(0)
  // undefined = not answered yet; true / false / null = answered (see the
  // contract in PracticeSteps.jsx).
  const [result, setResult] = useState(undefined)
  // `detail` — 2026-11-22: an OPTIONAL second argument to onResult, e.g. { built: 'ud' } from
  // a vowel + tone build, so the sheet can play what they built next to the answer. Steps
  // that don't send one are unchanged (detail stays null).
  const [detail, setDetail] = useState(null)
  // + `fails` (2026-11-25): EVERY miss in this run, per item, retries included, with the step
  // that was missed, so the finish screen can say "you struggled with ag, as" and offer to
  // add them to the practice pool. { [item]: { count, label, group, step } }
  const [tally, setTally] = useState({ correct: 0, judged: 0, missed: [], fails: {} })

  const step = queue[index]
  const last = index >= queue.length - 1
  const answered = result !== undefined

  // useCallback so the function's identity is stable across renders: a step's
  // effect that depends on it would otherwise re-run on every render.
  const handleResult = useCallback(
    (value, extra = null) => {
      setResult((prev) => (prev === undefined ? value : prev)) // first answer wins
      if (extra) setDetail((prev) => prev ?? extra) // same rule for the detail (2026-11-22)
      if (typeof value !== 'boolean' || !step) return

      record(step.item, value)
      // First-try score only: a retry that comes right doesn't erase the miss.
      if (!step.retry) {
        setTally((t) => ({
          ...t,
          correct: t.correct + (value ? 1 : 0),
          judged: t.judged + 1,
          missed: value ? t.missed : [...t.missed, step.item],
        }))
      }
      // Every miss, first try or not (2026-11-25, the struggle log). See logFail.
      if (value === false && step.item) setTally((t) => ({ ...t, fails: logFail(t.fails, step) }))
      // ⚠️ REPEAT UNTIL RIGHT — 2026-11-22 (author: "if a user fails a step, we continue to
      // repeat the step until they complete it, of course randomized with other steps they
      // didn't complete; if it's just one, add a random redo step to it so there is variation
      // until the original missed step is completed").
      //   • EVERY wrong answer (not just the first) puts a fresh copy of the step back in.
      //   • It goes to a RANDOM spot among the steps still to come, never straight next, so
      //     misses mix with each other and with unseen steps.
      //   • Nothing left after this one? Then a random OTHER graded step from the lesson goes
      //     in first (a "redo", for variety), then the missed one.
      // Copies get unique ids (~retry1, ~retry2…, ~redoN) so each one mounts fresh. All are
      // `retry: true`, so only the FIRST try counts toward the score.
      // Was: wrong the first time only → one copy appended at the end:
      //   if (value === false && !step.retry) setQueue((q) => [...q, { ...step, id: `${step.id}~retry`, retry: true }])
      if (value === false) {
        const base = baseStepId(step.id)
        setQueue((q) => {
          const n = q.filter((s) => baseStepId(s.id) === base).length
          const again = { ...step, id: `${base}~retry${n}`, retry: true, redo: false }
          const after = q.length - (index + 1) // steps still to come
          if (after > 0) {
            const pos = index + 2 + Math.floor(Math.random() * after) // [index+2, q.length]
            return [...q.slice(0, pos), again, ...q.slice(pos)]
          }
          // A graded, BUILT step that isn't this one (admins' stub steps never become redos).
          const pool = initial.filter((s) => s.type !== 'concept' && isImplemented(s) && baseStepId(s.id) !== base)
          if (pool.length === 0) return [...q, again]
          const pick = pool[Math.floor(Math.random() * pool.length)]
          const redo = { ...pick, id: `${pick.id}~redo${q.length}`, retry: true, redo: true }
          return [...q, redo, again]
        })
      }
    },
    [step, record, index, initial]
  )

  // ── Hand the feedback up to the screen's sheet (2026-11-22) ──────────────
  // `next` is re-created every render (it reads index, queue, tally), so the
  // sheet gets a stable wrapper that always calls the LATEST one via a ref.
  // Handing up `next` itself would freeze a stale copy inside the sheet.
  const external = typeof onFeedback === 'function'
  const nextRef = useRef(null)
  useEffect(() => {
    if (!external) return
    // + detail (2026-11-22). Was: { step, result, last, onContinue }
    onFeedback(answered && step ? { step, result, detail, last, onContinue: () => nextRef.current?.() } : null)
  }, [external, onFeedback, answered, step, result, detail, last])

  if (!step) {
    return (
      <View className="rounded-md border-2 border-dashed border-cream-300 p-6">
        <Text className="text-stone-600 text-center">This lesson has no steps yet.</Text>
      </View>
    )
  }

  const next = () => {
    // Save the ORIGINAL step as done (retries share its key, and
    // markStepComplete ignores ids it has already seen, so no double XP).
    const baseId = baseStepId(step.id) // was step.id.replace(/~retry$/, '') (one retry only)
    markStepComplete(practiceStepKey(lesson.id, baseId), { lessonId: lesson.id })
    if (last) {
      markLessonComplete(lesson.id)
      onFinish?.(tally)
      return
    }
    setResult(undefined)
    setDetail(null)
    setIndex((n) => n + 1)
    onStepIndex?.(index + 1)
  }
  nextRef.current = next // the sheet's Continue calls this (see the effect above)

  return (
    <View>
      {/* Progress: how far through the queue, which grows if you miss things. */}
      <View className="h-2 rounded-full bg-cream-200 mb-5 overflow-hidden">
        <View className="h-full bg-clay-600" style={{ width: `${((index + (answered ? 1 : 0)) / queue.length) * 100}%` }} />
      </View>

      {/* !step.redo (2026-11-22): a variety redo wasn't missed, so it isn't "one more time". */}
      {/* ⚠️ CLEARER — 2026-11-23 (author: "if the user is on one-more-time, add better UI to
          let them know this is a redo"). A solid pill with ↻ and the attempt number (from the
          copy's ~retryN id: retry1 = try 2), and one line saying why it's back. Compact on
          purpose: a cue, not a banner.
          Was: <Text className="text-xs uppercase tracking-wider text-clay-700 mb-2">One more time</Text> */}
      {step.retry && !step.redo && (
        <View className="mb-3">
          <View className="flex-row items-center self-start gap-2 rounded-full bg-clay-600 px-3 py-1.5">
            <Text className="text-base font-bold text-cream-50">↻</Text>
            <Text className="text-sm font-bold text-cream-50">One more time</Text>
            <Text className="text-xs font-semibold text-cream-100">· Try {attemptNumber(step.id)}</Text>
          </View>
          <Text className="text-sm font-medium text-stone-700 mt-1.5">
            You missed this one earlier. Listen again and take your time.
          </Text>
        </View>
      )}

      {/* SLIDE-IN — 2026-11-22 (author: "each of the panels swipe"). Each new
          step slides in from the right, Duolingo-style. key={step.id} makes this a
          NEW Animated.View per step (retries too: their id ends in ~retry), and a
          new view plays `entering` when it mounts. Entering only, no `exiting`:
          the old and new panels would sit stacked in this column for the length
          of the animation and the page would jump. To flip the direction, swap
          in SlideInLeft. Was: <PracticeStep step={step} onResult={handleResult} /> */}
      <Animated.View key={step.id} entering={SlideInRight.duration(260)}>
        <PracticeStep step={step} onResult={handleResult} />
      </Animated.View>

      {external ? (
        // The sheet covers the bottom of the screen once answered; this spacer
        // lets the learner scroll the step's last lines (e.g. the word list)
        // up above it.
        // Was height: 200; follows the sheet's lift now (2026-11-22).
        // sheetClearance (2026-11-22): taller for sentence steps, whose sheet now holds the
        // translation and the word list. Was: height: SHEET_CLEARANCE for every step.
        answered ? <View style={{ height: sheetClearance(step) }} /> : null
      ) : (
        <>
          {/* Inline mode (no onFeedback): the original bar + button. */}
          {answered && <Feedback step={step} result={result} />}
          <View className="mt-5">
            <Button size="lg" onPress={next} disabled={!answered}>
              {last ? 'Finish' : 'Continue'}
            </Button>
          </View>
        </>
      )}
    </View>
  )
}

// ── The struggle log — 2026-11-25 (author: "keep track of everything a user struggled on;
// if a user fails a part more than twice in a related group, e.g. ag, as, log that at the
// lesson complete … and ask if they want to add it to the dedicated practice pool") ──
// A step's `item` prefix says which group it belongs to.
const GROUPS = {
  tone: 'tones', syl: 'tones', cons: 'consonants', vowel: 'vowels',
  word: 'words', pron: 'pronouns', sent: 'sentences',
}
export const GROUP_LABEL = {
  tones: 'Tones', consonants: 'Consonants', vowels: 'Vowels', words: 'Words',
  pronouns: 'Pronouns', sentences: 'Sentences', other: 'Other',
}
const groupOfItem = (item) => GROUPS[String(item).split('-')[0]] || 'other'
/** What the learner reads for a missed step: the syllable / letters / word, else the answer. */
const labelOfStep = (s) => {
  if (s.type === 'pick' && s.promptLang === 'audio') return String(s.answer).split(' ')[0] // "ag  (mid-falling…)" → "ag"
  return s.letters || s.hmong || s.answer || s.item
}
function logFail(fails, step) {
  const prev = fails[step.item]
  // Keep a clean copy of the ORIGINAL step (no retry flags), for the practice pool.
  const clean = { ...step, id: baseStepId(step.id) }
  delete clean.retry
  delete clean.redo
  return {
    ...fails,
    [step.item]: {
      count: (prev?.count || 0) + 1,
      label: labelOfStep(step),
      group: groupOfItem(step.item),
      step: prev?.step || clean,
    },
  }
}

/**
 * The groups a learner struggled with in one run: a group's misses added up are MORE THAN
 * TWICE (3+). Returns [{ group, label, total, items: [{ item, label, count, step }] }].
 */
export function struggleGroups(fails = {}, threshold = 2) {
  const byGroup = {}
  for (const [item, f] of Object.entries(fails)) {
    ;(byGroup[f.group] ||= []).push({ item, ...f })
  }
  return Object.entries(byGroup)
    .map(([group, items]) => ({ group, label: GROUP_LABEL[group] || group, total: items.reduce((n, x) => n + x.count, 0), items: items.sort((a, b) => b.count - a.count) }))
    .filter((g) => g.total > threshold)
    .sort((a, b) => b.total - a.total)
}

/** Which try a retry copy is: ~retry1 → 2, ~retry2 → 3 (2026-11-23). */
function attemptNumber(id) {
  const n = Number(String(id).match(/~retry(\d+)$/)?.[1])
  return Number.isFinite(n) && n > 0 ? n + 1 : 2
}

/** A step's original id, without any ~retryN / ~redoN copy suffix (2026-11-22). */
function baseStepId(id) {
  return String(id).replace(/~(retry|redo)\d*$/, '')
}

// The bar under a judged step. Nothing for null (concept cards, skips).
function Feedback({ step, result }) {
  if (result === null) return null
  if (result) {
    return (
      <View className="rounded-md bg-emerald-100 px-4 py-3 mt-4">
        <Text className="font-serif text-lg text-emerald-900">Correct!</Text>
      </View>
    )
  }
  const answer = answerFor(step)
  return (
    <View className="rounded-md bg-red-100 px-4 py-3 mt-4">
      <Text className="font-serif text-lg text-red-900">Not quite</Text>
      {answer ? <Text className="text-base text-red-900 mt-0.5">Answer: {answer}</Text> : null}
      {/* red-700: red-800 isn't defined in the theme (fixed 2026-11-22). */}
      {/* Every miss comes back now (2026-11-22). Was: {!step.retry && …} (first miss only) */}
      <Text className="text-sm text-red-700 mt-1">We&apos;ll come back to this one.</Text>
    </View>
  )
}
