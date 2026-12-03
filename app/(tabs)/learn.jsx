import { View, Text, Pressable } from 'react-native'
import { Link } from 'expo-router'
import TabScreen from '../../src/components/TabScreen.jsx'
import Icon from '../../src/components/ui/Icon.jsx'
import { useProgress } from '../../src/hooks/useProgress.js'
import { useSubscription } from '../../src/context/SubscriptionContext.jsx'
import { livePath } from '../../src/data/path.js'
import { completedUnitIds } from '../../src/lib/pathProgress.js'
import PathList from '../../src/components/path/PathList.jsx'
// 🗄️ Archived with the Learn chapters, 2026-11-22. Restore these with them:
// import PageIntro from '../../src/components/ui/PageIntro.jsx'
// import LessonCard from '../../src/components/learn/LessonCard.jsx'
// import Eyebrow from '../../src/components/ui/Eyebrow.jsx'
// import { units, lessonProgress } from '../../src/data/lessons.js'
// import { unitsForLearnUnit } from '../../src/data/path.js'   (livePath above stays)

// ⚠️ LEARN IS PATHS ONLY NOW — 2026-11-22 (author: "we need to reorganize
// everything, please make is so that the learning section all the sections is
// commented out and archived, and only the paths remain").
//
// 🗄️ ARCHIVED, not deleted (everything is commented out in place below):
//   • the "Learn · One step at a time" masthead and its lessons-done bar
//   • every Learn chapter (Foundations, Grammar, Writing, …) with its lesson cards
//     and the path units shown beside each chapter (PathUnitsFor)
//   • the "All paths" footer card (the Paths card at the top does its job now)
// The lesson SCREENS still exist (/learn/[unitId], /learn/[unitId]/[lessonId]) and
// open from anywhere else that links to them; only this hub stops listing them.
//
// What's left: the Paths card (→ /path) and, under it, every path unit in order,
// so the tab shows the course itself rather than one button.
//
// TO RESTORE THE OLD HUB: uncomment the blocks marked 🗄️ and the imports above,
// and remove the "All paths, in order" list.

