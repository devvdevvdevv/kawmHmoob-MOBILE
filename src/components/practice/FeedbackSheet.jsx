import { View, Text, ScrollView } from 'react-native'
import SentenceWords from '../common/SentenceWords.jsx'
import Translation from './Translation.jsx'
import AudioButton from '../common/AudioButton.jsx' // the side-by-side compare (2026-11-22)
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import Button from '../ui/Button.jsx'
import { TAB_BAR_HEIGHT } from '../GlobalTabBar.jsx'

// THE FEEDBACK SHEET — "Correct!" / "Not quite" + Continue, rising from the
// bottom of the screen. Added 2026-11-22 (author: "the not quite / correct +
// continue sign … an external modal that appears from the bottom of the screen
// and pops up"). Guide: learning/feature-logic/feedback-sheet-guide.md
//
// ── Where it lives, and why there ───────────────────────────────────────────
// Rendered by the SCREEN (app/practice/[lessonId].jsx), as a sibling of
// <TabScreen>, NOT inside the runner. The runner sits inside TabScreen's
// ScrollView, and anything absolutely positioned inside a ScrollView scrolls
// away with the content. Out here, `bottom: 0` means the bottom of the screen.
// The runner hands its state up through `onFeedback` (see PracticeRunner.jsx).
//
// ── Why not a React Native <Modal> ──────────────────────────────────────────
// 1. On this build a Modal's buttons render under the system nav bar
//    (LessonCompleteModal.jsx and PageInfoModal.jsx avoid it for this reason).
// 2. A Modal blocks the whole screen. This sheet has NO backdrop, so the
//    learner can still scroll and open "Words in this sentence" behind it.
//
// ⚠️ style, never className, on the Animated.View: NativeWind does not process
// className on Animated components (learning/concepts/nativewind-classname-on-third-party.md).
// The plain Views inside take className as usual.

// How far above the tab bar the sheet sits (2026-11-22). 0 = resting on the bar, solid
// (the author's last call). Was 28 for the short-lived floating version.
const LIFT = 0
// How much scroll room the runner leaves under a step so its last lines can come up
// above the sheet: the sheet's own height (~200) plus the lift.
export const SHEET_CLEARANCE = 200 + LIFT

// ── Sentence steps carry more — 2026-11-22 (author: "are we able to put the correctness
// and words in this sentence directly within the correct! or incorrect modal? also, can
// we increase it so it's higher up?"). For a comprehension step (build the Hmong) or a
// translate step (build the English) the sheet also shows the sentence in the other
// language and "Words in this sentence", open, so it rises much higher. Those two used to
// sit in the step card where Check was (§10w); the card now only hides Check.
// The word list scrolls inside the sheet past WORDS_MAX_HEIGHT, so a long sentence can't
// push Continue off the screen.
const WORDS_MAX_HEIGHT = 230
const SENTENCE_SHEET_EXTRA = 340 // ≈ translation row + the open list, for the runner's spacer

export function isSentenceStep(step) {
  // Not the consonant letter review (step.letters): its "sentence" is one consonant, and a
  // word list of single letters would be dictionary noise (2026-11-22).
  if (step?.letters) return false
  return step?.type === 'comprehension' || (step?.type === 'build' && step?.direction === 'hmong-english')
}

// ── Side-by-side compare — 2026-11-22 (author: "if someone builds ud instead of uv … the
// incorrect modal shows side by side so the user can hear the differences … the same logic
// would apply if they got it correct"). For a step with `compare: { answer, trap }` (the
// vowel + tone builds in vowelTonePractice.js):
//   wrong → the answer next to WHAT THEY BUILT (when it's the trap syllable, which has a
//           recording; any other build, e.g. letters out of order, shows the trap instead)
//   right → the answer next to the trap, so they still hear the difference they just made
const COMPARE_EXTRA = 150

/** The runner's scroll room under an answered step: taller when the sheet holds more. */
export function sheetClearance(step) {
  // + word builds' answer card (2026-11-22)
  return SHEET_CLEARANCE + (isSentenceStep(step) ? SENTENCE_SHEET_EXTRA : 0) + (step?.compare ? COMPARE_EXTRA : 0) + (step?.type === 'wordbuild' ? 130 : 0)
}

