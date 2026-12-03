import { useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, Pressable, Animated } from 'react-native'
import { Link, Redirect, useLocalSearchParams, useRouter } from 'expo-router' // + useRouter (leave guard, 2026-11-26)
import ConfirmModal from '../../../src/components/common/ConfirmModal.jsx' // "Are you sure?" on leaving (2026-11-26)
import { useExitGuard } from '../../../src/hooks/useExitGuard.js'
import TabScreen, { SCREEN_PADDING_X, useBottomClearance, useTopClearance } from '../../../src/components/TabScreen.jsx'
import Breadcrumbs from '../../../src/components/common/Breadcrumbs.jsx'
import Button from '../../../src/components/ui/Button.jsx'
import ProgressBar from '../../../src/components/progress/ProgressBar.jsx'
import QuotaBadge from '../../../src/components/common/QuotaBadge.jsx'
import QuotaWall from '../../../src/components/common/QuotaWall.jsx'
import PaywallGate from '../../../src/components/common/PaywallGate.jsx'

// Compare Rows

import SentenceGrammar from '../../../src/components/sentences/SentenceGrammar.jsx'

import CompareRows from '../../../src/components/sentences/CompareRows.jsx'



import { isAdmin } from '../../../src/lib/admin.js'
// import Confetti from '../../../src/components/common/Confetti.jsx'  ← unused since 2026-11-13: confetti is milestones-only
import { ResultStat, ResultEmblem } from '../../../src/components/common/ResultStats.jsx'
import { useAuth } from '../../../src/context/AuthContext.jsx'
import { useSubscription } from '../../../src/context/SubscriptionContext.jsx'
import { useTheme } from '../../../src/context/ThemeContext.jsx'
import { THEME_TOKENS } from '../../../src/lib/themes.js'
import { useDailyQuota } from '../../../src/hooks/useDailyQuota.js'
import { quotaLimit } from '../../../src/lib/quotaLimits.js'
import { useProgress } from '../../../src/hooks/useProgress.js'
import { getUnit } from '../../../src/data/path.js'
import { unitFromPathId, canEnterUnit, stepLockedBy } from '../../../src/lib/pathProgress.js'
import {
  buildSentenceSession,
  isSentenceCorrect,
  wordAccuracy,
  pointsForExercise,
  PERFECT_BONUS,
  exercisesInGroup,
  UNLOCKED_MIXED,
  sentenceGroupTitle,
  MIXED,
  UNVERIFIED,
  SESSION_LENGTH,
  FULL_SESSION_LENGTH,
  MAX_MISSES,
  groupOpenFor,
  isFundamentalsGroup,
} from '../../../src/lib/sentenceBuilder.js'
import { tagOf, POS_STYLES, POS_ORDER } from '../../../src/lib/partsOfSpeech.js'
import { grammarHint } from '../../../src/lib/grammarHints.js'
import { useStruggleLog } from '../../../src/lib/struggleLog.js' // saved struggle log (2026-12-02)
import SentenceWords from '../../../src/components/common/SentenceWords.jsx'
import { useAdBeforeStart } from '../../../src/lib/ads' // the before-ad (2026-11-23)

// SENTENCE BUILDER — read the English, tap the Hmong words back into order.
//
// Everything is centre-aligned: the sentence under construction is the only
// thing on screen that matters, and a centred tray reads as one line of language
// rather than a left-justified list of controls.
//
// Chips carry a part-of-speech label where the vocabulary knows one (see
// lib/partsOfSpeech) — the colour and the word "Classifier" are doing the same
// teaching job the drill is. When a wrong answer is wrong in one of two specific
// ways, a flashing (i) explains the rule and opens the lesson behind it (see
// lib/grammarHints).
// ⚠️ LESS ROUNDING + BORDER REMOVED — 2026-08-29, matching the app-wide pass.
// Was: 'rounded-xl bg-cream-50 border border-cream-300'
//
// (That "Was:" line briefly read 'rounded-md …' because a blanket
// rounded-xl→rounded-md replace over this file also rewrote the comment that
// documented the old value. A global replace eats the one line whose whole job
// is to preserve the old text.)
//
// ⚠️ cream-100, NOT cream-50. The drill now sits on a full-bleed cream-50 SHEET
// (below), and a cream-50 panel on a cream-50 sheet is invisible. These panels
// have to be one step darker than the surface they rest on.
const CARD = 'rounded-md bg-cream-100'

// The sheet the whole drill sits on. Cancels TabScreen's gutter with a negative
// margin so it runs edge to edge, puts the padding back inside, and grows to
// fill the remaining height — so the drill reads as ONE surface instead of four
// panels floating on the page background.
//
// ⚠️ NO BORDER, AND NO pt- CLASS — 2026-09-21. Was
// 'bg-cream-50 border-y border-cream-300 px-5 pt-5 pb-8'.
//
// The sheet now runs to all FOUR edges (see sheetStyle), so:
//   · border-y drew a rule behind the header and another below the tab bar —
//     two lines nobody can see, and a hairline risk if either bar is ever
//     translucent.
//   · the top padding has to be topClearance + the gutter, which is a runtime
//     value, so it moved into the style object. A `pt-5` here would be either
//     overridden or added to it, and which one depends on NativeWind's
//     precedence — not a thing to leave to chance.
const SHEET = 'bg-cream-50 px-5 pb-8'

