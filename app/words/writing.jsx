import { useState } from 'react'
import { View, Text, Pressable, TextInput } from 'react-native'
import { Link } from 'expo-router'
import TabScreen from '../../src/components/TabScreen.jsx'
import Breadcrumbs from '../../src/components/common/Breadcrumbs.jsx'
import PaywallGate from '../../src/components/common/PaywallGate.jsx'
import AdminGate from '../../src/components/common/AdminGate.jsx' // admin-only, 2026-12-06
import Button from '../../src/components/ui/Button.jsx'
import Eyebrow from '../../src/components/ui/Eyebrow.jsx'
import Icon from '../../src/components/ui/Icon.jsx'
import { useStruggleLog } from '../../src/lib/struggleLog.js'
import { checkSpelling, checkGrammar } from '../../src/lib/writingCheck.js'
import { WRITING_PROMPTS } from '../../src/data/writingPrompts.js'

// GUIDED FREESTYLE WRITING — /words/writing (2026-12-06).
//
// Level 2 of the writing scaffolding (notes/2026-11-27-writing-vision.md): a prompt, a word bank
// to help, and the learner TYPES their own Hmong. Check shows spelling (possible syllables) and
// the settled grammar rulings; then a model answer and a self-check. Built by Claude at the
// author's request ("Write it for me now", releasing soon). The build-it-yourself version of the
// same plan is learning/feature-logic/guided-freestyle-writing-guide.md.
//
// HOW ONE PROMPT GOES
//   1. read the prompt, type (or tap word bank words in), press Check
//   2. see spelling tiles + any grammar issues (each links to its lesson)
//   3. see "One way to say it" + a 3-line rubric, mark yourself, press Next
// The box stays editable after Check, so the learner can fix it and Check again: the vision
// note's "revise and improve" loop, in its smallest form.
//
// ⚠️ PRO — the free tier is the first seven path units only (ruling 2026-09-28), so a new
// practice mode is Pro. TO MAKE IT FREE: drop the <PaywallGate> wrapper in the default export.
//
// ⚠️ "NO PROBLEMS FOUND", NEVER "CORRECT". The checks can't see everything (spelling only knows
// POSSIBLE syllables until HMN-LEX-01 is annotated, and grammar only knows the settled rulings).
// The model answer + the learner's own judgement is the verdict, the same honesty as Speak.

const CARD = 'rounded-md bg-cream-50'
// The tile border, same as CompareRows / the builder's chips. A static object: never a style
// function (NativeWind drops those on native).
const TILE = { borderWidth: 2, borderBottomWidth: 5 }
const BOX = { minHeight: 96 }

const CRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'Words', to: '/words' },
  { label: 'Sentence builder', to: '/words/sentences' },
  { label: 'Write your own' },
]

// The self-check row: copied in shape from the Speak module's "How did that sound?" row
// (src/components/speak/LessonSteps.jsx). NOT added up into a score, for the same reason Speak
// gives: a number people give themselves gets gamed.
const SELF_CHECK = [
  ['got-it', 'Got it'],
  ['close', 'Close'],
  ['not-yet', 'Not yet'],
]

// ⚠️ ADMIN ONLY — 2026-12-06 (author: "comment out the sentence writer for non-admin").
// Gated on the ROUTE as well as the hub card (memory: gate the card AND the route), so typing
// /words/writing doesn't get a learner in either. `isAdmin(user)`, not __DEV__, so the author can
// try it on a real device in a release build.
// TO SHIP TO LEARNERS: remove the <AdminGate> wrapper here, and the `admin &&` on the hub card
// in app/words/sentences/index.jsx. (The PaywallGate inside then makes it Pro.)
export default function WritingScreen() {
  return (
    <AdminGate>
      <TabScreen>
        <Breadcrumbs items={CRUMBS} />
        <PaywallGate tier="pro" contentLabel="Writing your own sentences is part of KawmHmong Pro">
          <Writing />
        </PaywallGate>
      </TabScreen>
    </AdminGate>
  )
}

