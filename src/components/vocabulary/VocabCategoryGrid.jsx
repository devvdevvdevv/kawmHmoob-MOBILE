import { useMemo, useState } from 'react'
import { View, Text, Pressable, TextInput } from 'react-native'
import { Link } from 'expo-router'
import { categories, categoryGroups } from '../../data/vocabulary.js'
import { quizzes } from '../../data/quizzes.js'
import { useProgress } from '../../hooks/useProgress.js'
import { bestScoresByQuiz } from '../../lib/quizProgress.js'
import { useAuth } from '../../context/AuthContext.jsx'
import { useSubscription } from '../../context/SubscriptionContext.jsx'
import { useDailyQuota } from '../../hooks/useDailyQuota.js'
import { quotaLimit } from '../../lib/quotaLimits.js'
import QuotaBadge from '../common/QuotaBadge.jsx'
import Breadcrumbs from '../common/Breadcrumbs.jsx'
import ProgressBar from '../progress/ProgressBar.jsx'
import VocabRow, { RowIcon, ProBadge, VOCAB_CARD } from './VocabRow.jsx'
import { canOpenCategory } from '../../lib/vocabAccess.js'
// import QuizChip from './QuizChip.jsx'  ← only the Drills section used it (commented out 2026-11-22)
import Icon from '../ui/Icon.jsx'
import { useThemeColor } from '../../lib/themeColor.js'
import { accentFor, accentForCategory } from '../../lib/vocabAccent.js'