// ⚠️ THE UNVERIFIED DRAFTS ARE ADMIN ONLY, AND THIS WRAPPER IS THE ENFORCEMENT —
// 2026-10-27, the author: "Why did you make the unverified sentences available for
// non developer users to see … seperate the debugging".
//
// Hiding the card on the hub is only a suggestion. This is a URL: a deep link, a
// typed address or a back-stack entry walks straight past a hidden menu item.
// Exactly the lesson src/lib/admin.js states and AdminGate / PaywallGate are
// built on — guard the destination, not the doorway.
//
// ⚠️ A WRAPPER, NOT AN EARLY RETURN INSIDE SentenceBuilder. Returning partway
// down that component makes every hook below it conditional — rules-of-hooks,
// twenty errors' worth. Deciding here whether the screen MOUNTS leaves its hooks
// alone.
//
// A Redirect rather than AdminGate's dead-end screen, because every OTHER group
// on this route is an ordinary drill; the hub is the right place to land, not a
// locked door.
export default function SentenceBuilderRoute() {
  const { groupId } = useLocalSearchParams()
  // One ad when this opens, free users only, never within 60s of another ad (src/lib/ads.js).
  useAdBeforeStart()
  const { user } = useAuth()
  // Hooks first, before either early return.
  const progress = useProgress()
  const { isPro } = useSubscription()
  if ((groupId || MIXED) === UNVERIFIED && !isAdmin(user)) {
    return <Redirect href="/words/sentences" />
  }
  // ⚠️ A PATH UNIT'S SENTENCES WAIT FOR ITS QUIZ — 2026-11-22 (author: "cannot build
  // sentence until you complete the quiz"). The unit screen shows the step locked; this
  // is the enforcement for a deep link. Only `path-<unitId>` groups; admins pass.
  const pathUnit = unitFromPathId(groupId)
  if (pathUnit && !isAdmin(user)) {
    const blocked = !canEnterUnit(pathUnit, progress, isPro) || stepLockedBy(pathUnit, progress, 'sentences')
    if (blocked) return <Redirect href={`/path/${pathUnit.id}`} />
  }
  return <SentenceBuilder />
}

