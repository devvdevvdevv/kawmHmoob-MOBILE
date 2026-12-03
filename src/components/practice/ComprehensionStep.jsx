import { useMemo, useRef, useState } from 'react'
// RN's own Animated + PanResponder for the drag (2026-11-22 rebuild, see DraggableChip).
// Was: gesture-handler (Gesture, GestureDetector, GestureHandlerRootView) + Reanimated.
import { View, Text, Pressable, PanResponder, Animated as RNAnimated } from 'react-native'
import AudioButton from '../common/AudioButton.jsx'
// SentenceWords + Translation: rendered by FeedbackSheet now (2026-11-22). Was imported here:
// import SentenceWords from '../common/SentenceWords.jsx'
// import Translation from './Translation.jsx'
import Button from '../ui/Button.jsx'
import { shuffle, isSentenceCorrect } from '../../lib/sentenceBuilder.js'

// COMPREHENSION STEP: hear a Hmong sentence, then build it from word chips.
// Written by the author, 2026-11-20. Moved out of PracticeSteps.jsx into its own
// file 2026-11-21 so the module has a home of its own.
//
// Data (src/data/vocabPractice.js):
//   { id, type: 'comprehension', item, hmong, audio }
//     hmong  the answer (NOT shown before they answer)
//     audio  what they hear
//
// The contract (same as every step, see the top of PracticeSteps.jsx):
//   call onResult(true | false) ONCE when they check. The runner does the rest.
//
// Plugged in at: PracticeSteps.jsx → `case 'comprehension'`.
//
// ── Build checklist ─────────────────────────────────────────────────────────
//   [x] Stage 1  card + audio + test button
//   [x] Stage 2  chips: split on spaces → { id, text } → shuffle once (useMemo)
//                (not tokenizeSentence: it keeps "kuv nyob zoo" as ONE chip,
//                because the whole sentence is a dictionary phrase)
//   [x] Stage 3  tap to move: `placed` state; pool = chips not placed (.filter)
//   [x] Stage 4  Check → isSentenceCorrect → onResult once → lock
//   [x] Stage 5  "Words in this sentence" after Check (SentenceWords, the
//                sentence builder's dropdown) + DRAG (2026-11-22, Claude)
//
// ── DRAG — 2026-11-22 ───────────────────────────────────────────────────────
// Author: "implement the drag feature if possible". Tapping still works exactly
// as before; dragging is a second way to do the same moves:
//   pool chip   → dropped on the answer row → placed, AT the spot it was dropped
//   placed chip → dropped elsewhere in the row → reordered
//   placed chip → dropped outside the row     → back to the pool
//   anything else (pool chip dropped off the row) → springs back, no change
//
// How a drop is located: every position comes from measureInWindow(), so all
// numbers share one coordinate system. At drag start we measure the chip and
// the answer row; at release, drop point = chip's start centre + how far the
// finger moved. The insert position comes from each placed chip's onLayout
// (relative to the row). See `handleDrop` and `insertIndexAt`.
//
// ⚠️ REBUILT THE SAME DAY (see DraggableChip): the first version used
// gesture-handler, and on the phone taps never registered (chips didn't move, so
// Check never enabled). Taps are plain Pressables again; drag is RN's PanResponder.
// No GestureHandlerRootView any more.
// If a drag ever scrolls the page instead of moving the chip, raise the 6px
// threshold in DraggableChip's `wantsDrag`, or require a short hold first.

