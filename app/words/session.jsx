import { useMemo, useState } from 'react'
import { View, Text, Pressable } from 'react-native'
import { Link } from 'expo-router'
import Svg, { Path } from 'react-native-svg'
import TabScreen from '../../src/components/TabScreen.jsx'
import Button from '../../src/components/ui/Button.jsx'
import Breadcrumbs from '../../src/components/common/Breadcrumbs.jsx'
// import Confetti from '../../src/components/common/Confetti.jsx'  ← unused since 2026-11-13: confetti is milestones-only
import Flashcard from '../../src/components/vocabulary/Flashcard.jsx'
import { categories } from '../../src/data/vocabulary.js'
import { useProgress } from '../../src/hooks/useProgress.js'
import { selectSession } from '../../src/context/ProgressContext.jsx'
import { useTheme } from '../../src/context/ThemeContext.jsx'
import { THEME_TOKENS } from '../../src/lib/themes.js'
// The finish screen (2026-11-22), same pieces as Review's.
import Reanimated, { ZoomIn, FadeInUp } from 'react-native-reanimated'
import Icon from '../../src/components/ui/Icon.jsx'
import Eyebrow from '../../src/components/ui/Eyebrow.jsx'


// ⚠️ CARD BORDER REMOVED HERE — 2026-08-29. The 1px cream hairline
// (`border` + `border-cream-200`) read too dark on cream; shadow-warm and the
// background contrast do the separating now.
//
// A className is a STRING — one class inside it cannot be commented out, so the
// token was deleted and this note is the record.
// TO RESTORE: re-add those two classes to the card classNames below.
// Arrow icons ported path-for-path from the web icon set (ArrowLeft/ArrowRight):
// 24x24, stroke currentColor @ 2px, round caps/joins. Color is passed in from
// the active theme so it matches the stone-800 glyphs the web renders.
function ArrowLeftIcon({ color, size = 20 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M20 12H5" />
      <Path d="M11 6l-6 6 6 6" />
    </Svg>
  )
}
function ArrowRightIcon({ color, size = 20 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <Path d="M4 12h15" />
      <Path d="M13 6l6 6-6 6" />
    </Svg>
  )
}

