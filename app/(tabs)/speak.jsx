import { useState, useEffect } from 'react' // + useEffect for the ?tab= deep link (2026-11-25)
import { View, Text, Pressable } from 'react-native'
import { Link, useLocalSearchParams } from 'expo-router' // + useLocalSearchParams (2026-11-25)
import TabScreen from '../../src/components/TabScreen.jsx'
import PageIntro from '../../src/components/ui/PageIntro.jsx'
import InfoModal from '../../src/components/common/InfoModal.jsx'
import SegmentedTabs from '../../src/components/common/SegmentedTabs.jsx'
import { useOnce } from '../../src/lib/useOnce.js'
import { speakGroups, allPhrases, speakStepId } from '../../src/data/speak.js'
import {
  visibleSpeakCategories,
  categoryLessons,
  speakLessons,
  categoryProgress,
  FREE_LESSON_COUNT,
} from '../../src/data/speakLessons.js'
import { isAdmin } from '../../src/lib/admin.js'
import { practiceTopics, topicLessons, lessonIsReady } from '../../src/data/vocabPractice.js'
import { wordFamilies } from '../../src/data/wordFamilies.js'
// import { pickOfTheDay } from '../../src/lib/daily.js' // daily phrase, commented out 2026-08-29
import { useProgress } from '../../src/hooks/useProgress.js'
import { useAuth } from '../../src/context/AuthContext.jsx'
import { useSubscription } from '../../src/context/SubscriptionContext.jsx'
import { useDailyQuota } from '../../src/hooks/useDailyQuota.js'
import { quotaLimit } from '../../src/lib/quotaLimits.js'
import QuotaBadge from '../../src/components/common/QuotaBadge.jsx'
import Icon from '../../src/components/ui/Icon.jsx'
import { SPEAK_ENABLED } from '../../src/lib/launch.js'
import SpeakComingSoon from '../../src/components/speak/SpeakComingSoon.jsx'
import Eyebrow from '../../src/components/ui/Eyebrow.jsx'
import VoiceToggle from '../../src/components/reference/VoiceToggle.jsx'
import { useVoicePrefs } from '../../src/lib/voicePrefs.js'

// ⚠️ CARD BORDER REMOVED HERE — 2026-08-29. The 1px cream hairline
// (`border` + `border-cream-200`) read too dark on cream; shadow-warm and the
// background contrast do the separating now.
//
// A className is a STRING — one class inside it cannot be commented out, so the
// token was deleted and this note is the record.
// TO RESTORE: re-add those two classes to the card classNames below.

// Speak hub — FOUR TABS over one screen.
//
// ── Why tabs (2026-08-29) ───────────────────────────────────────────────────
// The page used to be four stacked sections in one long scroll: daily phrase,
// word families, conversations, phrase groups. Everything was visible and
// nothing was findable — Conversations, the flagship, sat THIRD, below a
// section that is drilling practice.
//
// Tabs fix the ordering problem and the length problem at once:
//   • Conversations is first and is the default. It is what the module is FOR.
//   • Each tab is one kind of thing, so a card's meaning is obvious from where
//     it lives rather than from a paragraph above it.
//   • Nothing was deleted; it is all one tap away instead of one long scroll.
//
// ⚠️ Tabs are NOT navigation here. The screen stays put and swaps its body.
// Tapping a CARD is what enters something: a category (/speak/category/…) or a
// drill (/speak/group/…). No lesson opens directly from this screen.
//
// ⚠️ CONVERSATIONS SHOWS CATEGORIES, NOT LESSONS. The course is heading for
// ~200 lessons; a flat list of 200 cards is not a screen. Categories are the
// shelf, /speak/category/[id] is the shelf's contents.
//
// Groups carry `category` in src/data/speak.js, so a new group appears in the
// right tab automatically — this file never hardcodes group ids.
// ⚠️ NUMBERED AND REORDERED — 2026-12-06 (author: "make the speak section have a more linear
// UI … structured and the user can identify where to go", then picked "numbered tabs, but with a
// more better learning-ish ui"). The 2026-11-26 change made Speak OPEN on Vocab, but the bar still
// read Conversations · Vocab · Alphabet, so it opened on the middle tab with no order shown.
// Now the bar IS the order: 1 Vocab → 2 Alphabet → 3 Conversations, the same order STEPS (below)
// describes. Ids unchanged (they're keys for ?tab=, counts and the render branches).
// The old array is kept, commented, under this one. TO RESTORE: swap them back.
const TABS = [
  { id: 'practice', label: '1 · Vocab' },
  { id: 'tones', label: '2 · Alphabet' },
  { id: 'conversations', label: '3 · Conversations' },
]

