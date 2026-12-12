import { View, Text, Pressable } from 'react-native'
import { Link } from 'expo-router'
import TabScreen from '../../src/components/TabScreen.jsx'
import PageIntro from '../../src/components/ui/PageIntro.jsx'
import Icon from '../../src/components/ui/Icon.jsx'
import TodayCard from '../../src/components/home/TodayCard.jsx'
import JourneyCard from '../../src/components/home/JourneyCard.jsx' // the app's order, one card (2026-11-26)
import Footer from '../../src/components/Footer.jsx'
import { useAuth } from '../../src/context/AuthContext.jsx'
import { useProgress } from '../../src/hooks/useProgress.js'
import { selectSession } from '../../src/context/ProgressContext.jsx'
import { categories } from '../../src/data/vocabulary.js'
// Phrase of the day archived 2026-11-22. Restore these two with it:
// import { allPhrases, getSpeakGroup } from '../../src/data/speak.js'
// import { pickOfTheDay } from '../../src/lib/daily.js'
import { practiceTopics, topicLessons, lessonIsReady } from '../../src/data/vocabPractice.js'
import { levelFromPoints } from '../../src/lib/leveling.js'
import { SPEAK_ENABLED } from '../../src/lib/launch.js'
import Eyebrow from '../../src/components/ui/Eyebrow.jsx'
import ContinueCard from '../../src/components/path/ContinueCard.jsx'
import PathList from '../../src/components/path/PathList.jsx'
import SeeWholePathButton from '../../src/components/path/SeeWholePathButton.jsx'
import { livePath } from '../../src/data/path.js'
import { isUnitComplete } from '../../src/lib/pathProgress.js'
import { useSubscription } from '../../src/context/SubscriptionContext.jsx'


// ⚠️ CARD BORDER REMOVED HERE — 2026-08-29. The 1px cream hairline
// (`border` + `border-cream-200`) read too dark on cream; shadow-warm and the
// background contrast do the separating now.
//
// A className is a STRING — one class inside it cannot be commented out, so the
// token was deleted and this note is the record.
// TO RESTORE: re-add those two classes to the card classNames below.
// Home — the bento-style dashboard, ported from the web. One glance answers
// "where am I?" (streak, XP, due words, level) and "what should I do?" (phrase
// of the day + the two front doors + today's suggestions), then Explore for
// everywhere else. On mobile the web's bento grid becomes a vertical stack with
// 2-up rows for the stat tiles and doors.

// Vocabulary size, derived (deduped by id) — counts what the app actually holds.
const vocabStats = (() => {
  const byId = new Map()
  for (const c of categories) if (!byId.has(c.id)) byId.set(c.id, c)
  const cats = [...byId.values()]
  return { categories: cats.length, words: cats.reduce((n, c) => n + c.words.length, 0) }
})()

// How many path units Home shows under the Continue card. THREE, because the
// window has to hold the unit just finished, the one in progress, and the one
// after it — that is what makes the list read as a route. Two loses the sense of
// what is coming; the whole list turns a dashboard into the path screen, which
// already exists one tap away.
const PATH_PREVIEW = 3

const explore = [
  // 2026-12-12 (author: "I will keep paths as learn"): ONE card, "Learn". Since
  // 2026-11-22 the Learn tab shows only the paths (the same PathList as /path),
  // so the two cards below opened the same list. The Paths card is commented out
  // and Learn takes its blurb. To restore: uncomment Paths, and give Learn back its old line.
  // Was: label 'Beginner path', blurb 'The course, one unit at a time.' — 2026-09-26.
  // { to: '/path', label: 'Paths', blurb: 'Grammar first, then vocabulary — one unit at a time.', icon: 'award' },
  // Was: { to: '/learn', label: 'Learn', blurb: 'Structured lessons, start to finish.', icon: 'bookOpen' },
  { to: '/learn', label: 'Learn', blurb: 'Grammar first, then vocabulary — one unit at a time.', icon: 'bookOpen' },
  { to: '/reference', label: 'Reference', blurb: 'Look up any letter, tone, or rule.', icon: 'grid' },
  // ⚠️ 2026-09-08 — REPOINTED at /reading, the built library. This said
  // '/learn/readings', which is the old scaffold now living behind AdminGate,
  // and it was filtered out of release builds because that scaffold was never
  // finished. The library IS finished, so it gets a front door.
  // Was: { to: '/learn/readings', label: 'Readings', blurb: 'Short passages to read for meaning.', icon: 'fileText' },
  { to: '/reading', label: 'Readings', blurb: 'Short stories, with the English one tap away.', icon: 'fileText' },
  { to: '/vocabulary', label: 'Vocabulary', blurb: `${vocabStats.words} words across ${vocabStats.categories} categories — study, then quiz.`, icon: 'layers' },
  // Quizzes merged INTO Vocabulary — one door, not two. Restore this line if the
  // quiz menu ever comes back. See notes/2026-08-29-vocabulary-quiz-merge.
  
  // { to: '/quiz', label: 'Quizzes', blurb: "Test a category once you've studied it.", icon: 'zap' },
  // { to: '/notebook', label: 'Notebook', blurb: 'Saved words and your own notes.', icon: 'book' },  ← restore with the Notes tab
  { to: '/notebook', label: 'Notebook', blurb: 'Save up to 25 words and study them.', icon: 'book' },
  { to: '/leaderboard', label: 'Leaderboard', blurb: "This week's standings and season race.", icon: 'trophy' },
  // ⚠️ SEASON PASS — commented out 2026-09-23 until the server side exists.
  // Restore list: app/pass.jsx's header.
  // { to: '/pass', label: 'Season Pass', blurb: '50 tiers of rewards to work through.', icon: 'award' },
]