export default function ComprehensionStep({ step, onResult }) {
  // ── State ─────────────────────────────────────────────────────────────────
  const [placed, setPlaced] = useState([]) // the chips they have placed, in order
  const [checked, setChecked] = useState(false) // whether they have tapped Check yet
  // Unused since the word list moved to the FeedbackSheet (2026-11-22); kept for a restore.
  const [_wasCorrect, setWasCorrect] = useState(null) // the result, for the word list's tint
  const [dragFrom, setDragFrom] = useState(null) // 'placed' | 'pool' while a chip is lifted

  // The correct words, in order. Used by Check AND the word list.
  // Punctuation stripped from each chip (2026-11-22): "Koj puas nyob zoo?" would
  // otherwise give a `zoo?` chip. Check compares these same tokens, so it stays fair.
  // Was: step.hmong.trim().split(/\s+/)
  // LETTER MODE — 2026-11-22 (the consonant comprehension review, consonantPractice.js):
  // `step.letters` ('ntsh') makes each LETTER a chip instead of each word, and
  // `step.decoys` (['l']) adds wrong chips. With decoys the pool never empties, so Check
  // unlocks once as many chips are placed as the answer has (see `ready` below).
  const tokens = useMemo(
    () => step.letters
      ? [...step.letters]
      : step.hmong.trim().split(/\s+/).map((w) => w.replace(/^["“‘(]+|[.,!?;:"”’)]+$/g, '')).filter(Boolean),
    [step.hmong, step.letters]
  )

  const shuffledChips = useMemo(() => {
    // Add the IDs for the words. (+ decoys, 2026-11-22: ids after the real chips.)
    const wordChips = [...tokens, ...(step.decoys || [])].map((text, i) => ({ id: `${step.id}-${i}`, text }))
    return shuffle(wordChips)
  }, [step.id, tokens, step.decoys])

  const pool = shuffledChips.filter((chip) => !placed.includes(chip))
  // Unused since 2026-11-25: Check is always enabled (see the button). Kept for a restore.
  // Check used to unlock when the answer's worth of chips was placed (and before that, when
  // the pool was empty: disabled={pool.length > 0}).
  // const ready = placed.length === tokens.length

  // ── Tap ───────────────────────────────────────────────────────────────────
  const place = (chip) => setPlaced((p) => [...p, chip])
  const unplace = (chip) => setPlaced((p) => p.filter((c) => c !== chip))

  // ── Check ─────────────────────────────────────────────────────────────────
  const handleCheck = () => {
    if (checked) return // don't check again if already checked
    const isCorrect = isSentenceCorrect(placed, { tokens })
    setWasCorrect(isCorrect)
    setChecked(true)
    // + { built } (2026-11-22): what they spelled, for the sheet's side-by-side compare
    // (vowel + tone builds: "ud" next to "uv"). Letter mode joins with no spaces.
    // Was: onResult(isCorrect)
    onResult(isCorrect, { built: placed.map((c) => c.text).join(step.letters ? '' : ' ') })
  }

  // ── Drag: where is the answer row, and where are its chips? ─────────────
  const rowRef = useRef(null)
  const rowRect = useRef(null) // the answer row, in window coordinates
  const placedLayouts = useRef({}) // chip id → { x, y, width, height } inside the row

  const measureRow = () =>
    rowRef.current?.measureInWindow((x, y, width, height) => {
      rowRect.current = { x, y, width, height }
    })

  // How many of `list` sit BEFORE the point (px, py), measured inside the row.
  // "Before" = on an earlier line, or on the same line and further left.
  const insertIndexAt = (list, px, py) => {
    let index = 0
    list.forEach((c, i) => {
      const l = placedLayouts.current[c.id]
      if (!l) return
      const cx = l.x + l.width / 2
      const cy = l.y + l.height / 2
      const earlierLine = cy < py - l.height / 2
      const sameLine = Math.abs(py - cy) <= l.height / 2
      if (earlierLine || (sameLine && cx < px)) index = i + 1
    })
    return index
  }

  // Returns true when the chip moved (so it shouldn't animate back).
  const handleDrop = (chip, dropX, dropY) => {
    setDragFrom(null)
    if (checked) return false
    const r = rowRect.current
    const SLOP = 16 // a near-miss on the row still counts
    const overRow =
      r &&
      dropX >= r.x - SLOP && dropX <= r.x + r.width + SLOP &&
      dropY >= r.y - SLOP && dropY <= r.y + r.height + SLOP
    const isPlaced = placed.includes(chip)

    if (overRow) {
      const others = placed.filter((c) => c !== chip)
      const at = insertIndexAt(others, dropX - r.x, dropY - r.y)
      setPlaced([...others.slice(0, at), chip, ...others.slice(at)])
      return true
    }
    if (isPlaced) {
      unplace(chip) // dragged out of the row → back to the pool
      return true
    }
    return false // pool chip dropped somewhere else → spring back
  }

  return (
    // Was wrapped in <GestureHandlerRootView> for the gesture-handler drag (gone 2026-11-22).
    <>
      <View className="rounded-md bg-cream-50 shadow-warm p-5">
        {/* 2026-11-22 (author: "Comprehend - Build the sentence that you can hear"), then
            reworded the same day: "Build the sentence from what you can hear".
            Was (first): Build the sentence that you can hear.
            Was (before that): <Text className="text-xs uppercase tracking-wider text-stone-500 text-center mb-2">
                   Listen, then build what you hear
                 </Text>
            Before that: "Listen to a sound and type what you hear!" (there's no typing, it's chips) */}
        <Text className="text-xs uppercase tracking-wider text-stone-500 text-center mb-1">
          Comprehend
        </Text>
        {/* step.heading (2026-11-22): the letter review says "Build the consonant…". */}
        <Text className="text-lg font-semibold text-stone-900 text-center mb-3">
          {step.heading || 'Build the sentence from what you can hear.'}
        </Text>

        {/* items-center puts the play button in the middle; mb-4 = space below */}
        <View className="items-center mb-4">
          <AudioButton audioSrc={step.audio} wordId={step.id} size="hero" disabled={false} />
          {!step.audio && <Text className="text-xs text-stone-500 mt-2">No native recording yet</Text>}
        </View>

        {/* 🧪 STAGE 1 TEST BUTTON, retired in Stage 4 (Check does this job now).
        <Button variant="ghost" onPress={() => onResult(true)}>
          Test: Testing onResult reaches the runner. Continue should unlock.
        </Button> */}

        {/* Answer row: the chips they've placed, in order. Also the drop target.
            min-h keeps it open while empty; the bottom rule shows where words go.
            zIndex: a chip lifted from this row draws above the pool. */}
        <View
          ref={rowRef}
          onLayout={measureRow}
          style={{ zIndex: dragFrom === 'placed' ? 2 : 1 }}
          className="flex-row flex-wrap justify-center gap-2 mt-2 mb-4 min-h-16 pb-2 border-b-2 border-cream-400"
        >
          {placed.map((chip) => (
            <DraggableChip
              key={chip.id}
              chip={chip}
              placed
              disabled={checked}
              onTap={unplace}
              onDragStart={() => { measureRow(); setDragFrom('placed') }}
              onDrop={handleDrop}
              onLayout={(e) => { placedLayouts.current[chip.id] = e.nativeEvent.layout }}
            />
          ))}
        </View>

        {/* Pool: every chip not placed yet. */}
        <View
          style={{ zIndex: dragFrom === 'pool' ? 2 : 1 }}
          className="flex-row flex-wrap justify-center gap-2 mb-4 min-h-16"
        >
          {pool.map((chip) => (
            <DraggableChip
              key={chip.id}
              chip={chip}
              disabled={checked}
              onTap={place}
              onDragStart={() => { measureRow(); setDragFrom('pool') }}
              onDrop={handleDrop}
            />
          ))}
        </View>

        {/* Check: only once every chip is placed, and only once.
            2026-11-22 (author: "when it's complete, make the check button disappear, and be
            replaced by what the translation is in English and the words in this sentence").
            Check is gone once pressed; the English and the word list (open) take its place.
            Was: the Check button stayed (disabled) and the word list sat closed below it:
              <View className="flex-row justify-center gap-4">
                <Button variant="primary" onPress={handleCheck} disabled={pool.length > 0 || checked}>Check</Button>
              </View>
              {checked && <SentenceWords tokens={tokens} tone={wasCorrect ? 'correct' : 'neutral'} />} */}
        {/* ⚠️ MOVED INTO THE FEEDBACK SHEET — 2026-11-22, later (author: "put the correctness
            and words in this sentence directly within the correct! or incorrect modal").
            After Check the card shows nothing here; FeedbackSheet.jsx renders the English and
            the word list (isSentenceStep). Was, in the card:
              <Translation label="In English" text={step.english} />
              <SentenceWords tokens={tokens} tone={wasCorrect ? 'correct' : 'neutral'} defaultOpen glosses={step.glosses} />
            ⚠️ Outside a lesson (no sheet) nothing shows them; every current use is inside one. */}
        {!checked && (
          <View className="flex-row justify-center gap-4">
            {/* ⚠️ CHECK IS ALWAYS ENABLED — 2026-11-25 (author: "for the no tone builders … the
                check still applies, this can cause users to cheat: no tone e, chips e s, user
                puts in es and the check will not be open … check needs to be open at all times
                … this applies for every other builder"). A greyed-out Check told the learner
                they had the wrong NUMBER of pieces. Now any build can be checked; extra or
                missing pieces are simply wrong (isSentenceCorrect compares the whole thing).
                Was: disabled={!ready} */}
            <Button variant="primary" onPress={handleCheck}>
              Check
            </Button>
          </View>
        )}
      </View>
    </>
  )
}

