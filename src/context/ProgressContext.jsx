import { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react'
import { useAuth } from './AuthContext.jsx'
import { supabase } from '../lib/supabase.js'
import { loadJSON, saveJSON } from '../lib/storage.js'
import { emitXpGain } from '../lib/xpEvents.js'

const ProgressContext = createContext(null)

const SRS_INTERVALS = [1, 3, 7, 14, 30, 90]

const initialState = {
  completedLessons: [],
  completedSteps: [],
  quizScores: [],
  vocabProgress: {},
  vocabSchedule: {},
  streakData: { currentStreak: 0, lastActiveDate: null },
  xp: 0,
}

async function loadProgress(userId) {
  if (userId === 'guest') {
    return (await loadJSON('kawmhmoob.progress.guest', null)) || initialState
  }
  const { data } = await supabase.from('progress').select('data').eq('user_id', userId).single()
  return data?.data || initialState
}

async function saveProgress(userId, state) {
  if (userId === 'guest') {
    await saveJSON('kawmhmoob.progress.guest', state)
    return
  }
  await supabase.from('progress').upsert({
    user_id: userId,
    data: state,
    updated_at: new Date().toISOString(),
  })
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}




function nextStreak(prev, today) {
  const last = prev.lastActiveDate
  if (last === today) return prev
  if (!last) return { currentStreak: 1, lastActiveDate: today }
  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10)
  if (last === yesterday) return { currentStreak: prev.currentStreak + 1, lastActiveDate: today }
  return { currentStreak: 1, lastActiveDate: today }
}

function nextSchedule(prev, success) {
  const idx = prev?.intervalIdx ?? -1
  const newIdx = success ? Math.min(idx + 1, SRS_INTERVALS.length - 1) : 0
  const days = SRS_INTERVALS[newIdx]
  const due = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)
  return { intervalIdx: newIdx, dueDate: due, lastReviewedAt: todayISO() }
}

export function ProgressProvider({ children }) {
  const { user } = useAuth()
  const userId = user?.id || 'guest'
  const [state, setState] = useState(initialState)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    let active = true
    setHydrated(false)
    loadProgress(userId).then((next) => {
      if (!active) return
      setState(next)
      setHydrated(true)
    })
    .catch((e) => {
      if (!active) return
      console.warn('[progress] load failed', e)
      setHydrated(true) // mitigate an infinite loading screen.  
    })
    return () => { active = false }
  }, [userId])

  // ── ANNOUNCE XP GAINS — 2026-11-13 (author: "show points as they land") ──────
  // Every XP change in the app is one of the setState calls below, so watching the
  // total here catches all of them without touching each caller.
  //
  // ⚠️ THE BASELINE IS TAKEN WHEN HYDRATION FINISHES, and dropped whenever it
  // restarts (setHydrated(false) on every userId change). Without that, loading
  // saved progress — 0 → 1,240 — or signing in would announce itself as a gain.
  // Hydration sets state and `hydrated` in the same tick, so the first hydrated
  // render already holds the loaded total.
  const xpBaseline = useRef(null)
  useEffect(() => {
    if (!hydrated) { xpBaseline.current = null; return }
    if (xpBaseline.current === null) { xpBaseline.current = state.xp; return }
    const delta = state.xp - xpBaseline.current
    xpBaseline.current = state.xp
    if (delta > 0) emitXpGain(delta)
  }, [state.xp, hydrated])

  useEffect(() => {
    if (!hydrated) return
    const t = setTimeout(() => {
      saveProgress(userId, state).catch((e) => console.warn('[progress] save failed', e))
    }, 500)

    return () => clearTimeout(t)
  }, [userId, state, hydrated])

  const markLessonComplete = useCallback((lessonId) => {
    setState((s) => {
      if (s.completedLessons.includes(lessonId)) return s
      return {
        ...s,
        completedLessons: [...s.completedLessons, lessonId],
        xp: s.xp + 10,
        streakData: nextStreak(s.streakData, todayISO()),
      }
    })
  }, [])

  const markStepComplete = useCallback((stepId, opts = {}) => {
    const { lessonId } = opts
    setState((s) => {
      if (s.completedSteps.includes(stepId)) return s
      const completedSteps = [...s.completedSteps, stepId]
      const next = {
        ...s,
        completedSteps,
        xp: s.xp + 2,
        streakData: nextStreak(s.streakData, todayISO()),
      }
      if (lessonId && opts.lessonComplete && !s.completedLessons.includes(lessonId)) {
        next.completedLessons = [...s.completedLessons, lessonId]
        next.xp += 10
      }
      return next
    })
  }, [])

  const recordQuizScore = useCallback((entry) => {
    setState((s) => ({
      ...s,
      quizScores: [...s.quizScores, { ...entry, date: new Date().toISOString() }],
      xp: s.xp + 5,
      streakData: nextStreak(s.streakData, todayISO()),
    }))
  }, [])

  const setVocabStatus = useCallback((wordId, status) => {
    setState((s) => {
      const prev = s.vocabProgress[wordId]
      const xpDelta = status === 'known' && prev !== 'known' ? 1 : 0
      const success = status === 'known'
      return {
        ...s,
        vocabProgress: { ...s.vocabProgress, [wordId]: status },
        vocabSchedule: {
          ...s.vocabSchedule,
          [wordId]: nextSchedule(s.vocabSchedule[wordId], success),
        },
        xp: s.xp + xpDelta,
        streakData: nextStreak(s.streakData, todayISO()),
      }
    })
  }, [])

  const exportData = useCallback(() => state, [state])

  const value = useMemo(
    () => ({
      ...state,
      // True once this user's saved progress has loaded. Anything that WRITES on its own
      // (PathRewards) must wait for it, or it acts on initialState while the load is in flight.
      hydrated,
      markLessonComplete,
      markStepComplete,
      recordQuizScore,
      setVocabStatus,
      exportData,
    }),
    [state, hydrated, markLessonComplete, markStepComplete, recordQuizScore, setVocabStatus, exportData]
  )

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
}