// Each step's header inside its tab: where you are in the order, and what the step is for.
const STEPS = {
  practice: { n: 1, title: 'Vocab', blurb: 'Start here. A few words at a time: hear them, say them, then quick checks.' },
  tones: { n: 2, title: 'Alphabet', blurb: 'Every tone, consonant and vowel on its own. Always free.' },
  conversations: { n: 3, title: 'Conversations', blurb: `Put it together in guided lessons. First ${FREE_LESSON_COUNT} free.` },
}
const STEP_ORDER = ['practice', 'tones', 'conversations']

// eslint-disable-next-line no-unused-vars
const TABS_BEFORE_2026_12_06 = [
  // 'conversations' first AND default — see above. It holds guided lessons and
  // NOTHING else: mixing drills in was what made the flagship hard to find.
  { id: 'conversations', label: 'Conversations' },
  // ⚠️ VOCAB REPLACES DRILLS — 2026-11-19 (author: "This vocab speaking will
  // replace the drills section. Archive the current drills, do not delete them").
  // Vocab Practice = topics → sections → lessons, src/data/vocabPractice.js.
  // Guide: notes/2026-11-19-vocab-practice-skeleton.md.
  { id: 'practice', label: 'Vocab' },
  // 🗄️ ARCHIVED — the old Drills tab. Hidden from learners, still shown to ADMINS
  // as "Old drills" (see ARCHIVED_DRILLS_TAB below) so both can be tested side
  // by side. Nothing behind it was deleted: the cards, /speak/group/[groupId],
  // and the phrase/grammar groups in src/data/speak.js all still exist.
  // TO RESTORE FOR EVERYONE: uncomment this line and change `tab === 'drills' && admin`
  // below back to `tab === 'drills'`.
  //
  // ⚠️ ONE TAB FOR BOTH CATEGORIES — 2026-10-23. Was two: 'phrases' and
  // 'grammar'. Same activity, split by subject, two cards a tab.
  // { id: 'drills', label: 'Drills' },
  // Labelled 'Alphabet' because the tab holds consonants, vowels AND tones —
  // 'Tones' undersold two thirds of it. The id stays 'tones': it is the key
  // for byCategory(), counts and the render branch, and is never displayed.
  { id: 'tones', label: 'Alphabet' },
]

// Admin-only, appended last so learners' tab order is unchanged. See above.
const ARCHIVED_DRILLS_TAB = { id: 'drills', label: 'Old drills' }