export default function Home() {
  const { user } = useAuth()
  const progress = useProgress()
  // Was: const { xp, streakData, vocabSchedule } = progress — xp and streakData moved into
  // WelcomeStats with the stat tiles, 2026-11-13.
  const { vocabSchedule } = progress
  const { isPro } = useSubscription()

  const allWords = categories.flatMap((c) => c.words)
  const dueCount = selectSession(allWords, vocabSchedule).queue.length
  // ⚠️ Phrase of the day ARCHIVED 2026-11-22 (see the card's comment below). Was:
  // Pronouns only — 2026-09-28 (author: "for phrase of the day, focus on the pronouns"). The group
  // is free, so the card never opens a paywall. Was: pickOfTheDay(allPhrases(), 'home-phrase')
  // const phrase = pickOfTheDay(getSpeakGroup('speak-grammar-pronouns')?.phrases || allPhrases(), 'home-phrase')

  // The Vocab practice card that replaced it: the first topic, its next unfinished
  // lesson that learners can open (recorded = lessonIsReady). All done → the topic page.
  const practiceCard = (() => {
    const topic = practiceTopics[0]
    if (!topic) return null
    const lessons = topicLessons(topic).filter(lessonIsReady)
    const done = progress.completedLessons || []
    const next = lessons.find((l) => !done.includes(l.id))
    return next
      ? { href: `/practice/${next.id}`, topic: topic.title, title: next.title, blurb: next.blurb, cta: 'Practice speaking it' }
      : { href: `/practice/topic/${topic.id}`, topic: topic.title, title: topic.title, blurb: 'Every lesson done. Go again to keep them fresh.', cta: 'Practice again' }
  })()

  // The path window on Home. It starts at the LAST COMPLETED unit rather than at
  // the first unfinished one, so a returning learner sees one ✓ above the unit
  // they are on — the row that says "this is where you got to" is what makes the
  // next row read as progress rather than as a fresh demand. A brand-new learner
  // has no completed unit, so the window simply starts at unit 1.
  const livePathUnits = livePath()
  const pathPreview = (() => {
    let lastDone = -1
    for (let i = 0; i < livePathUnits.length; i++) {
      if (isUnitComplete(livePathUnits[i], progress)) lastDone = i
    }
    const start = Math.max(0, Math.min(lastDone, livePathUnits.length - PATH_PREVIEW))
    return livePathUnits.slice(start, start + PATH_PREVIEW)
  })()

  return (
    <TabScreen>
      {/* Hero — on a PageIntro card, 2026-10-25 (contrast placeholder; see PageIntro.jsx).
          Was: <View className="mb-8 mt-2"> … </View>, subtitle text-stone-700. */}
      <PageIntro className="mb-8 mt-2">
        <Eyebrow tone="accent" className="mb-3">{user.isGuest ? 'Welcome' : `Welcome back, ${user.username}`}</Eyebrow>

        <Text className="font-serif text-4xl text-stone-900 mb-3">Nyob zoo.</Text>
        {/* ⚠️ THE WELCOME HOLDS THE STATS — 2026-11-13 (author: "I want the nyobzoo welcome
            to be a stats holder that showcases, be a bit more interactive"). Four tappable
            numbers, each opening the place it comes from. Same quiet wash, no hero card —
            the 2026-10-25 "wayy to big … too vibecoded" rule (PageIntro.jsx).
            Was the subtitle:
        <Text className="text-base font-medium text-stone-800 leading-relaxed">
          Learn to read, speak, and understand Hmong.
        </Text> */}
        <WelcomeStats progress={progress} />
      </PageIntro>

      {/* ── The beginner path — FIRST, above everything else. ──────────────────
          The complaint that started the path was "everything is available at
          once": five equal doors and no answer to "what do I do now?". The answer
          is this one card. Everything below it is still here, one scroll down.
          See notes/2026-09-20-progressive-unlock-design.md. */}
      {/* ⚠️ THE NEXT FEW UNITS ARE SHOWN HERE — 2026-09-23. Continue answers
          "what do I do now?", but it was the ONLY thing on Home that knew the
          path existed, and one card plus a text link made the course feel like a
          single button rather than a route through the app. The rows underneath
          show where that button leads: what is done, what is next, what is
          locked.

          ⚠️ A WINDOW, NOT THE WHOLE LIST. Home is a dashboard; nine unit rows
          would push everything else below the fold. PATH_PREVIEW is the size of
          that window — see the constant for why it starts where it does. */}
      {/* ── YOUR JOURNEY — 2026-11-26 (author: "make the app more linear … Foundations, then
          Paths, then Writing, then Reading, then Comprehension, then Conversations"). The order
          as one card, current stage highlighted, one next-step button. Soft: nothing locked. */}
      <JourneyCard progress={progress} />

      {/* ⚠️ FOUNDATIONS BEFORE PATHS — 2026-11-26, the same request: the Vocab practice
          (Foundations) card now comes FIRST, then the path's Continue card, matching the order.
          Was: Continue (paths) here, and the Vocab practice card further down. */}
      {SPEAK_ENABLED && practiceCard && (
        <Link href={practiceCard.href} asChild>
          <Pressable className="rounded-lg bg-cream-50 shadow-warm p-6 mb-4 active:opacity-90">
            <Eyebrow className="mb-3">Vocab practice · {practiceCard.topic}</Eyebrow>
            <Text className="font-serif text-3xl text-stone-900">{practiceCard.title}</Text>
            <Text className="text-base font-medium text-stone-700 mt-2 mb-3">{practiceCard.blurb}</Text>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-sm font-semibold text-clay-700">{practiceCard.cta}</Text>
              <Icon name="arrowRight" size={16} tone="accent" />
            </View>
          </Pressable>
        </Link>
      )}

      <View className="mb-4">
        <ContinueCard progress={progress} hasPro={isPro} />

        {/* ⚠️ MOVED DOWN — 2026-10-25, the author: "move the next path directly
            underneath the today information, above explore". The upcoming-units list
            and the See-the-whole-path button now sit under TodayCard; Continue stays
            here at the top. TO RESTORE: uncomment these and the button below, and
            remove the "Next on the path" block above Explore.
        <View className="mt-3">
          <PathList progress={progress} hasPro={isPro} units={pathPreview} />
        </View>
        */}

        {/* A real button — 2026-09-28 (author: "see the whole path button make it have better
            ui"). Was a bare line of clay text:
            <Pressable className="flex-row items-center justify-center gap-1.5 py-3 active:opacity-70">
              <Text className="text-sm font-semibold text-clay-700">
                See the whole path{livePathUnits.length > pathPreview.length ? ` · all ${livePathUnits.length} units` : ''}
              </Text>
              <Icon name="arrowRight" size={14} tone="accent" />
            </Pressable> */}
        {/* Now the shared component (so Words matches), 2026-09-28.
            Moved below TodayCard with the list, 2026-10-25:
        <SeeWholePathButton progress={progress} />
        */}
      </View>

      {/* ⚠️ PHRASE OF THE DAY ARCHIVED — 2026-11-22 (author: "archive phrase of the day,
          and make it so that it goes into the Vocab speaking drills now"). It opened one
          old pronoun Speak drill (/speak/<phraseId>); the Vocab practice lessons replaced
          the drills (notes/2026-11-19-vocab-practice-skeleton.md). Its slot now holds
          the VOCAB PRACTICE card below: same footprint, same look.
          TO RESTORE: uncomment this block and `phrase` + its imports at the top of
          Home, and remove the Vocab practice card.
      {SPEAK_ENABLED && phrase && (
        <Link href={`/speak/${phrase.id}`} asChild>
          <Pressable className="rounded-lg bg-cream-50 shadow-warm p-6 mb-4 active:opacity-90">
            <Eyebrow className="mb-3">Phrase of the day</Eyebrow>
            <Text className="font-serif text-3xl text-stone-900">{phrase.hmong}</Text>
            <Text className="text-base font-medium text-stone-700 mt-2 mb-3">{phrase.english}</Text>
            <View className="flex-row items-center gap-1.5">
              <Text className="text-sm font-semibold text-clay-700">Practice saying it</Text>
              <Icon name="arrowRight" size={16} tone="accent" />
            </View>
          </Pressable>
        </Link>
      )} */}

      {/* Vocab practice — 2026-11-22, in Phrase of the day's place. Opens the learner's
          NEXT unfinished lesson (Kuv → Koj → Nws …); once all are done, the topic page.
          Under Speak, so hidden while Speak is off, like the card it replaced. */}
      {/* MOVED UP above the Continue card (2026-11-26, Foundations before Paths). Was here:
      {SPEAK_ENABLED && practiceCard && ( <Link href={practiceCard.href} asChild> … </Link> )} */}

      {/* Stat tiles — borderless so they recede. */}
      {/* ⚠️ MOVED INTO THE WELCOME — 2026-11-13. Streak and XP now head the page in
          WelcomeStats; showing them twice on one screen was the duplicate.
          TO RESTORE:
      <View className="flex-row gap-4 mb-4">
        <StatTile icon="flame" value={streakData.currentStreak} label="day streak" />
        <StatTile icon="star" value={xp} label="total XP" />
      </View> */}

      {/* The two front doors — icon-chip CTAs. */}
      <View className="flex-row gap-4 mb-4">
        <DoorCard to="/speak" icon="mic" title="Speak" sub="Record & compare" />
        <DoorCard
          to={dueCount > 0 ? '/words/session' : '/words'}
          icon="layers"
          title="Words"
          sub={dueCount > 0 ? `${dueCount} due — start` : 'All caught up'}
        />
      </View>

      {/* Season strip */}
      <View className="mb-4">
        <SeasonStrip />
      </View>

      {/* Today's suggestions. Was mb-12 — the gap before Explore — now that the path
          list follows it, the big gap moved to the path block (2026-10-25). */}
      <View className="mb-4">
        <TodayCard />
      </View>

      {/* Next on the path — moved here from under Continue, 2026-10-25 (see there). */}
      <View className="mb-12">
        <PathList progress={progress} hasPro={isPro} units={pathPreview} />
        <SeeWholePathButton progress={progress} />
      </View>

      {/* Explore the rest */}
      <View>
        <Text className="font-serif text-2xl text-stone-900 mb-1">Explore</Text>
        <Text className="text-base font-medium text-stone-700 mb-5">Everywhere else in the app.</Text>
        <View className="gap-3">
          {/* ⚠️ THE FILTER IS GONE — 2026-09-08. It hid Readings outside dev
              because the card pointed at an unfinished scaffold. It now points
              at the finished library, so there is nothing to hide.
              To hide it again: .filter((c) => __DEV__ || c.to !== '/reading') */}
          {explore.map((c) => (
            <Link key={c.to} href={c.to} asChild>
              <Pressable className="rounded-md bg-cream-50 p-4 flex-row items-center gap-4 active:bg-cream-100">
                <View className="h-11 w-11 rounded-full bg-clay-600/12 items-center justify-center">
                  <Icon name={c.icon} size={22} tone="accent" />
                </View>
                <View className="flex-1">
                  <Text className="text-base font-semibold text-stone-900">{c.label}</Text>
                  <Text className="text-sm font-medium text-stone-600 mt-0.5">{c.blurb}</Text>
                </View>
                <Icon name="arrowRight" size={18} tone="muted" />
              </Pressable>
            </Link>
          ))}
        </View>
      </View>

      {/* <Footer /> */}
    </TabScreen>
  )
}

