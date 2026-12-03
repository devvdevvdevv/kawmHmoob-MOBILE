// PRACTICE PROGRESS — right/wrong per WORD for Vocab Practice. Added 2026-11-19.
//
// ProgressContext already answers "did they FINISH this step/lesson?"
// (completedSteps / completedLessons, which also pay XP). It cannot answer
// "which words do they keep getting WRONG?", which is what the author asked
// for: "if a user gets this wrong we can fix it". This file answers that.
//
// ── What is stored ──────────────────────────────────────────────────────────
//   AsyncStorage key  practice-progress:v1:<userId or 'guest'>
//   value             { items: { 'pron-kuv': { right: 3, wrong: 1, last: 'wrong', at: 1732… } } }
//
// One record per `item` (see src/data/vocabPractice.js), not per step, so a
// pick step and a speak step on the same word add up together.
//
// ── Why a module-level cache + listeners ────────────────────────────────────
// Two screens can be mounted at once (the topic screen stays under the lesson
// in the stack). If each kept its own useState copy, the lesson would write,
// and the topic screen would still show the old copy when you came back. One
// shared copy per user, and every hook that uses it re-renders when it changes.
//
// 🧭 Learning note: this is a tiny version of what a "store" library (Zustand,
// Redux) does. Lesson 09 (context and providers) covers the React-only way.

import { useEffect, useState, useCallback } from 'react'
import { loadJSON, saveJSON } from './storage.js'
import { useAuth } from '../context/AuthContext.jsx'

const KEY = (scope) => `practice-progress:v1:${scope}`
const EMPTY = { items: {} }

// A word is "weak" when the most recent try was wrong, or it has been missed
// at least as often as it has been got right. Change the rule here only.
export function isWeak(rec) {
  if (!rec) return false
  return rec.last === 'wrong' || rec.wrong >= rec.right
}

const cache = new Map() // scope -> state
const loading = new Map() // scope -> Promise, so two hooks don't load twice
const listeners = new Map() // scope -> Set of setState functions

function emit(scope) {
  const state = cache.get(scope)
  ;(listeners.get(scope) || new Set()).forEach((fn) => fn(state))
}

function ensureLoaded(scope) {
  if (cache.has(scope)) return Promise.resolve(cache.get(scope))
  if (!loading.has(scope)) {
    loading.set(
      scope,
      loadJSON(KEY(scope), EMPTY).then((state) => {
        // If a record() landed while we were loading, keep it.
        const merged = { items: { ...(state?.items || {}), ...(cache.get(scope)?.items || {}) } }
        cache.set(scope, merged)
        loading.delete(scope)
        emit(scope)
        return merged
      })
    )
  }
  return loading.get(scope)
}

/**
 * Record one attempt. `correct` is true/false. Call it with null (or not at
 * all) for an attempt that can't be judged, e.g. a skipped speak step.
 */
export function recordAttempt(scope, item, correct) {
  if (!item || typeof correct !== 'boolean') return
  const state = cache.get(scope) || EMPTY
  const prev = state.items[item] || { right: 0, wrong: 0 }
  const next = {
    items: {
      ...state.items,
      [item]: {
        right: prev.right + (correct ? 1 : 0),
        wrong: prev.wrong + (correct ? 0 : 1),
        last: correct ? 'right' : 'wrong',
        at: Date.now(),
      },
    },
  }
  cache.set(scope, next)
  emit(scope)
  saveJSON(KEY(scope), next) // fire and forget, storage.js swallows failures
}

/**
 * The hook screens use.
 *   const { items, record, weakItems, ready } = usePracticeProgress()
 */
export function usePracticeProgress() {
  const { user } = useAuth()
  const scope = user?.id || 'guest'
  const [state, setState] = useState(() => cache.get(scope) || EMPTY)
  const [ready, setReady] = useState(cache.has(scope))

  useEffect(() => {
    let set = listeners.get(scope)
    if (!set) listeners.set(scope, (set = new Set()))
    const onChange = (s) => setState(s)
    set.add(onChange)
    ensureLoaded(scope).then((s) => {
      setState(s)
      setReady(true)
    })
    return () => set.delete(onChange)
  }, [scope])

  const record = useCallback((item, correct) => recordAttempt(scope, item, correct), [scope])

  /** Item keys that need another look, most recently missed first. */
  const weakItems = useCallback(
    (onlyThese) =>
      Object.entries(state.items)
        .filter(([key, rec]) => (!onlyThese || onlyThese.includes(key)) && isWeak(rec))
        .sort((a, b) => (b[1].at || 0) - (a[1].at || 0))
        .map(([key]) => key),
    [state]
  )

  return { items: state.items, record, weakItems, ready }
}