export default function Speak() {

  // Opens on Vocab (Foundations) — 2026-11-26, the "more linear" order: Foundations comes first,
  // Conversations last. Was: useState('conversations')
  const [tab, setTab] = useState('practice')
  // ?tab=<id> opens a tab directly — 2026-11-25, so Foundations' alphabet card can open the
  // Alphabet tab ('tones') as the pronunciation lab. Same idea as Reference's ?tab=.
  const { tab: tabParam } = useLocalSearchParams()
  useEffect(() => {
    if (tabParam && TABS.some((t) => t.id === String(tabParam))) setTab(String(tabParam))
  }, [tabParam])
  const { voice, setVoice } = useVoicePrefs()
  const { completedSteps, completedLessons = [] } = useProgress()
  const { user } = useAuth()
  const admin = isAdmin(user)
  const { isPro } = useSubscription()
  const speakQuota = useDailyQuota('speak', quotaLimit('speak', user.isGuest), {
    enabled: !isPro,
    scope: user?.id || 'guest',
  })
  const beta = useOnce('speak-beta') // the experimental-scoring notice, shown once

  // ⚠️ THE SPEAK_ENABLED GUARD MOVED BELOW THE HOOKS — 2026-09-12.
  //
  // It used to be the first line of the component, which is a rules-of-hooks
  // violation: a return above a hook changes the hook COUNT between renders, and
  // React matches state to hooks by call order. It happened to be harmless
  // because SPEAK_ENABLED is a module constant — the branch is identical for the
  // life of the process, so the count never actually varies.
  //
  // "Harmless because of a fact somewhere else" is the shape of a bug with a
  // delay on it: the day that flag becomes stateful (a remote config, a dev
  // toggle, an A/B flag) every hook below it binds to the wrong slot. The same
  // trap is documented in the reader and in
  // notes/2026-08-17-page-info-modal-swipe-gesture.md.
  //
  // Running the hooks and then returning costs one render of work that is thrown
  // away, on a screen that is switched off.
  //
  // v1 launch: if Speak scoring is off, the whole section is "coming soon".
  if (!SPEAK_ENABLED) return <SpeakComingSoon />

  const phrases = allPhrases()
  const total = phrases.length
  const practiced = phrases.filter((p) => completedSteps.includes(speakStepId(p.id))).length

  // Daily phrase — commented out along with its card below (2026-08-29).
  // const daily = pickOfTheDay(phrases, 'speak-daily')
  // const dailyDone = daily && completedSteps.includes(speakStepId(daily.id))

  // Filter by category rather than by id, so adding a group to speak.js is a
  // data change and never a change here.
  const byCategory = (c) => speakGroups.filter((g) => g.category === c)
  const phraseGroups = byCategory('phrases')
  const grammarGroups = byCategory('grammar')
  // Unused since the tone drills became families (2026-11-22); kept for a restore.
  // const toneGroups = byCategory('tones')

  // The Alphabet tab's letter drills, split by what they teach. `kind` is set
  // where the families are derived (src/data/wordFamilies.js) from the Reference
  // groups, so this needs no list to keep in step: a new consonant or vowel
  // group in reference.js appears in the right section on its own.
  // A family of any other kind (a tone or phrase contrast set, which the file
  // has room for) would belong to a different section, so it is not swept into
  // either of these.
  const letterFamilies = {
    consonant: wordFamilies.filter((f) => f.kind === 'consonant'),
    vowel: wordFamilies.filter((f) => f.kind === 'vowel'),
    tone: wordFamilies.filter((f) => f.kind === 'tone'), // one tone on every vowel, 2026-11-22
  }

  // Vocab Practice: lessons a learner can open (recorded ones; admins see all).
  const practiceLessonCount = practiceTopics
    .flatMap((t) => topicLessons(t))
    .filter((l) => admin || lessonIsReady(l)).length
  const tabs = admin ? [...TABS, ARCHIVED_DRILLS_TAB] : TABS

  // Not shown since 2026-12-06 (the tab bar dropped its counts; see SegmentedTabs below).
  // Kept for a restore.
  // eslint-disable-next-line no-unused-vars
  const counts = {
    // The COURSE length, not the category count — "3" would undersell a shelf
    // of 200 lessons behind a handful of category cards.
    conversations: speakLessons.length,
    practice: practiceLessonCount,
    drills: phraseGroups.length + grammarGroups.length,
    // The Cim-name tone groups aren't shown any more; the tone drills are families now
    // (2026-11-22). Was: toneGroups.length + wordFamilies.length
    tones: wordFamilies.length,
  }

  // ── WHERE TO GO NEXT — 2026-12-06 (the "linear" pass, see TABS) ──────────────────────────
  // Every card on each step, in the order the tab shows them, as { id, href, title, done, locked }.
  // DERIVED from the same progress the cards already read, so nothing new is stored.
  // · Vocab: a topic is done when every lesson this viewer can open is finished.
  // · Alphabet: tones, then consonants, then vowels (the tab's order); a family is done when
  //   every letter in it has been practised (raw word ids, as FamilyCard counts them).
  // · Conversations: a category is done when categoryProgress says all its lessons are.
  // Locked (Pro) items are skipped for "Up next" / Continue: pointing a free learner at a wall
  // isn't "where to go".
  const stepItems = {
    practice: practiceTopics
      .map((t) => {
        const ls = topicLessons(t).filter((l) => admin || lessonIsReady(l))
        return {
          id: t.id, href: `/practice/topic/${t.id}`, title: t.title, count: ls.length,
          done: ls.length > 0 && ls.every((l) => completedLessons.includes(l.id)),
          locked: !t.free && !isPro,
        }
      })
      .filter((x) => x.count > 0), // PracticeTopicCard hides empty topics too
    tones: [...letterFamilies.tone, ...letterFamilies.consonant, ...letterFamilies.vowel].map((f) => ({
      id: f.id, href: `/speak/family/${f.id}`, title: f.title,
      done: f.words.length > 0 && f.words.every((w) => completedSteps.includes(w.id)),
      locked: false, // the alphabet is free
    })),
    conversations: visibleSpeakCategories({ includeUnready: admin }).map((c) => {
      const { done, total } = categoryProgress(c.id, completedSteps)
      return {
        id: c.id, href: `/speak/category/${c.id}`, title: c.title,
        done: total > 0 && done === total,
        locked: !c.free && !isPro,
      }
    }),
  }
  // The first open, unfinished card on each step: gets the "Up next" tag.
  const upNext = Object.fromEntries(
    STEP_ORDER.map((s) => [s, stepItems[s].find((x) => !x.done && !x.locked)?.id || null])
  )
  // The Continue card: the first step (in order) that still has an Up next.
  const continueStep = STEP_ORDER.find((s) => upNext[s])
  const continueItem = continueStep ? stepItems[continueStep].find((x) => x.id === upNext[continueStep]) : null

  return (
    <TabScreen>
      {/* Was a persistent ribbon; now a one-time notice on first visit to Speak. */}
      <InfoModal
        visible={beta.ready && !beta.seen}
        emoji="🎤"
        title="Tone scoring is experimental"
        body="Your pitch is compared against a native recording, but the scoring is still being tuned — treat the curve as the real feedback and the number as a rough guide. Only groups with a native recording can be scored."
        primaryLabel="Got it"
        onPrimary={beta.markSeen}
      />

      {/* Male / Female — 2026-10-25, the author: "in the speak page too". Sets the voice
          every drill below plays and scores against (tones, consonants, vowels); phrases
          with one recording play that one. Same shared preference as everywhere else. */}
      <VoiceToggle voice={voice} onChange={setVoice} />

      {/* On a PageIntro card, 2026-10-25 (contrast placeholder; see PageIntro.jsx).
          Was: <View className="mb-8"> … </View>, subtitle text-stone-700. */}
      <PageIntro className="mb-8">
        <Eyebrow dot className="mb-2">Speak</Eyebrow>
        {/* COMMENTED OUT 2026-12-06 (author: "remove the say it like its yours, that super ai").
            TO RESTORE: uncomment.
        <Text className="font-serif text-4xl text-stone-900 mb-3">Say it like it&apos;s yours.</Text> */}
        <Text className="text-base font-medium text-stone-800 leading-relaxed">
          Record yourself, compare to a native speaker. In Hmong, tone carries the meaning.
        </Text>
        <View className="mt-5 flex-row items-center gap-3">
          <View className="h-2 w-40 bg-cream-200 rounded-full overflow-hidden">
            <View className="h-full bg-clay-600" style={{ width: `${total ? (practiced / total) * 100 : 0}%` }} />
          </View>
          <Text className="text-sm font-medium text-stone-700">{practiced} of {total} phrases practiced</Text>
        </View>
      </PageIntro>

      {/* ── DAILY PHRASE — COMMENTED OUT 2026-08-29 ─────────────────────────
          Removed at request. The hub already opens on Conversations, and a
          single random phrase above the tabs competed for the first glance
          without belonging to any section.

          TO RESTORE: uncomment this block AND the daily/dailyDone consts above,
          AND the pickOfTheDay import. Nothing else was changed.

      {daily && (
        <Link href={`/speak/${daily.id}`} asChild>
          <Pressable className="rounded-md bg-cream-50 shadow-warm flex-row items-center justify-between gap-4 p-5 mb-8 active:bg-cream-100">
            <View className="flex-1">
              <Text className="text-xs uppercase tracking-[2px] text-stone-600 mb-1">Say this today</Text>
              <Text className="font-serif text-2xl text-stone-900">{daily.hmong}</Text>
              <Text className="text-sm font-medium text-stone-600">{daily.english}</Text>
            </View>
            {dailyDone ? (
              <View className="rounded-full bg-emerald-100 px-2.5 py-1">
                <Text className="text-xs font-semibold text-emerald-800">✓ Done</Text>
              </View>
            ) : (
              <Text className="text-sm font-medium text-clay-700">Practice →</Text>
            )}
          </Pressable>
        </Link>
      )}
      ───────────────────────────────────────────────────────────────────── */}

      {/* ── CONTINUE — 2026-12-06. The one answer to "where do I go?": the first unfinished,
          open card, in step order. Opens it directly. A plain card in the hub's style, not a
          banner. Hidden once everything open is done. */}
      {continueItem && (
        <Link href={continueItem.href} asChild>
          <Pressable
            className="rounded-md bg-cream-50 shadow-warm p-5 mb-6 flex-row items-center gap-4 active:bg-cream-100"
            accessibilityRole="link"
            accessibilityLabel={`Continue: step ${STEPS[continueStep].n}, ${STEPS[continueStep].title}, ${continueItem.title}`}
          >
            <View className="h-12 w-12 rounded-full bg-clay-600 items-center justify-center">
              <Text className="font-serif text-xl text-cream-50">{STEPS[continueStep].n}</Text>
            </View>
            <View className="flex-1">
              <Eyebrow tone="accent" className="mb-1">
                Continue · Step {STEPS[continueStep].n} {STEPS[continueStep].title}
              </Eyebrow>
              <Text className="font-serif text-xl text-stone-900">{continueItem.title}</Text>
            </View>
            <Icon name="arrowRight" size={20} tone="accent" />
          </Pressable>
        </Link>
      )}

      {/* Counts dropped from the bar 2026-12-06: next to the step numbers, "1 · Vocab 9" read as
          two numbers fighting. Each step's own header shows its progress instead.
          Was: tabs={tabs.map((t) => ({ ...t, count: counts[t.id] }))} */}
      <SegmentedTabs
        tabs={tabs}
        value={tab}
        onChange={setTab}
      />

      {/* Where this tab sits in the order, and how far through it you are. */}
      {STEPS[tab] && <StepHeader step={STEPS[tab]} items={stepItems[tab]} />}

      {/* ══ CONVERSATIONS — the flagship, and the default ═══════════════════ */}
      {tab === 'conversations' && (
        <>
          {/* Replaced by the step header above the tabs' bodies, 2026-12-06. Was:
          <SectionHeading
            title="Guided lessons"
            blurb={`Hear it, say it, recall it. First ${FREE_LESSON_COUNT} free.`}
          /> */}
          <View className="gap-3">
            {/* ⚠️ UNRECORDED LESSONS ARE HIDDEN FROM EVERYONE BUT ADMINS.
                A lesson with no clips cannot be practised — there is nothing to
                imitate and nothing for the scorer to compare a take against — so
                showing it is advertising a room with no floor. `ready` is
                derived from the audio itself, not a flag someone has to
                remember to flip.

                Admins see the lot, because the whole point of the skeletons is
                being able to walk them before recording. */}
            {visibleSpeakCategories({ includeUnready: admin }).map((cat) => (
              <CategoryCard key={cat.id} category={cat} completedSteps={completedSteps} isPro={isPro} admin={admin} upNext={cat.id === upNext.conversations} />
            ))}
          </View>
        </>
      )}

      {/* ══ VOCAB PRACTICE — replaces Drills, 2026-11-19 ═════════════════ */}
      {/* One card per TOPIC (Pronouns…). The topic screen holds its sections
          (First / Second / Third person) and their lessons. */}
      {tab === 'practice' && (
        <>
          {/* Replaced by the step header, 2026-12-06. Was:
          <SectionHeading
            title="Say it, then use it"
            blurb="A few words at a time. Hear them, say them, then quick checks."
          /> */}
          <View className="gap-3">
            {practiceTopics.map((topic) => (
              <PracticeTopicCard key={topic.id} topic={topic} completedLessons={completedLessons} isPro={isPro} admin={admin} upNext={topic.id === upNext.practice} />
            ))}
          </View>
        </>
      )}

      {/* ══ DRILLS — 🗄️ ARCHIVED 2026-11-19, admin-only ═══════════════════ */}
      {/* Was `tab === 'drills'`. Learners can't reach this tab any more (it is
          not in TABS); the `&& admin` is a second lock in case they could. */}
      {/* Phrase groups first, then grammar: a greeting is a whole utterance and
          a better place to start than a pronoun in isolation. Both still come
          from byCategory(), so the order here is the only thing deciding it. */}
      {tab === 'drills' && admin && (
        <>
          <SectionHeading
            title="Say it yourself"
            blurb="One phrase at a time. Listen, record, compare."
            right={<QuotaBadge {...speakQuota} label="practices left today" />}
          />
          <View className="gap-3">
            {[...phraseGroups, ...grammarGroups].map((g) => (
              <GroupCard key={g.id} group={g} completedSteps={completedSteps} isPro={isPro} />
            ))}
          </View>
        </>
      )}

      {/* ══ TONES & WORDS ══════════════════════════════════════════════════ */}
      {tab === 'tones' && (
        <>
          {/* ⚠️ TONES + VOWELS — 2026-11-22 (author: "for the eight tones within the alphabet
              drill, add the tones + vowels, and comment out the current tones. For each tone,
              have the user see the tone on every vowel … like in reference, but include the
              record / playback feature"). One drill per tone, each with that tone on all 13
              vowels, on the family screen (tiles + hear + record + play back + compare).
              Built in src/data/wordFamilies.js (toneFamilies, kind 'tone').
              Was (the Cim-name tone drill, speak.js group 'speak-tones'):
          <SectionHeading
            title="The tones"
            blurb="Tone carries meaning. Start here — always free."
          />
          <View className="gap-3 mb-8">
            {toneGroups.map((g) => (
              <GroupCard key={g.id} group={g} completedSteps={completedSteps} isPro={isPro} />
            ))}
          </View>
          */}
          <SectionHeading
            title="The tones"
            blurb="Each tone on every vowel. Hear it, say it, play yourself back. Always free."
          />
          <View className="gap-3 mb-8">
            {letterFamilies.tone.map((f) => (
              <FamilyCard key={f.id} family={f} completedSteps={completedSteps} upNext={f.id === upNext.tones} />
            ))}
          </View>

          {wordFamilies.length > 0 && (
            <>
              {/* ⚠️ THE HEADING DESCRIBED SOMETHING ELSE — fixed 2026-10-15. It read
                  "Word families · Words that share an ending, one sound at a time", but
                  all six families in wordFamilies.js are LETTERS: single/double/triple/
                  quadruple consonants and single/double vowels. 66 letters, no words
                  among them. On a tab called Alphabet, under a section about tones, a
                  heading promising word endings is the reason the section read as
                  amateur — it was answering a question nobody on this screen asked.
                  The data keeps the name `wordFamilies` (ids are progress keys, and
                  every `family-*` id is one); only the copy changed.

                  ⚠️ AND VOWELS GET THEIR OWN SECTION — 2026-10-15 (author: "seperate
                  and isolate the vowels, dont mix it in with the consosnants"). One
                  list of six put "Single Vowels" directly under "Quadruple Consonants",
                  which reads as a fifth kind of consonant. They are the two halves of
                  the alphabet and the Reference tab already separates them, so Speak
                  now does too. Split on `kind`, which the derivation already sets
                  ('consonant' | 'vowel') — no new field, nothing hand-listed, so a new
                  group added to reference.js still lands in the right section. */}
              <SectionHeading
                title="Consonants"
                blurb="Say each one. Free, like the tones."
              />
              <View className="gap-3 mb-8">
                {letterFamilies.consonant.map((f) => (
                  <FamilyCard key={f.id} family={f} completedSteps={completedSteps} upNext={f.id === upNext.tones} />
                ))}
              </View>

              {/* (Foundations link sits at the very end of this tab, below the vowels.) */}
              <SectionHeading
                title="Vowels"
                blurb="The middle of every syllable, on its own."
              />
              <View className="gap-3">
                {letterFamilies.vowel.map((f) => (
                  <FamilyCard key={f.id} family={f} completedSteps={completedSteps} upNext={f.id === upNext.tones} />
                ))}
              </View>

              {/* → FOUNDATIONS, as a footnote — 2026-11-25 (author agreed to "Speak → Alphabet:
                  at the bottom, 'Learn them step by step, with listening checks' → Foundations").
                  This tab is the free pronunciation lab; Foundations is the guided course.
                  A quiet text link at the very end, never a card. */}
              <Link href="/practice/topic/pronouns" asChild>
                <Pressable className="self-center mt-6 mb-2 py-1" hitSlop={6} accessibilityRole="link">
                  <Text className="text-xs font-semibold text-clay-700 underline text-center">
                    Learn them step by step, with listening checks →
                  </Text>
                </Pressable>
              </Link>
            </>
          )}
        </>
      )}
    </TabScreen>
  )
}