/**
 * The four numbers on the welcome — 2026-11-13. Every one is a door:
 *   streak  → today's words (doing them is what keeps a streak alive)
 *   level   → the leaderboard, where XP is ranked; the bar is progress to the next level
 *   known   → Words, where a word becomes "known"
 *   units   → the whole path
 * All derived from progress the app already stores — nothing new is recorded.
 */
function WelcomeStats({ progress }) {
  const { xp = 0, streakData, vocabProgress = {} } = progress
  const lv = levelFromPoints(xp)
  const known = Object.values(vocabProgress).filter((v) => v === 'known').length
  const units = livePath()
  const done = units.filter((u) => isUnitComplete(u, progress)).length
  const pct = lv.needed > 0 ? Math.min(100, Math.round((lv.into / lv.needed) * 100)) : 100
  return (
    <View className="flex-row gap-2">
      <WelcomeStat to="/words/session" icon="flame" value={streakData?.currentStreak || 0} label="day streak" />
      <WelcomeStat to="/leaderboard" icon="star" value={`Lv ${lv.level}`} label={`${xp} XP`} bar={pct} />
      <WelcomeStat to="/words" icon="layers" value={known} label="words known" />
      <WelcomeStat to="/path" icon="award" value={`${done}/${units.length}`} label="units" />
    </View>
  )
}