function CompareCard({ label, side, tone }) {
  // Full class strings per tone, so NativeWind sees them.
  const box = tone === 'answer' ? 'border-emerald-500 bg-emerald-50' : tone === 'wrong' ? 'border-red-500 bg-red-50' : 'border-stone-300 bg-cream-50'
  return (
    // 2026-12-07: rounded-xl → rounded-md, the card corner (check-theme). Was rounded-xl.
    <View className={`flex-1 rounded-md border-2 p-3 items-center ${box}`}>
      <Text className="text-xs uppercase tracking-wider text-stone-600 mb-1">{label}</Text>
      <Text className="font-serif text-3xl text-stone-900">{side.text}</Text>
      <Text className="text-sm font-medium text-stone-700 mb-2">{side.tone}</Text>
      <AudioButton audioSrc={side.audio} wordId={`compare-${side.text}`} size="lg" />
    </View>
  )
}

function ComparePair({ step, result, detail }) {
  const { answer, trap } = step.compare
  if (result === true) {
    return (
      <View className="flex-row gap-3 mt-3">
        <CompareCard label="You built" side={answer} tone="answer" />
        <CompareCard label="Not this one" side={trap} tone="neutral" />
      </View>
    )
  }
  const builtTrap = detail?.built === trap.text
  return (
    <View className="flex-row gap-3 mt-3">
      <CompareCard label="Answer" side={answer} tone="answer" />
      {builtTrap
        ? <CompareCard label="You built" side={trap} tone="wrong" />
        : <CompareCard label={detail?.built ? `You built ${detail.built}; compare` : 'Compare'} side={trap} tone="wrong" />}
    </View>
  )
}

const cleanWord = (w) => w.replace(/^["“‘(]+|[.,!?;:"”’)]+$/g, '')

/** What "Answer:" shows for a wrong step. */
// + the English for the translate step (2026-11-22): its answer IS the English; it used to
// show the Hmong, which was on screen the whole time.
export function answerFor(step) {
  if (step.letters) return step.letters // consonant letter review (2026-11-22)
  if (step.type === 'pick') return step.answer
  if (step.type === 'build' && step.direction === 'hmong-english') return step.english
  return step.hmong
}

// One look per outcome. Full class names written out, so NativeWind sees them.
const PANEL = {
  correct: 'bg-emerald-100 border-emerald-200',
  wrong: 'bg-red-100 border-red-200',
  neutral: 'bg-cream-50 border-cream-200', // concept cards, skips: nothing to grade
}

/**
 * @param feedback  null → hidden. Otherwise { step, result, last, onContinue }
 *                  result: true (right) · false (wrong) · null (nothing graded)
 */