function SentenceBuilder() {
  // 'mixed' is the dojo — everything shuffled together. Any other id drills one
  // theme. The route is the ONLY difference between the two: every screen below
  // is identical either way, which is why there is one file rather than two.
  // ⚠️ `?units=u-greetings,u-pronouns` — SCOPED MIXED REVIEW, 2026-10-19. The hub stopped
  // offering the whole app at once, so its review button pools ONLY the units the learner
  // has unlocked and names them in the URL. Every other group ignores this param.
  // Without it, `/words/sentences/unlocked` has an empty pool and the screen says so,
  // rather than silently falling back to everything — which is the bug this replaced.
  const { groupId, units } = useLocalSearchParams()
  const group = groupId || MIXED
  const unitIds = useMemo(
    () => String(units || '').split(',').map((s) => s.trim()).filter(Boolean),
    [units]
  )
  const groupTitle = group === UNLOCKED_MIXED ? 'Mixed review' : sentenceGroupTitle(group)

  // A beginner-path unit (`path-<unitId>`, src/data/path.js) drills that unit's
  // words, and finishing a session completes the unit's sentence step.
  const pathUnit = String(group).startsWith('path-') ? getUnit(String(group).slice('path-'.length)) : null
  const { markStepComplete } = useProgress()

  // Breadcrumbs gain the group, and "Sentence builder" becomes a link back to
  // the hub now that a hub exists above this screen. A path unit's crumbs lead
  // back through the path instead — that is where its other steps are.
  const crumbs = pathUnit
    ? [
        { label: 'Home', to: '/' },
        { label: 'Paths', to: '/path' },
        { label: pathUnit.title, to: `/path/${pathUnit.id}` },
        { label: 'Sentences' },
      ]
    : [...CRUMBS, { label: groupTitle }]

  // Let the sheet run past TabScreen's padding to the physical edges, top and
  // bottom. Imported, never retyped — see the hooks in TabScreen.
  const bottomClearance = useBottomClearance()
  const topClearance = useTopClearance()

  // The full-bleed sheet, defined ONCE and shared by every phase — intro,
  // active and results. Defining it per-phase is how the intro ended up
  // stopping short of the bottom while the drill reached it.
  //
  //   marginHorizontal  cancels TabScreen's side gutter → edge to edge
  //   marginTop         cancels its top padding         → up to the screen edge
  //   paddingTop        puts that padding back INSIDE   → clear of the header
  //   marginBottom      cancels its bottom padding      → down to the screen edge
  //   paddingBottom     puts that padding back INSIDE   → clear of the tab bar
  //   flexGrow          fills whatever height is left
  //
  // ⚠️ THE TOP PAIR IS NEW — 2026-09-21, and it is what stops the seafoam page
  // ground showing through above the drill. The other three edges were already
  // covered; the top was not, so a band of blue sat between the header and the
  // cream, with the breadcrumbs floating in it. Breadcrumbs now render INSIDE
  // the sheet, on the cream, for the same reason.
  //
  // ⚠️ SECOND SANCTIONED EXCEPTION to "cream cards on a seafoam page". The
  // reading module was the first (see its own note). The justification is the
  // same: a drill you are inside of is a surface, not a card floating on a
  // page. Everything else in the app still follows the house rule.
  const sheetStyle = {
    marginHorizontal: -SCREEN_PADDING_X,
    marginTop: -topClearance,
    paddingTop: topClearance,
    marginBottom: -bottomClearance,
    paddingBottom: bottomClearance + 24,
    flexGrow: 1,
  }

  // ── Keeping the buttons still ─────────────────────────────────────────────
  // ⚠️ The word bank SHRINKS as chips are used, and unmounts entirely on the
  // last one. Check and Clear sit below it, so they crept upward with every tap
  // and then jumped when the bank vanished — the button moved out from under
  // the finger about to press it.
  //
  // Fixed by MEASURING the bank at its tallest and locking that as a minHeight.
  // Measured rather than computed because chips wrap: the row count depends on
  // word lengths and screen width, and any formula would be wrong on some
  // sentence. The first layout is the fullest one, so the max arrives free.
  //
  // `h > cur` makes this converge — once minHeight equals the measured height
  // nothing exceeds it, so the state stops updating and there is no loop.
  const [bankHeight, setBankHeight] = useState(0)

  const { user } = useAuth()
  const { isPro } = useSubscription()
  // ⚠️ A FREE PATH UNIT DOES NOT SPEND THE DAILY ALLOWANCE — the free course
  // must not stall halfway through its own lesson. ONLY a free unit: a Pro unit
  // opened by URL by a free learner meters exactly like the open library, or
  // `/words/sentences/path-u-verbs` would be unlimited practice for free.
  // ⚠️ PRO SETS — 2026-09-25. A free learner outside the path drills only
  // sentences from the free sets (lib/vocabAccess.js); a group with too few of
  // them is Pro, shows the upgrade card, and spends nothing.
  const freeOnly = !isPro && !pathUnit
  const groupOpen = groupOpenFor(group, isPro)
  // Fundamentals (every grammar drill, all-free topic groups) are free with no
  // strings: full session, no See Pro, no daily allowance — 2026-09-25.
  const fundamental = !pathUnit && isFundamentalsGroup(group)
  // Admins debugging a PATH unit: full session, no quota, step completes
  // (2026-09-25) — same as a Pro learner. Path groups only.
  const adminPath = Boolean(pathUnit) && isAdmin(user)
  const quota = useDailyQuota('sentence-builder', quotaLimit('sentence-builder', user.isGuest), {
    enabled: !isPro && !pathUnit?.free && !fundamental && !adminPath && groupOpen, // was: !isPro && !pathUnit?.free
    scope: user?.id || 'guest',
  })

  const [phase, setPhase] = useState('idle')
  const [session, setSession] = useState([])
  const [index, setIndex] = useState(0)
  const [placed, setPlaced] = useState([])
  const [result, setResult] = useState(null) // 'correct' | 'incorrect' | null
  const [hint, setHint] = useState(null)
  const [score, setScore] = useState(0)
  // Wrong sentences this session, and whether it ended as a fail — the fail rule,
  // 2026-09-26 (MAX_MISSES in sentenceBuilder.js).
  const [misses, setMisses] = useState(0)
  const [failed, setFailed] = useState(false)

  // ── Points + word accuracy ─────────────────────────────────────────────────
  // `score` (above) is "N of M sentences" — pass/fail. These two are additive
  // stats on top of it: `points` rewards harder sentences more (see
  // pointsForExercise), and `wordStats` accumulates PARTIAL credit — how many
  // individual chips landed in their right slot — across the whole session, so
  // a mostly-right wrong answer isn't indistinguishable from a totally
  // scrambled one. `wordResult` is just the latest Check's version of that, for
  // the inline "N of M words" hint on a wrong answer.
  const [points, setPoints] = useState(0)
  const [wordStats, setWordStats] = useState({ correct: 0, total: 0 })
  const [wordResult, setWordResult] = useState(null)

  // ── STRUGGLE LOG — 2026-12-02 (guide Step 7; author: "add everything that I wanted") ──────────
  // Every time a grammar hint fires, count it under the hint's id, e.g.
  //   { 'tsis-tau-means-not-yet': { title, lessonHref, lessonLabel, count: 2 }, … }
  // An OBJECT keyed by id (not a list) so the same mistake twice bumps one count instead of adding
  // a second row. The finish screen shows the top few as "What tripped you up", each linking to its
  // lesson. This session only — it is NOT saved yet (see notes/2026-12-02-sentence-builder-feedback.md).
  const [struggles, setStruggles] = useState({})
  // …and the SAVED version (2026-12-02, src/lib/struggleLog.js): the same hints, added to a running
  // total that outlasts the session, shown on the sentence builder hub as "Mistakes you make most".
  // `struggles` above is "this session"; this is "all time". Recorded in check(), next to it.
  const struggleLog = useStruggleLog()

  // ── "ARE YOU SURE?" ON LEAVING — 2026-11-26 (author: "if the user tries to leave the sentence
  // builder page add an 'are you sure'"). The same guard the Foundations lessons use
  // (useExitGuard): armed while a session is in progress, it catches the back gesture, the
  // header back and Android's hardware back, and asks first. Hooks above the early returns.
  const router = useRouter()
  const exitGuard = useExitGuard(phase === 'active', () => router.back())

  const available = useMemo(() => exercisesInGroup(group, { freeOnly, unitIds }).length, [group, freeOnly, unitIds])
  const exercise = session[index]

  // ── FULL vs TASTE — 2026-09-25 ─────────────────────────────────────────────
  // Pro, or a FREE path unit (the same exemption the quota above uses), gets the
  // whole set up to FULL_SESSION_LENGTH, and only that completes a path step.
  // Everyone else gets the SESSION_LENGTH taste and the paywall at the end.
  // Was: isPro || Boolean(pathUnit?.free) — fundamentals added 2026-09-25.
  const full = isPro || Boolean(pathUnit?.free) || fundamental || adminPath
  // ⚠️ A PATH UNIT'S SESSION IS ALWAYS 5 — the author, 2026-09-25: "users only
  // have to complete 5". Finishing those 5 completes the unit's Sentences step
  // for anyone who may take the unit (`full` — Pro, or a free unit). The long
  // FULL_SESSION_LENGTH session is for the open drills only.
  // Was: full ? Math.min(FULL_SESSION_LENGTH, available) : SESSION_LENGTH
  // ⚠️ 10 SENTENCES — 2026-09-27 (author: "there is going to be 10 sentences to
  // build"). Path units now play the full session like every other drill: up to
  // FULL_SESSION_LENGTH (10), or all a unit has if it has fewer. The free taste
  // (SESSION_LENGTH, 5) stays — it is the paywall. Was (2026-09-25):
  //   pathUnit ? SESSION_LENGTH : full ? Math.min(FULL_SESSION_LENGTH, available) : SESSION_LENGTH
  const sessionLength = full ? Math.min(FULL_SESSION_LENGTH, available) : SESSION_LENGTH

  const start = async () => {
    const ok = await quota.consume()
    if (!ok) return
    // Was: buildSentenceSession(SESSION_LENGTH, group)
    setSession(buildSentenceSession(sessionLength, group, { freeOnly, unitIds }))
    setIndex(0)
    setPlaced([])
    setResult(null)
    setHint(null)
    setScore(0)
    setMisses(0)
    setFailed(false)
    setPoints(0)
    setWordStats({ correct: 0, total: 0 })
    setWordResult(null)
    setStruggles({}) // a new session starts with a clean log
    setPhase('active')
  }

  const place = (chip) => {
    if (result) return
    // Slots full — with decoy chips (u-so-then) the bank never empties, so without this a
    // leftover decoy could be tapped onto the end of a finished answer. 2026-09-28.
    if (exercise && placed.length >= exercise.tokens.length) return
    setPlaced((p) => [...p, chip])
  }

  const unplace = (chip) => {
    if (result) return
    setPlaced((p) => p.filter((c) => c.id !== chip.id))
  }

  const check = () => {
    const correct = isSentenceCorrect(placed, exercise)
    const words = wordAccuracy(placed, exercise)
    setResult(correct ? 'correct' : 'incorrect')
    // Only look for a reason when they got it wrong — and only report one.
    // Was: setHint(correct ? null : grammarHint(placed, exercise)) — now kept in `found` so the
    // struggle log below can use the same hint without working it out twice.
    const found = correct ? null : grammarHint(placed, exercise)
    setHint(found)
    // Struggle log: copy the old log (...log), then set this hint's entry with its count + 1.
    // `log[found.id]?.count || 0` is 0 the first time (no entry yet → undefined → 0).
    if (found) {
      setStruggles((log) => ({
        ...log,
        [found.id]: {
          title: found.title,
          lessonHref: found.lessonHref,
          lessonLabel: found.lessonLabel,
          count: (log[found.id]?.count || 0) + 1,
        },
      }))
      // Saved log: recorded at Check (not at the end), so a session the learner quits halfway
      // still counts the mistakes they made.
      struggleLog.record(found)
    }
    setWordResult(words)
    setWordStats((w) => ({ correct: w.correct + words.correct, total: w.total + words.total }))
    if (correct) {
      setScore((s) => s + 1)
      setPoints((p) => p + pointsForExercise(exercise))
    } else {
      setMisses((m) => m + 1)
    }
  }

  const next = () => {
    setBankHeight(0) // different sentence, different bank height
    setPlaced([])
    setResult(null)
    setHint(null)
    setWordResult(null)
    // ⚠️ THE FAIL RULE — the THIRD miss ends the session here, as a fail. `misses`
    // already counts the sentence just checked (check() flushed before Next).
    // A failed session never ticks the path step and never earns the bonus.
    if (misses > MAX_MISSES) {
      setFailed(true)
      setPhase('done')
      return
    }
    if (index + 1 >= session.length) {
      // `score` already reflects the sentence just checked (check() ran and
      // flushed before this button could be pressed) — so this is the same
      // "was every sentence right" test the results screen uses for `perfect`.
      if (score === session.length) setPoints((p) => p + PERFECT_BONUS)
      // Finishing a session IS the unit's sentence step — practice, not a test,
      // so it is not gated on a score. The quiz step is the one that grades.
      // ⚠️ A FULL session only (2026-09-25) — the 5-sentence taste is not a
      // finished step. Was: if (pathUnit) markStepComplete(…)
      if (pathUnit && full) markStepComplete(`path:${pathUnit.id}:sentences`)
      setPhase('done')
    } else {
      setIndex((i) => i + 1)
    }
  }

  if (!groupOpen) {
    return (
      <TabScreen background="bg-cream-50">
        <Breadcrumbs items={crumbs} />
        <PaywallGate tier="pro" contentLabel="This drill is part of KawmHmong Pro">{null}</PaywallGate>
      </TabScreen>
    )
  }

  if (quota.exhausted && phase !== 'active') {
    return (
      <TabScreen background="bg-cream-50">
        <Breadcrumbs items={crumbs} />
        {/* onReward — 2026-11-13: the rewarded ad gives 3 rounds back (ADS_ENABLED). */}
        <QuotaWall onReward={() => quota.grant(3)} />
      </TabScreen>
    )
  }

  // ── intro ─────────────────────────────────────────────────────────────────
  if (phase === 'idle') {
    return (
      <TabScreen fill background="bg-cream-50">
        {/* Breadcrumbs sit INSIDE the sheet now — above it they floated on the
            seafoam band this change exists to remove. */}
        <View style={sheetStyle} className={SHEET}>
        <Breadcrumbs items={crumbs} />
        <View className="items-center mb-6">
          <View className="flex-row items-center gap-3 mb-2">
            <Text className="font-serif text-3xl text-stone-900 text-center">{groupTitle}</Text>
            <QuotaBadge {...quota} label="left today" />
          </View>
          <Text className="text-sm font-medium text-stone-700 text-center leading-snug">
            You’ll see an English meaning and the Hmong words, shuffled. Tap them back
            into order. {available} sentences, drawn from the examples on the words you study.
          </Text>
        </View>

        <View className={`${CARD} p-5 mb-6 items-center`}>
          <Text className="text-xs uppercase tracking-wider text-clay-600 mb-3">
            Words are colour-coded
          </Text>
          <Legend />
          <Text className="text-xs font-medium text-stone-600 mt-3 text-center">
            Get one wrong and the rule behind it is explained. More than {MAX_MISSES} wrong and the session is a fail.
          </Text>
        </View>

        <View className="items-center">
          <Button size="lg" onPress={start} disabled={!quota.ready}>
            Start {sessionLength} sentences
          </Button>
          {!full && (
            <Text className="text-xs font-medium text-stone-600 mt-3 text-center">
              Free sessions are {SESSION_LENGTH} sentences. Pro plays the full set.
            </Text>
          )}
        </View>
        </View>
      </TabScreen>
    )
  }

  // ── results ───────────────────────────────────────────────────────────────
  if (phase === 'done') {
    // The confetti condition IS "did they get every sentence right" — with the
    // default SESSION_LENGTH that's "5 correct", but it's compared against
    // session.length (not the constant) so a shorter session — fewer than
    // SESSION_LENGTH exercises existed for this group — still gets a truthful
    // "perfect", never a confetti drop that undercounts what was actually asked.
    const perfect = !failed && score === session.length
    // A failed session stopped early, so it is scored out of the sentences asked.
    const asked = failed ? index + 1 : session.length
    // Words placed correctly across the WHOLE session, including chips inside
    // sentences that were ultimately wrong — a 90% word-accuracy session reads
    // very differently from a 90% SENTENCE-accuracy one, and this is the number
    // that says so.
    const wordPct = wordStats.total ? Math.round((100 * wordStats.correct) / wordStats.total) : 0
    // Struggle log → a list for the screen. Object.entries turns { id: info } into [[id, info], …];
    // sort puts the most-repeated mistake first; slice(0, 3) keeps the top three, because this screen
    // doesn't scroll (scroll={false}) and a long list would push the buttons off it.
    const topStruggles = Object.entries(struggles)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 3)
    return (
      <TabScreen scroll={false} background="bg-cream-50">
        <View style={sheetStyle} className={`flex-1 justify-center items-center ${SHEET}`}>
          {/* {perfect && <Confetti />} — confetti is for milestones only since 2026-11-13 (unit / lesson / story / Pro); a routine drill is not one. TO RESTORE: uncomment. */}
          <View className={`${CARD} w-full max-w-md p-7 items-center`}>
            <ResultEmblem perfect={perfect} />

            <Text className="font-serif text-3xl text-stone-900 mt-4 mb-1 text-center">
              {failed ? 'Not this time' : perfect ? 'All correct' /* was 'All correct! 🎉' — 2026-11-13 */ : 'Session complete'}
            </Text>
            <Text className="text-sm font-medium text-stone-600 mb-5 text-center">
              {failed
                ? `More than ${MAX_MISSES} sentences were wrong, so this session is a fail. Try again: the words are the same, the order is up to you.`
                : perfect
                ? 'A perfect run — every sentence, every word.'
                : "Here's the breakdown — every session adds up."}
            </Text>

            {/* Three numbers, not three sentences. `score` (pass/fail) and
                `wordPct` (partial credit, see wordAccuracy in sentenceBuilder.js)
                are genuinely different measurements — a scrambled-but-close
                session can read as e.g. "1 of 5" here and "80%" there, and both
                are true at once. Points folds difficulty + the perfect bonus
                into the one number worth feeling good about. */}
            <View className="flex-row gap-2.5 w-full mb-5">
              <ResultStat icon="check" tone="ocean" value={`${score}/${asked}`} label="Sentences" />
              <ResultStat icon="star" tone="blush" value={`${wordPct}%`} label="Word accuracy" />
              <ResultStat icon="trophy" tone="clay" value={points} label="Points" />
            </View>

            {/* WHAT TRIPPED YOU UP — the struggle log (2026-12-02, see `struggles` above). Only when
                a hint fired this session. Plain rows, same footprint as the rest of the card — no
                banner (memory: no decorative banners). Each row links to the rule's lesson. */}
            {topStruggles.length > 0 && (
              <View className="w-full mb-5">
                <Text className="text-xs font-semibold uppercase text-stone-500 mb-2 text-center">
                  What tripped you up
                </Text>
                {topStruggles.map(([id, s]) => (
                  <Link key={id} href={s.lessonHref} asChild>
                    <Pressable
                      className="flex-row items-center justify-between rounded-md bg-cream-100 px-4 py-2.5 mb-2 active:opacity-70"
                      accessibilityRole="link"
                      accessibilityLabel={`${s.title}, ${s.count} times. Open the ${s.lessonLabel}.`}
                    >
                      <Text className="flex-1 text-sm font-semibold text-stone-800 mr-2">{s.title}</Text>
                      <Text className="text-sm font-semibold text-stone-600">
                        {s.count > 1 ? `${s.count}× ` : ''}→
                      </Text>
                    </Pressable>
                  </Link>
                ))}
              </View>
            )}

            {perfect && (
              <View className="rounded-full bg-lime-200 px-3 py-1.5 mb-6">
                <Text className="text-xs font-bold uppercase tracking-wide text-lime-900">
                  +{PERFECT_BONUS} perfect bonus included
                </Text>
              </View>
            )}

            <View className={`w-full gap-3 ${perfect ? '' : 'mt-1'}`}>
              {/* ⚠️ THE PAYWALL — 2026-09-25. A free learner who finishes the
                  taste is offered the full set first, above "Another". In a path
                  unit this also explains why the step is not ticked. */}
              {!full && (
                <>
                  <Text className="text-sm font-medium text-stone-700 text-center">
                    {pathUnit
                      ? `That was a ${SESSION_LENGTH}-sentence taste. Finish the full set with Pro to complete this step.`
                      : `That was a ${SESSION_LENGTH}-sentence taste. Pro plays the full set — up to ${FULL_SESSION_LENGTH} at a time.`}
                  </Text>
                  <Link href="/paywall" asChild>
                    <Button size="lg">See Pro</Button>
                  </Link>
                </>
              )}
              {!quota.exhausted && (
                <Button size="lg" variant={full || failed ? 'primary' : 'secondary'} onPress={start}>
                  {/* Was: Another {SESSION_LENGTH} */}
                  {failed ? 'Try again' : `Another ${sessionLength}`}
                </Button>
              )}
              {/* 2026-09-26 (author): a finished drill returns to the SENTENCE
                  BUILDER hub, where the next drill is one tap away — not to
                  Words. Was: '/words' / 'Back to Words'. A path unit's session
                  still returns to its unit, where its other steps are. */}
              <Link href={pathUnit ? `/path/${pathUnit.id}` : '/words/sentences'} asChild>
                <Button size="lg" variant="secondary">{pathUnit ? 'Back to the unit' : 'Back to the sentence builder'}</Button>
              </Link>
            </View>
          </View>
        </View>
      </TabScreen>
    )
  }

  // ── active ────────────────────────────────────────────────────────────────
  const remaining = exercise.chips.filter((c) => !placed.some((p) => p.id === c.id))
  // Unused since Check became always-enabled (2026-11-25). Kept for a restore.
  // const complete = placed.length === exercise.tokens.length

  // Was: <TabScreen> — fill + background so the cream reaches every edge (2026-09-25).
  return (
    <TabScreen fill background="bg-cream-50">
      {/* Inside the sheet — see the idle phase above. */}
      <View style={sheetStyle} className={SHEET}>
      <Breadcrumbs items={crumbs} />
      {/* ⚠️ ONE ROW OF CHROME, NOT THREE. The counters, the quota badge and the
          progress bar each had their own row, so four bands of status sat
          between the breadcrumbs and the sentence you are actually here to
          build. Everything below is unchanged in CONTENT — the badge still
          shows mid-drill (added 2026-09-12 deliberately: seeing "1 left today"
          while playing is what makes the cap legible instead of a surprise at
          the start of the next session) — it just shares a line now.

          flex-wrap rather than a fixed row: on a narrow phone the badge drops
          to its own line instead of squeezing the counters. */}
      {/* ⚠️ TRIMMED TO TWO THINGS — 2026-10-19 (the author: "everything is disorganized …
          duolingo style"). It carried FIVE: "Sentence 3 of 5 · 2 correct · 1/3 misses ·
          40 pts · [2 left today]", wrapped onto two or three lines on a phone — and
          because the numbers grow (9→10 correct, 40→100 pts) the wrap point MOVED between
          sentences, so the header visibly rearranged itself mid-drill.
          What is left is what a learner needs WHILE PLAYING: how far through they are,
          and how close they are to failing. `score` and `points` were duplication — the
          results card at the end shows Sentences, Word accuracy and Points as its three
          stats, which is where a number you cannot act on belongs.
          Was: counters row (5 items, flex-wrap) + ProgressBar underneath.
          ⚠️ The quota badge was deliberately mid-drill (2026-09-12: "seeing '1 left today'
          while playing is what makes the cap legible instead of a surprise"), so it stays
          — just on the same line as the counter rather than competing in the middle. */}
      {/* Spaced out 2026-11-26 (author: "space everything out for the sentence builder, make the UI a bit better"): more room between every block and between chips. Was mb-4 here. */}
      <View className="mb-6">
        <View className="flex-row items-center justify-between gap-3 mb-2.5">
          <Text className="text-sm font-semibold text-stone-800">
            {index + 1} / {session.length}
          </Text>
          <View className="flex-row items-center gap-3">
            {/* The fail rule, visible while playing (2026-09-26): the third miss ends it. */}
            <Text className={`text-sm font-bold ${misses >= MAX_MISSES ? 'text-clay-700' : 'text-stone-600'}`}>
              {misses}/{MAX_MISSES} misses
            </Text>
            <QuotaBadge {...quota} label="left today" />
          </View>
        </View>
        <ProgressBar value={index} max={session.length} size="sm" />
      </View>

      {/* THE PROMPT — the English, and nothing else.
          ⚠️ TWO LINES REMOVED FROM THIS CARD, and the second one matters.

          · "BUILD THIS" — an eyebrow labelling a sentence that sits above an
            empty slot. The screen already says it.
          · "from Animals · teaches 'miv'" — moved to the feedback panel, where
            it is context worth reading. Here it was A HINT: naming the word the
            exercise teaches tells you one of the Hmong chips before you start,
            which is the answer leaking into the question. */}
      <View className={`${CARD} px-5 py-6 mb-5 items-center`}>{/* was p-4 mb-3 (2026-11-26) */}
        <Text className="font-serif text-2xl text-stone-900 leading-snug text-center">
          {exercise.english}
        </Text>
        {/* Decoy chips (u-so-then, 2026-09-28): say so, or the leftover chip reads as a bug. */}
        {exercise.hasDecoys && (
          <Text className="text-xs font-medium text-stone-600 mt-2 text-center">
            Careful: some of the words below don’t belong in this sentence.
          </Text>
        )}
      </View>




      {/* The tray. Dashed while empty so it reads as a slot to fill. */}
      <View
        // ⚠️ min-h DROPPED 112 → 88 to follow the chips down. It exists so the
        // tray does not jump in height when the first chip lands, so it has to
        // track roughly one row of chips — and a row just lost 12px of padding.
        // Left at 112 it would have opened a band of dead space above the bank.
        className={`rounded-md p-5 mb-6 min-h-[96px] justify-center ${
          placed.length === 0
            ? 'border-2 border-dashed border-cream-400 bg-cream-50/60'
            : CARD
        }`}
      >
        {placed.length === 0 ? (
          // ⚠️ FIRST SENTENCE ONLY. This is an instruction, and an instruction
          // you have already followed four times is furniture. After that the
          // dashed outline alone says "put things here" — which is the whole
          // reason the tray is dashed.
          <Text className="text-sm font-medium text-stone-600 text-center">
            {index === 0 ? 'Tap the words below to build the sentence.' : ' '}
          </Text>
        ) : (
          <View className="flex-row flex-wrap gap-x-3 gap-y-4 justify-center">
            {placed.map((chip) => (
              <Chip key={chip.id} chip={chip} placed onPress={() => unplace(chip)} disabled={Boolean(result)} />
            ))}
          </View>
        )}
      </View>

      {/* The bank. ALWAYS mounted, even when empty — see bankHeight above.
          Unmounting it is what made the buttons jump. */}
      <View
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height
          setBankHeight((cur) => (h > cur ? h : cur))
        }}
        // ⚠️ The reserved height and the margin BOTH drop once a result is in.
        // They exist to stop Check and Clear drifting while chips are being
        // used; after Check is pressed there is nothing left to hold still, and
        // Check is only enabled when every token is placed — so the bank is
        // always empty here. Keeping the space just pushes the verdict a bank's
        // height down the screen, away from where the eye already is.
        style={bankHeight && !result ? { minHeight: bankHeight } : undefined}
        className={`flex-row flex-wrap gap-x-3 gap-y-4 justify-center ${result ? '' : 'mb-8'}`}
      >
        {remaining.map((chip) => (
          <Chip key={chip.id} chip={chip} onPress={() => place(chip)} disabled={Boolean(result)} />
        ))}
      </View>

      {!result && (
        <View className="gap-3">
          {/* ALWAYS ENABLED — 2026-11-25 (author: "check needs to be open at all times to
              prevent cheating … this applies for every other builder"). Unlocking only at the
              answer's exact chip count told the learner how many words it had, and with decoy
              chips that gives the answer away. Extra / missing chips are simply wrong.
              Was: disabled={!complete} */}
          <Button size="xl" onPress={check}>
            Check
          </Button>
          {placed.length > 0 && (
            // ⚠️ STILL FILLED, STILL BELOW — both were deliberate and neither
            // changed. A ghost Clear disappeared into the page, and putting it
            // BESIDE Check made the two read as equals when one is the point of
            // the screen and the other is an undo.
            //
            // What changed is only its SIZE: full-width danger-red for an undo
            // shouted louder than Check did, which is the opposite of the
            // hierarchy the two rules above were protecting. Small and centred
            // keeps it findable without competing.
            <View className="items-center">
              <Button size="sm" variant="danger" onPress={() => setPlaced([])}>
                Clear
              </Button>
            </View>
          )}
        </View>
      )}

      {result && (
        <View
          className={`rounded-md p-6 mt-2 items-center ${
            result === 'correct' ? 'bg-lime-200' : 'bg-cream-200 border border-cream-400'
          }`}
        >
          <Text
            className={`text-lg font-bold mb-3 text-center ${
              result === 'correct' ? 'text-lime-900' : 'text-stone-900'
            }`}
          >
            {result === 'correct' ? 'Correct ✓' : 'Not quite'}
          </Text>

          
            {/* CompareRows implementation */}

          {result === "incorrect" && (

            <View className="mb-4 w-full align-center justify-center">
            
              <CompareRows placed={placed} tokens={exercise.tokens} culprits={hint?.words || []} />
              
              <SentenceGrammar hmong={exercise.hmong} key={exercise.id}/>
            </View>
            

          )}




          {/* Partial credit — how close the wrong build actually was. Skipped
              on a correct answer: "5 of 5 words" would just restate "Correct". */}
          {result === 'incorrect' && wordResult && (
            <Text className="text-xs font-medium text-stone-600 mb-2 text-center">
              {wordResult.correct} of {wordResult.total} words in the right spot
            </Text>
          )}
          {/* The answer, with the punctuation the chips leave out. */}
          <Text
            className={`font-serif text-2xl mb-1.5 text-center ${
              result === 'correct' ? 'text-lime-900' : 'text-stone-900'
            }`}
          >
            {exercise.hmong}
          </Text>
        
          <Text
            className={`text-sm text-center ${
              result === 'correct' ? 'text-lime-900/80' : 'text-stone-700'
            }`}
          >
            {exercise.english}
          </Text>

          {/* ⚠️ CONTINUE SITS DIRECTLY UNDER THE ANSWER — reordered 2026-10-19.
              The panel used to run: verdict · partial credit · Hmong · English · source
              line · grammar hint card · words dropdown · button. Seven blocks, so the
              button landed at a different height every time and often below the fold —
              on a wrong answer with a grammar hint, off-screen entirely.
              Now the answer and the way forward are one unit, and everything optional
              moved BELOW the button: the source line, the rule, the word-by-word
              breakdown. Nothing was removed, and the reading order still works — you
              read the answer, you continue, or you stay and look at why. */}
          <View className="mt-5 w-full">
            <Button size="xl" onPress={next}>
              {index + 1 >= session.length ? 'Finish' : 'Next sentence'}
            </Button>
          </View>

          {/* Moved here from the prompt card — see the comment there. AFTER the
              answer this is context ("so that was the Animals set, and the word
              it was teaching is miv"); BEFORE it, it was a free hint. */}
          <Text
            className={`text-xs font-medium mt-4 text-center ${
              result === 'correct' ? 'text-lime-900/70' : 'text-stone-600'
            }`}
          >
            from {exercise.categoryTitle} · teaches “{exercise.word}”
          </Text>

          {hint && <GrammarHintCard hint={hint} />}

          {/* The words of THIS sentence, in order, each with its meaning and a link to
              its dictionary page — a dropdown, closed by default (2026-09-27). */}
          <SentenceWords tokens={exercise.tokens} tone={result === 'correct' ? 'correct' : 'neutral'} />
        </View>
      )}
      </View>
      {/* The leave confirmation (2026-11-26, see useExitGuard above). */}
      <ConfirmModal
        visible={exitGuard.asking}
        title="Leave this session?"
        message="You'll lose your place in these sentences and this session's score."
        confirmLabel="Leave"
        cancelLabel="Keep going"
        destructive
        onConfirm={exitGuard.confirm}
        onCancel={exitGuard.cancel}
      />
    </TabScreen>
  )
}