// ── One chip: tap it, or drag it ────────────────────────────────────────────
//
// ⚠️ REBUILT — 2026-11-22 (author: "the comprehension step, it's not working like how
// it's supposed to, tapping can't check, can't tap move things back"). The first drag
// version ran BOTH tap and drag through react-native-gesture-handler (Race(pan, tap)
// inside a GestureHandlerRootView, inside the lesson's ScrollView). On the phone the
// taps never arrived: chips didn't move, the pool never emptied, so Check stayed
// disabled. It also put the chip's className on a Reanimated Animated.View, which
// NativeWind ignores.
//
// Now, nothing from gesture-handler:
//   • TAP is a plain <Pressable onPress> — the author's own Stage 3 version, which worked.
//   • DRAG is React Native's own PanResponder on a wrapper. It only claims the touch
//     once the finger has moved 6px (onMoveShouldSetPanResponderCapture), which
//     cancels the Pressable's press, so a tap stays a tap and a drag stays a drag.
//   • The wrapper is core Animated.View with a transform only; every class lives on
//     the Pressable, a core component NativeWind styles normally.
//   • onPanResponderTerminationRequest → false: once a chip is picked up, the
//     ScrollView can't steal the gesture halfway through the drag.
function DraggableChip({ chip, placed = false, disabled, onTap, onDragStart, onDrop, onLayout }) {
  const ref = useRef(null)
  const startRect = useRef(null) // this chip, in window coordinates, at pick-up
  const offset = useRef(new RNAnimated.ValueXY()).current
  const [lifted, setLifted] = useState(false)

  // The responder is made ONCE; it reads the latest props through this ref, so it
  // never acts on a stale `disabled` or a stale onDrop.
  const latest = useRef({})
  latest.current = { chip, disabled, onDrop, onDragStart }

  const responder = useMemo(() => {
    const home = (animate) => {
      if (animate) RNAnimated.spring(offset, { toValue: { x: 0, y: 0 }, useNativeDriver: false, bounciness: 4 }).start()
      else offset.setValue({ x: 0, y: 0 })
    }
    const wantsDrag = (_e, g) => !latest.current.disabled && (Math.abs(g.dx) > 6 || Math.abs(g.dy) > 6)
    return PanResponder.create({
      onMoveShouldSetPanResponderCapture: wantsDrag,
      onMoveShouldSetPanResponder: wantsDrag,
      onPanResponderGrant: () => {
        ref.current?.measureInWindow((x, y, width, height) => {
          startRect.current = { x, y, width, height }
        })
        setLifted(true)
        latest.current.onDragStart?.()
      },
      onPanResponderMove: RNAnimated.event([null, { dx: offset.x, dy: offset.y }], { useNativeDriver: false }),
      onPanResponderRelease: (_e, g) => {
        setLifted(false)
        const r = startRect.current
        const { chip: c, onDrop: drop } = latest.current
        const moved = r ? drop(c, r.x + r.width / 2 + g.dx, r.y + r.height / 2 + g.dy) : false
        // Moved: it's re-laid out in its new spot, so drop the offset at once.
        home(!moved)
      },
      onPanResponderTerminationRequest: () => false,
      onPanResponderTerminate: () => {
        setLifted(false)
        home(true)
      },
    })
  }, [offset])

  // Was (gesture-handler version): Gesture.Race(pan, tap) + Reanimated shared values;
  // see the ⚠️ note above for why it went.

  // Contrast pass 2026-11-22 (author: "some contrast … increase the sizing").
  // Was: box "rounded-md border-2 border-cream-200 bg-cream-100 px-4 py-2",
  //      text "font-serif text-xl text-clay-700". cream-100 on the cream-50 card
  //      barely showed. Now a darker cream chip with a firmer edge and a thicker
  //      bottom (reads as a key you can press), dark text, one size up.
  //      Placed chips take the clay accent so the answer row reads as "yours".
  // Static strings picked by a ternary (not a style function; see PracticeSteps.jsx).
  const box = placed
    ? 'rounded-md border-2 border-b-4 border-clay-600 bg-cream-200 px-5 py-2.5'
    : 'rounded-md border-2 border-b-4 border-cream-400 bg-cream-200 px-5 py-2.5'
  const word = placed ? 'font-serif text-2xl text-clay-700' : 'font-serif text-2xl text-stone-900'

  return (
    <RNAnimated.View
      ref={ref}
      onLayout={onLayout}
      {...responder.panHandlers}
      style={{
        transform: [...offset.getTranslateTransform(), { scale: lifted ? 1.08 : 1 }],
        zIndex: lifted ? 10 : 0,
        elevation: lifted ? 6 : 0,
        opacity: lifted ? 0.95 : 1,
      }}
    >
      <Pressable
        onPress={() => onTap(chip)}
        disabled={disabled}
        className={box}
        accessibilityRole="button"
        accessibilityLabel={chip.text}
        accessibilityState={{ disabled }}
      >
        <Text className={word}>{chip.text}</Text>
      </Pressable>
    </RNAnimated.View>
  )
}