function WelcomeStat({ to, icon, value, label, bar = null }) {
  return (
    <Link href={to} asChild>
      <Pressable className="flex-1 rounded-md bg-cream-50 px-1 py-2.5 items-center active:bg-cream-200">
        <Icon name={icon} size={16} tone="accent" />
        <Text className="font-serif text-xl text-stone-900 mt-1" numberOfLines={1}>{value}</Text>
        <Text className="text-[11px] font-medium text-stone-600" numberOfLines={1}>{label}</Text>
        {bar !== null && (
          <View className="h-1 w-10/12 bg-cream-200 rounded-full overflow-hidden mt-1.5">
            <View className="h-full bg-clay-600" style={{ width: `${bar}%` }} />
          </View>
        )}
      </Pressable>
    </Link>
  )
}

// Kept for the commented TO RESTORE block above (stat tiles moved into WelcomeStats 2026-11-13).
// eslint-disable-next-line no-unused-vars
function StatTile({ icon, value, label }) {
  return (
    <View className="flex-1 rounded-md bg-cream-50 p-5 items-center">
      <Icon name={icon} size={22} tone="accent" />
      <Text className="font-serif text-3xl text-stone-900 mt-1.5">{value}</Text>
      <Text className="text-xs text-stone-600 mt-1.5">{label}</Text>
    </View>
  )
}