// A word. Bigger and bolder than body text — these are the controls AND the
// content. The tint and the label come from the part of speech, when the
// vocabulary knows one; an untagged word gets neutral cream and no label, which
// is the honest way to say "we're not sure".
// ⚠️ FOUNDATIONS TILES — 2026-11-26 (author: "make the sentence builder have the same UI as the
// words in reference / Foundations"). The chips now use the Foundations word tiles (TranslateStep,
// WordBuildStep): rounded-xl, a 2px border with a thick 5px bottom edge, a white tile with dark
// text in the bank, a clay outline and clay text once placed. The part-of-speech LABEL under the
// word stays (it teaches); the part-of-speech TINTED BACKGROUNDS are gone so every tile matches.
// Was: rounded-md, a 1px border, the background tinted by part of speech (POS_STYLES chip /
// placed), text-2xl bold.
const TILE = { borderWidth: 2, borderBottomWidth: 5, maxWidth: '100%' }

function Chip({ chip, placed = false, onPress, disabled }) {
  const tag = tagOf(chip.text)
  const style = tag ? POS_STYLES[tag] : null
  // Was: const skin = style ? (placed ? style.placed : style.chip) : (placed ? 'bg-cream-300 border-cream-500' : 'bg-cream-100 border-cream-300')
  const skin = placed ? 'bg-cream-100 border-clay-600' : 'bg-cream-50 border-stone-300'

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      // maxWidth as a static style OBJECT (never a style function — NativeWind
      // drops those on native). Without it a chip whose LABEL is wider than the
      // row — "Classifier" is wider than most Hmong words — can push past the
      // edge instead of wrapping to the next line.
      style={TILE} // + the Foundations tile border (2026-11-26). Was: { maxWidth: '100%' }
      // ⚠️ py-2.5, NOT py-4 — reduced 2026-09-16. The chips read as too tall:
      // 16px above and below a 24px word is more air than word, and with nine
      // chips wrapping to three rows it pushed Check down the screen.
      //
      // ⚠️ THE HORIZONTAL SIZE IS UNCHANGED ON PURPOSE. px-4 and min-w-[76px]
      // are what keep a chip a comfortable tap target and stop a two-letter
      // word ("ib") becoming a sliver — and min-w is also what the part-of-
      // speech LABEL needs, since "Classifier" is wider than every Hmong token
      // in the set. Only the vertical padding was excessive.
      // rounded-xl + no `border` class (the widths are in TILE), 2026-11-26. Was: rounded-md border …
      className={`rounded-xl px-4 py-2.5 min-w-[76px] items-center justify-center active:opacity-70 ${skin}`}
      accessibilityRole="button"
      accessibilityLabel={`${placed ? 'Remove' : 'Add'} ${chip.text}${tag ? `, ${style.name}` : ''}`}
    >
      {/* Foundations type: text-xl semibold; clay once placed (2026-11-26). Was: text-2xl font-bold text-stone-900 */}
      <Text className={`text-xl font-semibold text-center ${placed ? 'text-clay-700' : 'text-stone-900'}`}>{chip.text}</Text>
      {style && (
        // NO `tracking-wider` here. letterSpacing puts the trailing gap INSIDE
        // the text box, so on Android the last letter of "CLASSIFIER" gets
        // clipped and the label sits visibly off-centre. Uppercase + semibold
        // does the same job without the cut.
        <Text className={`text-xs uppercase font-semibold mt-0.5 text-center ${style.label}`}>
          {style.name}
        </Text>
      )}
    </Pressable>
  )
}