// ── Shared pieces ───────────────────────────────────────────────────────────
// Every tab renders the same two card shapes. Defining them once means a tab is
// a LIST plus a heading, and the tabs cannot drift apart visually.

// The top of each tab — 2026-12-06 (the linear pass). "STEP 1 OF 3", the step's name and what
// it's for, and how far through it you are. Replaces each tab's first SectionHeading, so the
// tab body still opens on one heading, not two.
function StepHeader({ step, items }) {
  const done = items.filter((x) => x.done).length
  const total = items.length
  const pct = total ? (done / total) * 100 : 0
  return (
    <View className="mb-5">
      <Eyebrow tone="accent" className="mb-1">Step {step.n} of {STEP_ORDER.length}</Eyebrow>
      <Text className="font-serif text-2xl text-stone-900 mb-1">{step.title}</Text>
      <Text className="text-sm font-medium text-stone-600 mb-3">{step.blurb}</Text>
      <View className="flex-row items-center gap-3">
        <View className="h-1.5 w-32 bg-cream-200 rounded-full overflow-hidden">
          <View className="h-full bg-clay-600" style={{ width: `${pct}%` }} />
        </View>
        <Text className="text-xs font-medium text-stone-600">
          {total && done === total ? 'Step complete ✓' : `${done} of ${total} done`}
        </Text>
      </View>
    </View>
  )
}