export default function FeedbackSheet({ feedback }) {
  const insets = useSafeAreaInsets()
  if (!feedback) return null

  const { step, result, detail, last, onContinue } = feedback // + detail, 2026-11-22
  const tone = result === true ? 'correct' : result === false ? 'wrong' : 'neutral'
  // A compare step shows the answer in its cards, so no "Answer:" line (2026-11-22).
  // A word build shows its own card with the answer, so no "Answer:" line either (2026-11-22).
  const answer = tone === 'wrong' && !step.compare && step.type !== 'wordbuild' ? answerFor(step) : null

  return (
    <Animated.View
      // key = a NEW sheet per step, so each answer slides up fresh (and the
      // previous one slides down first, via `exiting`).
      key={step.id}
      entering={SlideInDown.duration(240)}
      exiting={SlideOutDown.duration(180)}
      // ⚠️ SITS ON TOP OF THE TAB BAR, not at the screen's edge — 2026-11-22
      // (author: "push the correct module a bit up … right now can't see
      // anything"). GlobalTabBar floats over the bottom of every screen and is
      // drawn later at the root, so a sheet at `bottom: 0` slid up BEHIND it.
      // The bar is TAB_BAR_HEIGHT + max(inset, 8) tall (GlobalTabBar.jsx), so
      // the sheet starts exactly there. Was: bottom: 0, plus the inset as padding.
      // ⚠️ LIFTED, AND A FLOATING CARD — 2026-11-22, later (author: "for the vocab
      // drills, make the continue buttons higher up on the screen"). It now floats LIFT
      // px above the tab bar, inset from both sides with rounded corners, instead of
      // sitting flush on the bar's edge. Raise LIFT to move it higher still. The runner's
      // spacer grows to match (SHEET_CLEARANCE, exported below).
      // Was: left: 0, right: 0, bottom: TAB_BAR_HEIGHT + max(inset, 8), and a full-width
      // panel ('border-t-2 border-b-2 px-5 pt-4 pb-4').
      // ⚠️ SOLID, NOT FLOATING — 2026-11-22, later still (author: "I want it so that the
      // continue modal appears cohesive and solid not floating"). Full width again,
      // sitting directly ON the tab bar (LIFT is 0), with rounded TOP corners only and a
      // top border, so it reads as one panel rising out of the bottom of the screen
      // rather than a card hovering over it. A bit more padding gives Continue room.
      // Was (the floating version): left/right 12, + LIFT 28, 'rounded-xl border-2 shadow-warm px-5 pt-4 pb-4'.
      style={{
        position: 'absolute', left: 0, right: 0,
        bottom: TAB_BAR_HEIGHT + Math.max(insets.bottom, 8) + LIFT,
        zIndex: 50, elevation: 50,
      }}
    >
      <View className={`rounded-t-2xl border-t-2 px-5 pt-5 pb-5 ${PANEL[tone]}`}>
        {/* Same max width as TabScreen's content, so it lines up on tablets. */}
        <View style={{ width: '100%', maxWidth: 672, alignSelf: 'center' }}>
          {tone === 'correct' && <Text className="font-serif text-2xl text-emerald-900">Correct!</Text>}

          {tone === 'wrong' && (
            <>
              <Text className="font-serif text-2xl text-red-900">Not quite</Text>
              {answer ? <Text className="text-base text-red-900 mt-1">Answer: {answer}</Text> : null}
              {/* red-700, not red-800: the theme defines red 50/100/200/500/700/900 only,
                  and an undefined shade renders as no colour (fixed 2026-11-22). */}
              {/* Every miss comes back until it's right (2026-11-22, PracticeRunner). Was:
                  {!step.retry && …}, because a retry used to be the last chance. */}
              <Text className="text-sm text-red-700 mt-1">We&apos;ll come back to this one.</Text>
            </>
          )}

          {/* A built word: how it splits + what it means, right or wrong (2026-11-22). */}
          {step.type === 'wordbuild' && tone !== 'neutral' && (
            <View className="mt-3 rounded-md bg-cream-50 border border-cream-300 px-4 py-3">
              <Text className="font-serif text-3xl text-stone-900">{step.hmong}</Text>
              <Text className="text-base font-semibold text-stone-800 mt-1">{step.breakdown}</Text>
              {step.english ? <Text className="text-sm text-stone-600 mt-0.5">{step.english}</Text> : null}
              {tone === 'wrong' && detail?.built ? (
                <Text className="text-sm text-red-700 mt-1">You built: {detail.built}</Text>
              ) : null}
            </View>
          )}

          {/* Two syllables side by side, each playable (vowel + tone builds only). */}
          {step.compare && tone !== 'neutral' && <ComparePair step={step} result={result} detail={detail} />}

          {/* The sentence's translation + its words (sentence steps only), right or wrong. */}
          {isSentenceStep(step) && (
            <View className="mt-3">
              {step.type === 'comprehension'
                ? <Translation label="In English" text={step.english} />
                : <Translation label="In Hmong" text={step.hmong} />}
              <ScrollView style={{ maxHeight: WORDS_MAX_HEIGHT }} nestedScrollEnabled>
                <SentenceWords
                  tokens={(step.hmong || '').trim().split(/\s+/).map(cleanWord).filter(Boolean)}
                  tone={tone === 'correct' ? 'correct' : 'neutral'}
                  glosses={step.glosses}
                  // CLOSED by default — 2026-11-22 (author: "there is an error with the correct
                  // screen when showing words in a sentence, need it so that it comes in closed").
                  // One tap opens it; the ScrollView around it still caps the open height.
                  // Was: defaultOpen
                />
              </ScrollView>
            </View>
          )}

          <View className={tone === 'neutral' ? '' : 'mt-4'}>
            <Button size="lg" onPress={onContinue}>
              {last ? 'Finish' : 'Continue'}
            </Button>
          </View>
        </View>
      </View>
    </Animated.View>
  )
}