function Writing() {
  const struggleLog = useStruggleLog()
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  // null until Check; then { spelling, issues }. Recomputed on every Check (they can revise).
  const [result, setResult] = useState(null)
  // Only the FIRST Check of a prompt goes into the struggle log, so checking again after a fix
  // doesn't count the same mistake twice.
  const [logged, setLogged] = useState(false)
  const [self, setSelf] = useState(null)
  const [written, setWritten] = useState(0)

  const prompt = WRITING_PROMPTS[index]
  const done = index >= WRITING_PROMPTS.length

  // Tapping a word bank word adds it to the end of the box, with a space if needed.
  const addWord = (word) => setText((t) => (t.trim() ? `${t.trimEnd()} ${word}` : word))

  const check = () => {
    const spelling = checkSpelling(text)
    const issues = checkGrammar(text, prompt)
    setResult({ spelling, issues })
    if (!logged) {
      issues.forEach((i) => struggleLog.record(i))
      setLogged(true)
    }
  }

  const next = () => {
    setWritten((n) => n + 1)
    setIndex((i) => i + 1)
    setText('')
    setResult(null)
    setLogged(false)
    setSelf(null)
  }

  const restart = () => {
    setIndex(0)
    setWritten(0)
    setText('')
    setResult(null)
    setLogged(false)
    setSelf(null)
  }

  // ── Finished every prompt ──
  if (done) {
    return (
      <View className={`${CARD} shadow-warm p-6 items-center`}>
        <Eyebrow tone="accent" className="mb-2">Done</Eyebrow>
        <Text className="font-serif text-3xl text-stone-900 mb-2 text-center">
          You wrote {written} sentence{written === 1 ? '' : 's'}
        </Text>
        <Text className="text-sm font-medium text-stone-700 mb-6 text-center">
          Any grammar you tripped on is saved under “Mistakes you make most” on the sentence builder.
        </Text>
        <View className="flex-row flex-wrap gap-3 justify-center">
          <Button onPress={restart}>Write them again</Button>
          <Link href="/words/sentences" asChild>
            <Button variant="secondary">Back to the sentence builder</Button>
          </Link>
        </View>
      </View>
    )
  }

  const misspelled = result ? result.spelling.filter((s) => !s.ok).length : 0
  const clean = result && misspelled === 0 && result.issues.length === 0

  return (
    <View>
      <View className="mb-4">
        <Text className="font-serif text-3xl text-stone-900 mb-1">Write your own</Text>
        <Text className="text-sm font-medium text-stone-700">
          Say it in Hmong, in your own words. The words below are there to help, not required.
        </Text>
      </View>

      {/* ── The prompt, the word bank, the box ── */}
      <View className={`${CARD} shadow-warm p-5 mb-4`}>
        <Eyebrow className="mb-2">
          Prompt {index + 1} of {WRITING_PROMPTS.length}
        </Eyebrow>
        <Text className="font-serif text-2xl text-stone-900 mb-4">{prompt.prompt}</Text>

        <View className="flex-row flex-wrap gap-2 mb-4">
          {prompt.wordBank.map((word) => (
            <Pressable
              key={word}
              onPress={() => addWord(word)}
              accessibilityRole="button"
              accessibilityLabel={`Add ${word}`}
              className="rounded-md bg-cream-100 border border-cream-300 px-3 py-2 active:bg-cream-200"
            >
              <Text className="text-base font-semibold text-stone-800">{word}</Text>
            </Pressable>
          ))}
        </View>

        {/* ⚠️ autoCorrect / spellCheck / autoCapitalize OFF: a phone's English keyboard "fixes"
            Hmong into English words, and the checker would then flag a change the learner never
            typed. */}
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          textAlignVertical="top"
          autoCorrect={false}
          spellCheck={false}
          autoCapitalize="none"
          placeholder="Type your sentence…"
          accessibilityLabel="Your Hmong sentence"
          style={BOX}
          className="w-full rounded border border-cream-300 bg-cream-50 px-3 py-2.5 text-lg text-stone-900 mb-4"
        />

        <Button onPress={check} disabled={!text.trim()} size="lg">
          {result ? 'Check again' : 'Check'}
        </Button>
      </View>

      {result && (
        <>
          {/* ── What the checks found ── */}
          <View className={`${CARD} shadow-warm p-5 mb-4`}>
            <Eyebrow className="mb-2">Spelling · possible Hmong syllables</Eyebrow>
            <View className="flex-row flex-wrap gap-2 mb-2">
              {result.spelling.map((s, i) => (
                <View
                  key={i}
                  style={TILE}
                  className={s.ok
                    ? 'rounded-xl px-3 py-1.5 bg-emerald-50 border-emerald-500'
                    : 'rounded-xl px-3 py-1.5 bg-red-50 border-red-500'}
                >
                  <Text className={s.ok ? 'text-base font-semibold text-emerald-800' : 'text-base font-semibold text-red-700'}>
                    {s.ok ? '' : '✗ '}{s.word}
                  </Text>
                </View>
              ))}
            </View>
            {misspelled > 0 && (
              <Text className="text-sm font-medium text-stone-700 mb-2">
                {misspelled === 1 ? 'This isn’t' : 'These aren’t'} a possible Hmong syllable. Check the letters,
                and remember the last letter is the tone.
              </Text>
            )}

            {result.issues.length > 0 && (
              <View className="mt-3">
                <Eyebrow className="mb-2">Grammar</Eyebrow>
                <View className="gap-3">
                  {result.issues.map((issue) => (
                    <View key={issue.id} className="rounded-md bg-cream-100 p-4">
                      <Text className="text-base font-semibold text-stone-900 mb-1">{issue.title}</Text>
                      <Text className="text-sm font-medium text-stone-700 leading-snug mb-2">{issue.body}</Text>
                      <Link href={issue.lessonHref} asChild>
                        <Pressable
                          accessibilityRole="link"
                          accessibilityLabel={`Open the ${issue.lessonLabel}`}
                          className="flex-row items-center gap-1 self-start"
                        >
                          <Text className="text-sm font-semibold text-clay-700">{issue.lessonLabel}</Text>
                          <Icon name="arrowRight" size={14} tone="accent" />
                        </Pressable>
                      </Link>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {clean && (
              <Text className="text-sm font-medium text-stone-700 mt-1">
                No spelling or grammar problems found. Now compare it with the sentence below.
              </Text>
            )}
          </View>

          {/* ── Model answer + self-check ── */}
          <View className={`${CARD} shadow-warm p-5 mb-6`}>
            <Eyebrow tone="accent" className="mb-2">One way to say it</Eyebrow>
            {prompt.modelAnswers.map((m) => (
              <Text key={m} className="font-serif text-2xl text-stone-900 mb-1">{m}</Text>
            ))}

            <View className="mt-3 mb-4 gap-1">
              <Text className="text-sm font-medium text-stone-700">Compare yours:</Text>
              <Text className="text-sm font-medium text-stone-700">1. Does it mean the same thing?</Text>
              <Text className="text-sm font-medium text-stone-700">2. Are the words in the same order?</Text>
              <Text className="text-sm font-medium text-stone-700">3. Is the last letter of each word (the tone) the same?</Text>
            </View>

            <Text className="text-xs uppercase tracking-wider text-stone-500 mb-2">How close was yours?</Text>
            <View className="flex-row flex-wrap gap-2 mb-5">
              {SELF_CHECK.map(([value, label]) => (
                <Pressable
                  key={value}
                  onPress={() => setSelf(value)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: self === value }}
                  className={`px-3 py-2 rounded-md border ${
                    self === value ? 'bg-clay-600 border-clay-600' : 'bg-cream-100 border-cream-200'
                  }`}
                >
                  <Text className={`text-sm font-semibold ${self === value ? 'text-cream-50' : 'text-stone-700'}`}>
                    {label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Button onPress={next} size="lg">
              {index + 1 < WRITING_PROMPTS.length ? 'Next' : 'Finish'}
            </Button>
          </View>
        </>
      )}
    </View>
  )
}