function DoorCard({ to, icon, title, sub }) {
  return (
    <Link href={to} asChild>
      <Pressable className="flex-1 rounded-md bg-cream-50 p-5 active:bg-cream-100">
        <View className="h-11 w-11 rounded-full bg-clay-600/12 items-center justify-center mb-3">
          <Icon name={icon} size={22} tone="accent" />
        </View>
        <Text className="font-serif text-lg text-stone-900">{title}</Text>
        <Text className="text-sm font-medium text-stone-700 mt-0.5">{sub}</Text>
      </Pressable>
    </Link>
  )
}

// Level, progress to the next level, and the two doors into the season layer —
// derived from xp (RN's stand-in for the web's seasonPoints). Home is where the
// leaderboard + pass are discoverable, since they aren't a nav section.
function SeasonStrip() {
  const { xp } = useProgress()
  const lv = levelFromPoints(xp || 0)
  const pct = Math.round(lv.progress * 100)

  return (
    <View className="rounded-md bg-cream-50 p-5">
      <View className="flex-row flex-wrap items-center justify-between gap-3 mb-3">
        <View className="flex-row items-baseline gap-3">
          <Text className="font-serif text-3xl text-stone-900">Lv {lv.level}</Text>
          <Text className="text-sm font-medium text-stone-600">
            {(xp || 0).toLocaleString()} pts{!lv.maxed ? ` · ${lv.remaining.toLocaleString()} to next` : ''}
          </Text>
        </View>
        <View className="flex-row gap-2">
          {/* ⚠️ SEASON PASS button — commented out 2026-09-23 until the server
              side exists. Leaderboard is now the only button in this row, which
              is why the row keeps its `gap-2`: restoring this puts the pair back
              without a layout change. Restore list: app/pass.jsx's header.
          <Link href="/pass" asChild>
            <Pressable className="rounded-lg bg-stone-900 px-4 py-2.5 active:bg-stone-800"><Text className="text-sm font-semibold text-cream-50">Season Pass</Text></Pressable>
          </Link> */}
          <Link href="/leaderboard" asChild>
            <Pressable className="rounded-lg bg-stone-900 px-4 py-2.5 active:bg-stone-800"><Text className="text-sm font-semibold text-cream-50">Leaderboard</Text></Pressable>
          </Link>
        </View>
      </View>
      <View className="h-2 rounded-full bg-cream-200 overflow-hidden">
        <View className="h-full rounded-full bg-clay-600" style={{ width: `${pct}%` }} />
      </View>
    </View>
  )
}
