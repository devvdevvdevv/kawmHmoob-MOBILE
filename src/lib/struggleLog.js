// THE SENTENCE STRUGGLE LOG, SAVED — which grammar mistakes a learner keeps making. 2026-12-02.
//
// Author: "go ahead and add that too" (saving the builder's struggle log between sessions; guide
// Step 7, "then make it stick"). The builder counts every grammar hint that fires (`struggles` in
// app/words/sentences/[groupId].jsx); this file keeps a running total across sessions, and the
// sentence builder hub shows the top few as "Mistakes you make most".
//
// WHY NOT THE PRACTICE POOL: pool items are things the practice runner can REPLAY (a consonant, a
// vowel, a word step). A grammar hint isn't a replayable item — it's a rule with a lesson. So it
// gets its own small store, built the same way as src/lib/practicePool.js so it reads the same.
//
// Stored per user: AsyncStorage `sentence-struggles:v1:<user id or 'guest'>`, shaped
//   { entries: { '<hint id>': { id, title, lessonHref, lessonLabel, count, lastAt } } }
//
// HOW IT WORKS (same three pieces as practicePool.js — read that file's comments too):
//   cache      a Map of user → saved state, so every screen shares ONE copy in memory
//   listeners  the screens currently showing it; `write` tells each of them to re-render
//   loadJSON / saveJSON   the actual AsyncStorage read and write (src/lib/storage.js)
// `write` updates the cache first and saves in the background ("fire and forget"), so the screen
// never waits on storage.

import { useEffect, useState, useCallback } from 'react'
import { loadJSON, saveJSON } from './storage.js'
import { useAuth } from '../context/AuthContext.jsx'

const KEY = (scope) => `sentence-struggles:v1:${scope}`
const EMPTY = { entries: {} }

const cache = new Map()     // scope → { entries }
const loading = new Map()   // scope → the Promise of the first load (so two screens don't load twice)
const listeners = new Map() // scope → Set of setState functions

// Tell every mounted screen for this user that the log changed.
function emit(scope) {
  const state = cache.get(scope)
  ;(listeners.get(scope) || new Set()).forEach((fn) => fn(state))
}

// Load from AsyncStorage once per user. Anything recorded before the load finished is merged in
// on top (the `...cache` half), so a mistake made in the first second is never lost.
function ensureLoaded(scope) {
  if (cache.has(scope)) return Promise.resolve(cache.get(scope))
  if (!loading.has(scope)) {
    loading.set(
      scope,
      loadJSON(KEY(scope), EMPTY).then((state) => {
        const merged = { entries: { ...(state?.entries || {}), ...(cache.get(scope)?.entries || {}) } }
        cache.set(scope, merged)
        loading.delete(scope)
        emit(scope)
        return merged
      })
    )
  }
  return loading.get(scope)
}

function write(scope, next) {
  cache.set(scope, next)
  emit(scope)
  saveJSON(KEY(scope), next) // fire and forget
}

/**
 *   const { top, record, clear, count, ready } = useStruggleLog()
 *   record(hint)   ← the builder's check(), each time a grammar hint fires
 *   top(3)         ← the hub: the 3 most-repeated mistakes, biggest count first
 *   clear()        ← the hub's "Clear" link
 */
export function useStruggleLog() {
  const { user } = useAuth()
  const scope = user?.id || 'guest'
  const [state, setState] = useState(() => cache.get(scope) || EMPTY)
  const [ready, setReady] = useState(cache.has(scope))

  // Subscribe while the screen is mounted; unsubscribe when it goes away (the returned function).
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

  // Add one to this hint's count. Takes the hint object grammarHint returns
  // ({ id, title, lessonHref, lessonLabel, … }). Title / link are refreshed each time, so if the
  // author rewrites a hint's English, the hub shows the new wording.
  const record = useCallback((hint) => {
    if (!hint?.id) return
    const cur = cache.get(scope) || EMPTY
    const old = cur.entries[hint.id]
    write(scope, {
      entries: {
        ...cur.entries,
        [hint.id]: {
          id: hint.id,
          title: hint.title,
          lessonHref: hint.lessonHref,
          lessonLabel: hint.lessonLabel,
          count: (old?.count || 0) + 1,
          lastAt: Date.now(),
        },
      },
    })
  }, [scope])

  const clear = useCallback(() => write(scope, EMPTY), [scope])

  // Biggest count first; on a tie, the most recent first.
  const top = (n) =>
    Object.values(state.entries)
      .sort((a, b) => b.count - a.count || (b.lastAt || 0) - (a.lastAt || 0))
      .slice(0, n)

  return { top, record, clear, count: Object.keys(state.entries).length, ready }
}