// Today's session over the SRS queue: every due review, then a capped handful
// of new words. The queue is snapshotted at mount so cards don't vanish
// mid-session as their schedules update.
export default function WordsSession() {
  const { vocabSchedule, streakData } = useProgress()
  const { theme } = useTheme()

  const { queue, reviews } = useMemo(() => {
    const allWords = categories.flatMap((c) => c.words)
    return selectSession(allWords, vocabSchedule)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const [idx, setIdx] = useState(0)

  if (queue.length === 0) {
    return (
      <SessionEnd
        title="All caught up."
        // Copy no longer points at a "Browse vocabulary" button — that second
        // action was removed from SessionEnd.
        body="No reviews due and no new words waiting. Come back tomorrow to keep the streak going."
      />
    )
  }

  if (idx >= queue.length) {
    // ⚠️ A REAL FINISH SCREEN — 2026-11-22 (author: "once completed, the completion page
    // looks better"). The same composition as Review's finish (ReviewDone in
    // app/review.jsx): trophy, "Zoo heev!", the count large, the streak, two ways on.
    // Was: <SessionEnd celebrate title="Session complete" body={`You worked through …`} />
    return <SessionDone count={queue.length} streak={streakData.currentStreak} />
  }

  const word = queue[idx]
  const isNew = idx >= reviews.length
  const advance = () => setIdx((i) => i + 1)

  const t = THEME_TOKENS[theme] || THEME_TOKENS.light
  const arrowColor = `rgb(${t['--c-stone-800']})`

  return (
    <TabScreen>
      <Breadcrumbs
        items={[
          { label: 'Home', to: '/' },
          { label: 'Words', to: '/words' },
          { label: 'Session' },
        ]}
      />

      <View className="mb-6 flex-row justify-between items-end gap-4">
        <View className="flex-1">
          <Text className="font-serif text-4xl text-stone-900 mb-1">Today&apos;s words</Text>
          <View className="flex-row items-center gap-2">
            <Text className="text-stone-700">
              {idx + 1} of {queue.length}
            </Text>
            <View className={`rounded-full px-2 py-0.5 ${isNew ? 'bg-clay-600' : 'bg-cream-200'}`}>
              <Text className={`text-[10px] uppercase tracking-wider font-semibold ${isNew ? 'text-cream-50' : 'text-stone-700'}`}>
                {isNew ? 'New' : 'Review'}
              </Text>
            </View>
          </View>
        </View>
        <View className="h-2 w-32 bg-cream-200 rounded-full overflow-hidden">
          <View className="h-full bg-clay-600" style={{ width: `${((idx + 1) / queue.length) * 100}%` }} />
        </View>
      </View>

      {/* ⚠️ NEITHER MARK ADVANCES HERE — 2026-10-14 (author: "comment out the
          logic that makes the flashcards go forward when mark learning is
          hit"). Marking Learning now stays on the card, the same way Marking
          Known has since 2026-09-25; the → arrow below is the way on, which is
          what the hint under the card already says.
          TO RESTORE: remove advanceOnLearning. See mark() in Flashcard.jsx. */}
      {/* bigMarks — 2026-11-13: full-width Learning / Known. See Flashcard.jsx. */}
      <Flashcard word={word} key={word.id} onAdvance={advance} advanceOnLearning={false} bigMarks />

      <View className="flex-row justify-between items-center mt-5 gap-3">
        <Pressable
          onPress={() => setIdx((i) => Math.max(0, i - 1))}
          disabled={idx === 0}
          className={`h-12 w-12 rounded-full bg-cream-200 items-center justify-center active:bg-cream-300 ${idx === 0 ? 'opacity-40' : ''}`}
        >
          <ArrowLeftIcon color={arrowColor} />
        </Pressable>

        {/* Was: "Mark the card to advance, or skip it" — Mark Known stopped
            advancing 2026-09-25 (see Flashcard.jsx), so the arrow is the way on. */}
        {/* ⚠️ MARKING IS OPTIONAL — 2026-11-13 (author). It always was in the code:
            → moves on without a mark, and an unmarked word keeps its old schedule
            (ProgressContext.setVocabStatus is the only thing that moves a due
            date), so selectSession serves it again next session. The hint said
            otherwise. Was: "Mark the card, then tap → for the next one". */}
        <Text className="text-xs text-stone-600 flex-1 text-center">
          Tap → for the next word. Marking is optional.
        </Text>

        <Pressable
          onPress={advance}
          className="h-12 w-12 rounded-full bg-cream-200 items-center justify-center active:bg-cream-300"
        >
          <ArrowRightIcon color={arrowColor} />
        </Pressable>
      </View>
    </TabScreen>
  )
}

// `celebrate` → `_celebrate` 2026-11-13: its only live use was the confetti above.
// Today's words, finished (2026-11-22). Mirrors ReviewDone (app/review.jsx) so the two
// daily finishes look like one family: the trophy zooms in, then the words rise in.
// Classes only from shades the theme defines (lime 200/900 are used by ReviewDone).
function SessionDone({ count, streak }) {
  const { theme } = useTheme()
  const t = THEME_TOKENS[theme] || THEME_TOKENS.light
  const trophy = `rgb(${t['--c-lime-900']})`
  const days = streak || 0
  return (
    <TabScreen fill>
      <View className="flex-1 justify-center py-6">
        <View className="rounded-md bg-cream-50 shadow-warm px-6 py-6 items-center">
          <Reanimated.View entering={ZoomIn.springify().damping(11)}>
            <View className="h-36 w-36 rounded-full bg-lime-200/50 items-center justify-center">
              <View className="h-24 w-24 rounded-full bg-lime-200 items-center justify-center">
                <Icon name="trophy" size={48} color={trophy} />
              </View>
            </View>
          </Reanimated.View>

          <Reanimated.View entering={FadeInUp.delay(250).duration(450)} style={{ width: '100%' }}>
            <View className="items-center mt-7">
              <Eyebrow>Today&apos;s words complete</Eyebrow>
            </View>
            <Text className="font-serif text-5xl text-stone-900 text-center mt-2">Zoo heev!</Text>
            <Text className="text-base font-medium text-stone-600 text-center mt-1">Great work.</Text>
          </Reanimated.View>

          <Reanimated.View entering={FadeInUp.delay(450).duration(450)} style={{ width: '100%' }}>
            <View className="items-center mt-8 mb-8">
              <Text className="font-serif text-7xl text-clay-700 text-center" style={{ lineHeight: 80 }}>
                {count}
              </Text>
              <Text className="text-sm uppercase tracking-[1.5px] font-semibold text-stone-500 text-center">
                word{count === 1 ? '' : 's'} practised
              </Text>
              {days > 0 ? (
                <View className="flex-row items-center gap-2 mt-4 rounded-full bg-cream-200 px-4 py-2">
                  <Icon name="flame" size={16} tone="accent" />
                  <Text className="text-sm font-semibold text-stone-800">
                    {days}-day streak
                  </Text>
                </View>
              ) : null}
              <Text className="text-base text-stone-700 text-center mt-4 leading-relaxed">
                Come back tomorrow for the next ten.
              </Text>
            </View>
          </Reanimated.View>

          <Reanimated.View entering={FadeInUp.delay(650).duration(450)} style={{ width: '100%' }}>
            <View className="gap-3">
              <Link href="/" asChild>
                <Button size="lg">Home</Button>
              </Link>
              <Link href="/words" asChild>
                <Button variant="secondary" size="lg">Back to Words</Button>
              </Link>
            </View>
          </Reanimated.View>
        </View>
      </View>
    </TabScreen>
  )
}

function SessionEnd({ title, body, celebrate: _celebrate = false }) {
  return (
    // scroll={false}: this page is one card and one button — nothing to scroll,
    // and a flex column is what lets it sit in the MIDDLE of the screen instead of
    // pinned to the top. TabScreen centers horizontally; justify-center does the
    // vertical half.
    <TabScreen scroll={false}>
      <View className="flex-1 justify-center items-center">
        {/* Confetti rides on the COLUMN, not inside the card, so the pieces fall
            across the full width instead of a narrow ribbon. It self-removes when
            the last piece lands and is pointerEvents="none", so it never blocks
            the button underneath. */}
        {/* {celebrate && <Confetti />} — confetti is for milestones only since 2026-11-13 (unit / lesson / story / Pro); a routine drill is not one. TO RESTORE: uncomment. */}

        <View className="w-full max-w-md p-6 items-center rounded-md bg-cream-50 shadow-warm">
          <Text className="font-serif text-3xl text-stone-900 mb-2 text-center">{title}</Text>
          <Text className="text-stone-700 mb-6 text-center leading-relaxed">{body}</Text>
          <Link href="/words" asChild>
            <Button>Back to Words</Button>
          </Link>
          {/* One way out, on purpose — the second action competed with it. Restore
              this for the bonus drill / browse link:
          <Link href={celebrate ? '/quiz/tone-drill' : '/vocabulary'} asChild>
            <Button variant="ghost">{celebrate ? 'Bonus: tone drill' : 'Browse vocabulary'}</Button>
          </Link>
          */}
        </View>
      </View>
    </TabScreen>
  )
}