// The "Up next" tag on the first open, unfinished card of a step (see `upNext` in Speak).
// Sits under the title, so the card keeps its footprint. Small and quiet: one per tab.
function UpNextTag() {
  return (
    <View className="self-start rounded-full bg-clay-600 px-2 py-0.5 mt-1">
      <Text className="text-[10px] uppercase tracking-wider font-semibold text-cream-50">Up next</Text>
    </View>
  )
}

function SectionHeading({ title, blurb, right }) {
  return (
    <View className="mb-4">
      <View className="flex-row items-center justify-between gap-3 mb-1">
        <Text className="font-serif text-2xl text-stone-900 flex-1">{title}</Text>
        {right}
      </View>
      <Text className="text-sm font-medium text-stone-600">{blurb}</Text>
    </View>
  )
}

/**
 * A conversation CATEGORY — the door into its numbered lessons.
 *
 * The hub shows categories, not lessons, because the course is heading for ~200
 * of them. Tapping this enters /speak/category/[id]; nothing on this screen
 * opens a lesson directly.
 */
function CategoryCard({ category, completedSteps, isPro, admin = false, upNext = false }) {

  // ⚠️ ADMIN-ONLY, AND IT IS NOT DECORATION. With unrecorded lessons visible,
  // an admin cannot otherwise tell a finished category from one that only looks
  // finished — which is exactly the confusion that makes someone ship a silent
  // lesson. The count is derived the same way the filtering is.
  const silent = admin
    ? categoryLessons(category.id, { includeUnready: true }).length -
      categoryLessons(category.id).length
    : 0
  const { done, total, pct } = categoryProgress(category.id, completedSteps)
  const locked = !category.free && !isPro
  return (
    // A locked CATEGORY still OPENS — you can browse what you would get, and the
    // paywall is one tap further in, on a locked lesson. Sending the paywall from
    // here would hide the very thing being sold.
    <Link href={`/speak/category/${category.id}`} asChild>
      <Pressable
        className={`rounded-md flex-row items-center gap-4 p-5 ${
          locked
            ? 'bg-cream-100 active:bg-cream-200'
            : 'bg-cream-50 shadow-warm active:bg-cream-100'
        }`}
      >
        {/* Lock takes the LEADING slot, where the emoji sits — read before the
            title, so the state lands before the content does. */}
        <View
          className={`h-12 w-12 rounded-full items-center justify-center ${
            locked ? 'bg-stone-400/15' : 'bg-clay-600/12'
          }`}
        >
          {locked ? (
            <Icon name="lock" size={20} tone="muted" />
          ) : category.emoji ? (
            <Text className="text-2xl">{category.emoji}</Text>
          ) : (
            <Icon name="layers" size={22} tone="accent" />
          )}
        </View>
        <View className="flex-1">
          <Text
            className={`font-serif text-lg ${locked ? 'text-stone-500' : 'text-stone-900'}`}
          >
            {category.title}
          </Text>
          {upNext && <UpNextTag />}
          <Text
            className={`text-sm mt-0.5 ${locked ? 'text-stone-500' : 'text-stone-600'}`}
            numberOfLines={2}
          >
            {category.blurb}
          </Text>

          {/* Admin-only. See the note where `silent` is computed. */}
          {silent > 0 && (
            <Text className='text-[11px] font-semibold text-clay-700 mt-1'>
              ⚠️ {silent} lesson{silent === 1 ? '' : 's'} not recorded — hidden from learners
            </Text>
          )}
          <View className="flex-row items-center gap-3 mt-2">
            {!locked && (
              <View className="h-1.5 w-24 bg-cream-200 rounded-full overflow-hidden">
                <View className="h-full bg-clay-600" style={{ width: `${pct}%` }} />
              </View>
            )}
            <Text className="text-xs text-stone-500">
              {locked ? `${total} lessons · Pro` : `${done}/${total} lessons`}
            </Text>
          </View>
        </View>
        <Icon name="arrowRight" size={18} tone="muted" />
      </Pressable>
    </Link>
  )
}