function Legend() {
  return (
    <View className="flex-row flex-wrap gap-2 justify-center">
      {POS_ORDER.map((tag) => {
        const s = POS_STYLES[tag]
        return (
          // Matches the Foundations tiles now (2026-11-26): plain tile, the label keeps its colour.
          // Was: className={`rounded-md border px-3 py-1.5 items-center ${s.chip}`}
          <View key={tag} style={TILE} className="rounded-xl bg-cream-50 border-stone-300 px-3 py-1.5 items-center">
            {/* Same no-letterSpacing rule as the chips — these are the key to
                them, so they have to look identical. */}
            <Text className={`text-xs uppercase font-semibold text-center ${s.label}`}>
              {s.name}
            </Text>
          </View>
        )
      })}
    </View>
  )
}

// ⚠️ ResultEmblem and ResultStat MOVED OUT on 2026-09-20 to
// src/components/common/ResultStats.jsx, unchanged — the typing drill ends in
// the same results card and the two must not drift apart. Imported at the top.

// The flashing (i). It pulses because it appears mid-drill, under an answer the
// learner is already reading — a static badge in a busy panel gets skipped.
// Inline styles, not className: this is an Animated.View, and NativeWind's
// interop is unreliable on animated nodes (same reason StatusBadge does it).
function FlashingInfo({ theme }) {
  const pulse = useRef(new Animated.Value(1)).current

  useEffect(() => {
    // ⚠️ THREE PULSES, THEN IT SETTLES — 2026-10-19. It used to loop forever, so it was
    // still blinking while the learner read the answer underneath it: an element that
    // never stops moving stops meaning "look here" and starts meaning "something is
    // wrong with this app". Three cycles is enough to catch the eye on arrival, which is
    // the job the comment above describes.
    // Was: Animated.loop(sequence) with no iteration count.
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.3, duration: 650, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 650, useNativeDriver: true }),
      ]),
      { iterations: 3 }
    )
    loop.start()
    return () => loop.stop()
  }, [pulse])

  const t = THEME_TOKENS[theme] || THEME_TOKENS.light
  return (
    <Animated.View
      style={{
        opacity: pulse,
        height: 44,
        width: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: `rgb(${t['--c-clay-600']})`,
      }}
    >
      <Text style={{ color: `rgb(${t['--c-cream-50']})`, fontSize: 22, fontWeight: '700' }}>i</Text>
    </Animated.View>
  )
}

// Why the answer was wrong, in one rule, with the lesson behind it one tap away.
function GrammarHintCard({ hint }) {
  const { theme } = useTheme()

  return (
    <View className={`${CARD} p-5 mt-5 items-center w-full`}>
      <Link href={hint.lessonHref} asChild>
        <Pressable
          className="items-center active:opacity-80"
          accessibilityRole="link"
          accessibilityLabel={`${hint.title}. Open the ${hint.lessonLabel}.`}
        >
          <FlashingInfo theme={theme} />
        </Pressable>
      </Link>

      <Text className="font-serif text-xl text-stone-900 mt-3 text-center">{hint.title}</Text>
      <Text className="text-sm font-medium text-stone-700 mt-2 text-center leading-snug">
        {hint.body}
      </Text>

      <Link href={hint.lessonHref} asChild>
        <Button size="sm" className="mt-4">
          {hint.lessonLabel} →
        </Button>
      </Link>
    </View>
  )
}

// The BASE crumbs. The screen appends the group name, and "Sentence builder"
// now links to the hub at /words/sentences rather than being a dead label.
const CRUMBS = [
  { label: 'Home', to: '/' },
  { label: 'Words', to: '/words' },
  { label: 'Sentence builder', to: '/words/sentences' },
]