// VOCABULARY INDEX — themes you enter, not 46 categories in one column.
//
// This page used to list every category (and, before the quiz merge, so did
// /quiz). On a phone that was a dozen screens of scrolling with no landmarks.
// Now it's one screen of THEME cards, and tapping one opens
// /vocabulary/group/<id> with that theme's categories (see VocabGroup.jsx).
//
// The quiz-hub features from the retired /quiz menu still live here: the daily
// quota badge and the overall "taken X of Y" bar up top, and the deck-less
// drills at the bottom. Per-category scores and the study lock moved one level
// down, onto the group page.
export default function VocabCategoryGrid() {
  // ⚠️ A HOOK, so it sits above every early return in this component — the
  // colours it resolves change with the theme, and hook order may not.
  const themeColor = useThemeColor()

  const { user } = useAuth()
  const { isPro } = useSubscription()
  const { quizScores, vocabProgress } = useProgress()

  const bestByQuiz = useMemo(() => bestScoresByQuiz(quizScores), [quizScores])

  // Themes with an open set first, fully locked ones after, stable (2026-11-23, see the list below).
  const groupsFreeFirst = useMemo(
    () => categoryGroups
      .map((g, i) => ({ g, i, open: g.items.some((c) => canOpenCategory(c.id, isPro)) }))
      .sort((a, b) => (b.open - a.open) || (a.i - b.i))
      .map((x) => x.g),
    [isPro]
  )

  // Non-vocab quizzes (Alphabet, Tones, Grammar, Speak) — no word deck behind
  // them, so they can't live in a theme. Without this section, retiring the quiz
  // menu would strand them.
  // Drills section commented out 2026-11-22 (see it below). Restore with it:
  // const drills = useMemo(() => quizzes.filter((q) => !q.id.startsWith('vocab-')), [])

  const quota = useDailyQuota('quiz', quotaLimit('quiz', user.isGuest), {
    enabled: !isPro,
    scope: user?.id || 'guest',
  })

  const totalWords = categories.reduce((n, c) => n + c.words.length, 0)

  // Counted the same way the theme cards count it, so the band and the cards
  // below it can never disagree.
  const studiedCount = useMemo(
    () => categories.reduce((n, c) => n + c.words.filter((w) => vocabProgress[w.id]).length, 0),
    [vocabProgress]
  )

  // ── Category search ───────────────────────────────────────────────────────
  // 46 categories sitting behind 9 theme cards is two taps and a guess when you
  // already know what you want. Search skips the hierarchy entirely.
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  // Which theme each category belongs to — so a result can say where it lives,
  // and so searching "body" finds the categories inside The Body.
  const groupOf = useMemo(() => {
    const map = {}
    for (const g of categoryGroups) for (const c of g.items) map[c.id] = g.title
    return map
  }, [])

  // The theme ID, separately from its title — a search result inherits its
  // theme's accent hue, so the same category is the same colour whether you
  // reached it by searching or by browsing.
  const groupIdOf = useMemo(() => {
    const map = {}
    for (const g of categoryGroups) for (const c of g.items) map[c.id] = g.id
    return map
  }, [])

  const results = useMemo(() => {
    if (!q) return []
    return categories.filter((c) =>
      [c.title, c.description, groupOf[c.id]]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q))
    )
  }, [q, groupOf])

  // Count only quizzes you can actually sit: a category with no words yet
  // generates a 0-question quiz, and counting it would make the denominator a
  // target you can never reach. Counting FROM this list also means a score left
  // over from a retired quiz can't credit you for one that still exists.
  const takeable = useMemo(() => quizzes.filter((q) => q.questionCount > 0), [])
  const takenCount = takeable.filter((q) => bestByQuiz[q.id] != null).length

  return (
    <View>
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Vocabulary' }]} />

      <View className="mb-5">
        <View className="flex-row items-start justify-between gap-3">
          <Text className="font-serif text-3xl text-stone-900 flex-1">Vocabulary</Text>
          <QuotaBadge {...quota} label="quizzes left" />
        </View>
        <Text className="text-sm font-medium text-stone-700 mt-1">
          Pick a theme to start.
        </Text>
      </View>

      <View className="flex-row items-center gap-2 rounded-md bg-cream-100 px-4 mb-6">
        <Icon name="grid" size={18} tone="muted" />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search categories…"
          placeholderTextColor={themeColor('--c-stone-500')}
          accessibilityLabel="Search vocabulary categories"
          returnKeyType="search"
          autoCorrect={false}
          className="flex-1 text-base text-stone-900"
          style={{ paddingVertical: 12 }}
        />
        {q.length > 0 && (
          <Pressable
            onPress={() => setQuery('')}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            hitSlop={8}
          >
            <Text className="text-lg text-stone-500">×</Text>
          </Pressable>
        )}
      </View>

      {/* ⚠️ Searching REPLACES the page rather than filtering in place. The
          progress bar, the theme cards and the drills all describe the WHOLE
          library; leaving them above a result list would claim "9 themes" while
          showing three categories. */}
      {q ? (
        <SearchResults results={results} groupOf={groupOf} groupIdOf={groupIdOf} query={query} />
      ) : (
        <>
          <StatBand words={totalWords} cats={categories.length} studied={studiedCount} />

          <View className={`${VOCAB_CARD} p-4 mb-6`}>
            <ProgressBar
              label="Quizzes taken"
              hint={`${takenCount} of ${takeable.length}`}
              value={takenCount}
              max={takeable.length}
            />
          </View>

          <View className="gap-3">
            {/* FREE FIRST — 2026-11-23 (author: "if a vocab group is free and not locked, push
                it to the top of the page in the words vocab groups"). Themes with at least one
                set this learner can open come first; fully locked themes after; each keeps its
                old order. Was: categoryGroups.map((group) => … */}
            {groupsFreeFirst.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                bestByQuiz={bestByQuiz}
                vocabProgress={vocabProgress}
              />
            ))}
          </View>
        </>
      )}

      {/* ⚠️ DRILLS SECTION COMMENTED OUT — 2026-11-22 (author: "please comment out the
          drills in words … within the vocabulary: Drills. Quizzes with no word deck:
          alphabet, tones, grammar."). Only this list on the Vocabulary page is hidden;
          the quizzes themselves (/quiz/<id>) are untouched and still open from
          anywhere else that links to them.
          TO RESTORE: uncomment this block (and `drills` above, if it was commented out).
      {!q && drills.length > 0 && (
        <View className="mt-10">
          <Text className="font-serif text-2xl text-stone-900 mb-1">Drills</Text>
          <Text className="text-sm font-medium text-stone-700 mb-4">
            Quizzes with no word deck: alphabet, tones, grammar.
          </Text>
          <View className="gap-3">
            {drills.map((q) => (
              <VocabRow
                key={q.id}
                href={`/quiz/${q.id}`}
                leading={<RowIcon icon="zap" />}
                title={q.title}
                meta={`${q.questionCount} questions · ${q.category}`}
                badge={q.tier === 'pro' ? <ProBadge /> : null}
                trailing={<QuizChip quizId={q.id} best={bestByQuiz[q.id]} label={q.title} />}
              />
            ))}
          </View>
        </View>
      )} */}
    </View>
  )
}

/** Flat category results — the whole point is skipping the theme hierarchy. */
function SearchResults({ results, groupOf, groupIdOf, query }) {
  const { isPro } = useSubscription() // Pro-set badges, 2026-09-25
  if (results.length === 0) {
    return (
      <View className="rounded-md bg-cream-100 p-6 items-center">
        <Text className="font-serif text-xl text-stone-900 mb-1">No categories match</Text>
        <Text className="text-sm font-medium text-stone-700 text-center">
          Nothing for &ldquo;{query.trim()}&rdquo;. Try something broader —
          food, body, time.
        </Text>
      </View>
    )
  }

  return (
    <View>
      <Text className="text-sm font-medium text-stone-700 mb-3">
        {results.length} categor{results.length === 1 ? 'y' : 'ies'}
      </Text>
      <View className="gap-3">
        {results.map((c) => (
          <VocabRow
            key={c.id}
            href={`/vocabulary/${c.id}`}
            leading={<RowIcon emoji={c.emoji} accent={accentForCategory(c.id, groupIdOf[c.id])} />}
            title={c.title}
            // The theme is named because the result was pulled OUT of it —
            // without that a learner cannot tell where the category normally
            // lives, or how to find it again without searching.
            meta={`${c.words.length} words · ${groupOf[c.id] || 'Vocabulary'}`}
            // Pro sets, 2026-09-25 — see lib/vocabAccess.js.
            badge={canOpenCategory(c.id, isPro) ? null : <ProBadge />}
          />
        ))}
      </View>
    </View>
  )
}