// ── Older history, kept for when the hub comes back ─────────────────────────
// ⚠️ THIS HUB HAD NO MASTHEAD AND NO PROGRESS — fixed 2026-09-09. (Speak, Words
// and Reading opened with an eyebrow, a serif title, a sentence and a progress
// bar; Learn didn't, on the screen that holds the actual course.)
// ⚠️ THE PATH NOW SITS INSIDE THE CHAPTERS — 2026-09-23. The lesson EXPLAINS,
// the path unit DRILLS; units were shown beside the lessons that teach them.
// See learning/feature-logic/path-into-learn-guide.md. Units with no Learn
// chapter (Family, Food) appeared only on /path, hence the footer link.
export default function Learn() {
  // PathList needs the whole progress value (vocabProgress, quizScores AND completedSteps).
  const progress = useProgress()
  const { isPro } = useSubscription()

  // 🗄️ Archived 2026-11-22: only the chapters' lesson counter used these.
  // const { completedSteps } = progress
  // const visibleUnits = units.filter((u) => __DEV__ || u.id !== 'readings')
  // const lessons = visibleUnits.flatMap((u) => u.lessons)
  // const done = lessons.filter((l) => lessonProgress(l, completedSteps).complete).length

  // Paths progress for the top card — the same derivation /path uses.
  const pathUnits = livePath()
  const pathTotal = pathUnits.length
  const pathDone = completedUnitIds(progress).length

  return (
    <TabScreen>
      {/* The tab's title — 2026-11-22 (author: "for the learn, we need a title: 'Learning
          Paths - master Hmong Grammar and Vocabulary'"). The same heading ladder as
          every other screen (font-serif + stone-900). No card around it, on purpose:
          a big padded hero reads as "vibecoded" (no-decorative-banners). */}
      <View className="mb-5 mt-2">
        <Text className="font-serif text-4xl text-stone-900">Learning Paths</Text>
        <Text className="text-base font-medium text-stone-700 mt-1">
          Master Hmong grammar and vocabulary.
        </Text>
      </View>

      {/* ── PATHS, FIRST — 2026-09-26 (author: "put direct 'Paths' button at the
          way top of learning tab, so users can access every path"). Before this
          the only way from Learn to /path was the footer card at the very bottom.
          House card + the colored "X of Y done" the /path header now uses. */}
      <Link href="/path" asChild>
        <Pressable className="rounded-md bg-cream-50 shadow-warm p-4 mb-7 flex-row items-center gap-3 active:bg-cream-100">
          <View className="h-11 w-11 rounded-full bg-clay-600/12 items-center justify-center">
            <Icon name="award" size={22} tone="accent" />
          </View>
          <View className="flex-1">
            <Text className="font-serif text-lg text-stone-900">Paths</Text>
            <Text className="text-xs font-medium text-stone-600 mt-0.5">
              Every path, in order — structure first, then vocabulary.
            </Text>
            <Text className="text-xs font-semibold text-clay-700 mt-1">
              {pathDone} of {pathTotal} done
            </Text>
          </View>
          <Icon name="arrowRight" size={18} tone="accent" />
        </Pressable>
      </Link>

      {/* All paths, in order — 2026-11-22, in place of the chapters. The same rows
          /path and Home use (done ✓, next, locked). */}
      <Text className="font-serif text-2xl text-stone-900 mb-3">All paths, in order</Text>
      <PathList progress={progress} hasPro={isPro} units={pathUnits} />

      {/* 🗄️ ARCHIVED 2026-11-22: the masthead. Restore with PageIntro + Eyebrow imports
          and the lesson counter above.
      <PageIntro className="mb-8">
        <Eyebrow dot="bg-seafoam-500" className="mb-2">Learn</Eyebrow>
        <Text className="font-serif text-4xl text-stone-900 mb-3">One step at a time.</Text>
        <Text className="text-base font-medium text-stone-800 leading-relaxed">
          Structured units: intro, examples, a quick check, a mini-quiz.
        </Text>
        <View className="mt-5 flex-row items-center gap-3">
          <View className="h-2 w-40 bg-cream-200 rounded-full overflow-hidden">
            <View
              className="h-full bg-clay-600"
              style={{ width: `${lessons.length ? (done / lessons.length) * 100 : 0}%` }}
            />
          </View>
          <Text className="text-sm font-medium text-stone-700">
            {done} of {lessons.length} lessons done
          </Text>
        </View>
      </PageIntro>
      */}

      {/* 🗄️ ARCHIVED 2026-11-22: every Learn chapter and its lessons. Restore with
          LessonCard, units, lessonProgress and PathUnitsFor (bottom of this file).
      <View className="gap-8">
        {visibleUnits.map((unit) => (
          <View key={unit.id}>
            <Link href={`/learn/${unit.id}`} asChild>
              <Pressable className="mb-3">
                <View className="flex-row items-center justify-between gap-2">
                  <Text className="font-serif text-2xl text-stone-900 flex-1">{unit.title}</Text>
                  <View className="rounded-full bg-clay-600 px-3 py-1.5">
                    <Text className="text-xs font-semibold text-cream-50">View all →</Text>
                  </View>
                </View>
                <Text className="text-sm font-medium text-stone-600">{unit.description}</Text>
              </Pressable>
            </Link>
            <PathUnitsFor learnUnitId={unit.id} progress={progress} hasPro={isPro} />
            <View className="gap-3">
              {unit.lessons.map((lesson) => (
                <LessonCard key={lesson.id} unit={unit} lesson={lesson} />
              ))}
            </View>
          </View>
        ))}
      </View>
      */}

      {/* 🗄️ ARCHIVED 2026-11-22: the "All paths" footer card. It existed because the
          chapters above didn't show every unit; the full list now does.
      <Link href="/path" asChild>
        <Pressable className="mt-8 rounded-md bg-cream-50 p-4 flex-row items-center gap-3 active:bg-cream-100">
          <View className="h-10 w-10 rounded-full bg-clay-600/12 items-center justify-center">
            <Icon name="award" size={20} tone="accent" />
          </View>
          <View className="flex-1">
            <Text className="font-serif text-base text-stone-900">All paths</Text>
            <Text className="font-sans text-xs text-stone-600 mt-0.5">
              Every unit in order, including the ones no chapter covers yet.
            </Text>
          </View>
          <Icon name="arrowRight" size={18} tone="muted" />
        </Pressable>
      </Link>
      */}
    </TabScreen>
  )
}

// 🗄️ ARCHIVED 2026-11-22 with the chapters. One chapter's path units, or nothing.
// Renders NOTHING when the chapter has no units (an empty "Practise" heading reads
// as broken). Named `pathUnits`, not `units`: units (lessons.js) and path units
// are different things that share a name (path-into-learn-guide.md §1).
// function PathUnitsFor({ learnUnitId, progress, hasPro }) {
//   const pathUnits = unitsForLearnUnit(learnUnitId)
//   if (pathUnits.length === 0) return null
//   return (
//     <View className="mb-4">
//       <Eyebrow className="mb-2">
//         {pathUnits.length === 1 ? 'Practise this chapter' : 'Practise these'}
//       </Eyebrow>
//       <PathList progress={progress} hasPro={hasPro} units={pathUnits} />
//     </View>
//   )
// }