/**
 * A Vocab Practice TOPIC (e.g. Pronouns) — the door into /practice/topic/[id].
 * Same anatomy as CategoryCard so the Speak tabs read as one design.
 * Progress counts lessons finished (ProgressContext.completedLessons), over
 * the lessons this viewer can open.
 */
function PracticeTopicCard({ topic, completedLessons, isPro, admin, upNext = false }) {
  const lessons = topicLessons(topic).filter((l) => admin || lessonIsReady(l))
  const done = lessons.filter((l) => completedLessons.includes(l.id)).length
  const locked = !topic.free && !isPro
  if (lessons.length === 0) return null
  return (
    <Link href={`/practice/topic/${topic.id}`} asChild>
      <Pressable className="rounded-md bg-cream-50 shadow-warm flex-row items-center gap-4 p-5 active:bg-cream-100">
        <View className="h-12 w-12 rounded-full bg-clay-600/12 items-center justify-center">
          {locked ? <Icon name="lock" size={20} tone="muted" /> : <Text className="text-2xl">{topic.emoji}</Text>}
        </View>
        <View className="flex-1">
          <Text className="font-serif text-lg text-stone-900">{topic.title}</Text>
          {upNext && <UpNextTag />}
          <Text className="text-sm text-stone-600 mt-0.5" numberOfLines={2}>{topic.blurb}</Text>
          <View className="flex-row items-center gap-3 mt-2">
            <View className="h-1.5 w-24 bg-cream-200 rounded-full overflow-hidden">
              <View className="h-full bg-clay-600" style={{ width: `${(done / lessons.length) * 100}%` }} />
            </View>
            <Text className="text-xs text-stone-500">{done}/{lessons.length} lessons</Text>
          </View>
        </View>
        <Icon name="arrowRight" size={18} tone="muted" />
      </Pressable>
    </Link>
  )
}