// A theme card: what's inside, how far in you are, and one tap to enter.
//
// ⚠️ THE EMOJI IS BACK, AND DIFFERENTLY. It was removed on 2026-08-29 as a strip
// of three borrowed from the theme's categories, which read as clutter — three
// marks that identified nothing in particular. The fix was not "no image", it was
// "one image": each theme now carries its OWN emoji in CATEGORY_THEMES, shown in
// an accent medallion. One mark per card, the same anatomy as the category rows
// one level down, so the two pages feel like the same place.
function GroupCard({ group, bestByQuiz, vocabProgress }) {
  const items = group.items
  const words = items.reduce((n, c) => n + c.words.length, 0)
  const studied = items.reduce((n, c) => n + c.words.filter((w) => vocabProgress[w.id]).length, 0)
  const quizzed = items.filter((c) => bestByQuiz[`vocab-${c.id}`] != null).length
  const accent = accentFor(group.id, { theme: true })
  const pct = words > 0 ? Math.round((studied / words) * 100) : 0

  return (
    // ⚠️ ONE SIZE STEP UP — 2026-11-13 (author: "make the Hmong Vocab Hub displays a bit
    // bigger"). Same layout; every token one step larger. A className token cannot be
    // commented out, so this is the record of what it was:
    //   card p-4 · medallion h-16 w-16 · emoji text-3xl · title text-xl · blurb text-sm
    //   · counts text-xs · percentage text-lg · arrows 18/20
    // TO RESTORE: put those back on the matching lines below.
    <Link href={`/vocabulary/group/${group.id}`} asChild>
      <Pressable className={`${VOCAB_CARD} p-5 active:bg-cream-100`}>
        <View className="flex-row items-center gap-4">
          <View
            className={`h-20 w-20 rounded-full ${accent.medallion} border ${accent.ring} items-center justify-center`}
          >
            <Text className="text-4xl">{group.emoji}</Text>
          </View>

          <View className="flex-1">
            <Text className="font-serif text-2xl text-stone-900">{group.title}</Text>
            {!!group.blurb && (
              <Text
                className="text-base font-medium text-stone-700 mt-0.5 leading-snug"
                numberOfLines={2}
              >
                {group.blurb}
              </Text>
            )}
            <Text className="text-sm text-stone-600 mt-1.5">
              {items.length} categor{items.length === 1 ? 'y' : 'ies'} · {words} words
              {quizzed > 0 ? ` · ${quizzed} quizzed` : ''}
            </Text>
          </View>

          {/* The percentage carries the progress at a glance; the bar below it
              carries the shape. A bar alone made every theme look identical
              until you read its caption. */}
          {studied > 0 ? (
            <View className="items-end">
              <Text className="font-serif text-xl text-stone-900">{pct}%</Text>
              <Icon name="arrowRight" size={20} tone="accent" />
            </View>
          ) : (
            <Icon name="arrowRight" size={22} tone="accent" />
          )}
        </View>

        {words > 0 && (
          <ProgressBar
            value={studied}
            max={words}
            hint={`${studied}/${words} studied`}
            size="sm"
            fill={accent.fill}
            className="mt-3"
          />
        )}
      </Pressable>
    </Link>
  )
}

/**
 * Three numbers, up top, as their own cards.
 *
 * The library's size used to be one grey sentence under the title — "1351 words
 * in 77 categories" — which is the single most impressive fact about this app
 * written in its least impressive typeface. Same data, given room.
 */
function StatBand({ words, cats, studied }) {
  const stats = [
    { label: 'words', value: words.toLocaleString() },
    { label: 'categories', value: String(cats) },
    { label: 'studied', value: String(studied) },
  ]
  return (
    <View className="flex-row gap-3 mb-6">
      {stats.map((s) => (
        <View key={s.label} className={`${VOCAB_CARD} flex-1 px-3 py-3 items-center`}>
          <Text className="font-serif text-2xl text-stone-900">{s.value}</Text>
          <Text className="text-xs font-medium text-stone-600 mt-0.5">{s.label}</Text>
        </View>
      ))}
    </View>
  )
}