export function useProgressContext() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgressContext must be used inside ProgressProvider')
  return ctx
}

export function selectDueWords(words, schedule) {
  const today = todayISO()
  return words.filter((w) => {
    const sched = schedule[w.id]
    return !sched || sched.dueDate <= today
  })
}

// Session selection, ported from the web app so the Words hub/session can split
// the queue into due REVIEWS (studied before, dueDate reached) and a capped set
// of NEW words. Uncapped, day one asked for every word at once — the cap keeps
// a session short. Schedule shape matches nextSchedule() above.
export const DAILY_NEW_LIMIT = 10

export function selectReviewWords(words, schedule) {
  const today = todayISO()
  return words.filter((w) => {
    const sched = schedule[w.id]
    return sched && sched.dueDate <= today
  })
}

export function selectNewWords(words, schedule, limit = DAILY_NEW_LIMIT) {
  const fresh = words.filter((w) => !schedule[w.id])
  return limit == null ? fresh : fresh.slice(0, limit)
}

// A day's session is capped. Uncapped, a backlog of 300 due reviews became one
// unfinishable session and the whole feature stopped being "a few words a day".
// Reviews still come first (they're actually due); new words fill whatever room is left.
// ⚠️ 25 → 10 — 2026-11-22 (author: "make the today's session only have 10 words").
// Every screen reads this one constant (Words hub, session, Home's due count, Review),
// so they all agree. Was: export const SESSION_LIMIT = 25
export const SESSION_LIMIT = 10

// Same day → same order, on every screen and every re-render. The Words hub, the
// home card, and the session screen each call selectSession independently, so an
// unseeded Math.random() would hand them three different decks (and reshuffle on
// every render). Seeding from the date makes the sample stable for the day and
// different tomorrow. Plain LCG — this picks flashcards, not crypto keys.
function seededShuffle(list, seed) {
  let s = 0
  for (let i = 0; i < seed.length; i++) s = (s * 31 + seed.charCodeAt(i)) >>> 0
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    const tmp = out[i]
    out[i] = out[j]
    out[j] = tmp
  }
  return out
}

export function selectSession(words, schedule, limit = DAILY_NEW_LIMIT) {
  const allReviews = selectReviewWords(words, schedule)
  // More due than fit → take a per-day RANDOM sample, not the first 25. Slicing
  // the head would drill the same words every day and starve the tail of the
  // backlog forever.
  const reviews =
    allReviews.length > SESSION_LIMIT
      ? seededShuffle(allReviews, todayISO()).slice(0, SESSION_LIMIT)
      : allReviews
  const fresh = selectNewWords(words, schedule, limit).slice(
    0,
    Math.max(0, SESSION_LIMIT - reviews.length)
  )
  return { reviews, fresh, queue: [...reviews, ...fresh] }
}