/** A phrase GROUP — the per-phrase drill at /speak/group/[groupId]. */
/**
 * One word family — the Alphabet tab's second half.
 *
 * ⚠️ REBUILT 2026-10-15 (author: "actual alphabet section of the speak tab … the ui is
 * pretty amateur, make it better"). It was a flat row — title, "19 words · One letter,
 * one sound.", arrow — sitting directly under the tone cards, which carry an icon chip,
 * a progress bar, a completion tick and a shadow. Two card shapes in one list, and the
 * weaker one held the consonants and vowels: the actual alphabet. Same anatomy as
 * GroupCard now, so the tab reads as one list.
 *
 * ⚠️ THE PROGRESS KEY IS THE RAW WORD ID, **not** `speakStepId(id)`. GroupCard counts
 * `speakStepId(p.id)` because that is what the phrase screens write; the family screen
 * (app/speak/family/[familyId].jsx) calls `markStepComplete(word.id)` with the bare id.
 * Copying GroupCard's line here would render a bar that could never fill — checked
 * against that screen rather than assumed.
 *
 * No Pro pill: families are the alphabet, which is free, and that screen has no gate.
 */
function FamilyCard({ family, completedSteps, upNext = false }) {
  const count = family.words.length
  const practiced = family.words.filter((w) => completedSteps.includes(w.id)).length
  const complete = count > 0 && practiced === count

  return (
    <Link href={`/speak/family/${family.id}`} asChild>
      <Pressable className="rounded-md bg-cream-50 shadow-warm flex-row items-center gap-4 p-5 active:bg-cream-100">
        <View className="h-11 w-11 rounded-full bg-clay-600/12 items-center justify-center">
          <Icon name="mic" size={22} tone="accent" />
        </View>
        <View className="flex-1">
          <Text className="font-serif text-lg text-stone-900">{family.title}</Text>
          {upNext && <UpNextTag />}
          <Text className="text-sm font-medium text-stone-600 mt-0.5" numberOfLines={2}>
            {family.pattern}
          </Text>
          <View className="flex-row items-center gap-3 mt-2">
            <View className="h-1.5 w-24 bg-cream-200 rounded-full overflow-hidden">
              <View
                className="h-full bg-clay-600"
                style={{ width: `${count ? (practiced / count) * 100 : 0}%` }}
              />
            </View>
            {/* "4/19 letters", not "19 words": these ARE letters, and the old row's
                "19 words" was the one piece of copy on the card that was wrong. */}
            <Text className="text-xs text-stone-500">{practiced}/{count} letters</Text>
          </View>
        </View>
        {complete ? (
          <View className="h-6 w-6 rounded-full bg-emerald-100 items-center justify-center">
            <Text className="text-emerald-800 text-xs">✓</Text>
          </View>
        ) : (
          <Icon name="arrowRight" size={18} tone="muted" />
        )}
      </Pressable>
    </Link>
  )
}

function GroupCard({ group, completedSteps, isPro }) {
  const count = group.phrases.length
  const practiced = group.phrases.filter((p) => completedSteps.includes(speakStepId(p.id))).length
  const complete = count > 0 && practiced === count
  // `free: true` groups (the tones) are never Pro-locked — see src/data/speak.js.
  // Was: !group.free && group.phrases.some((p) => p.tier === 'pro') && !isPro — every non-free
  // group is Pro now (author, 2026-09-28).
  const locked = !group.free && !isPro
  return (
    <Link href={`/speak/group/${group.id}`} asChild>
      <Pressable className="rounded-md bg-cream-50 shadow-warm flex-row items-center gap-4 p-5 active:bg-cream-100">
        <View className="h-11 w-11 rounded-full bg-clay-600/12 items-center justify-center">
          <Icon name="mic" size={22} tone="accent" />
        </View>
        <View className="flex-1">
          <Text className="font-serif text-lg text-stone-900">{group.title}</Text>
          <Text className="text-sm font-medium text-stone-600 mt-0.5" numberOfLines={2}>
            {group.description}
          </Text>
          <View className="flex-row items-center gap-3 mt-2">
            <View className="h-1.5 w-24 bg-cream-200 rounded-full overflow-hidden">
              <View
                className="h-full bg-clay-600"
                style={{ width: `${count ? (practiced / count) * 100 : 0}%` }}
              />
            </View>
            <Text className="text-xs text-stone-500">{practiced}/{count}</Text>
          </View>
        </View>
        <View className="flex-row items-center gap-2">
          {locked && (
            <View className="rounded-full bg-cream-200 px-2 py-0.5">
              <Text className="text-[10px] uppercase tracking-wider font-medium text-stone-600">
                ◆ Pro
              </Text>
            </View>
          )}
          {complete ? (
            <View className="h-6 w-6 rounded-full bg-emerald-100 items-center justify-center">
              <Text className="text-emerald-800 text-xs">✓</Text>
            </View>
          ) : (
            <Icon name="arrowRight" size={18} tone="muted" />
          )}
        </View>
      </Pressable>
    </Link>
  )
}
