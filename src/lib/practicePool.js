// THE PRACTICE POOLS — what a learner struggled with, or chose, to practise. 2026-11-25.
//
// Author (first): "keep track of everything a user struggled on: if a user fails a part more
// than twice in a related group (e.g. ag, as), log that at the lesson complete … ask if the
// user would want to add that to the dedicated practice pool."
// Author (later the same day): "make the practice pool editable, so users can add whatever
// tones they feel they need to focus on … but also make it so that the words the user chose
// from the other checks are accessible like it is currently. We should make a pool for each:
// consonants and vowels. Tones will be a part of vowels."
//
// So there are THREE pools, one store:
//   consonants   cons-<letter>                        editable (chips) + added from lessons
//   vowels       vowel-<v>, tone-<m|mid>, syl-<v><m>  editable (chips) + added from lessons
//   words        word-, pron-, sent-, anything else   added from lessons only
// `kindOfItem` decides which pool an item belongs to, from its prefix.
//
// Each entry: { item, kind, label, group?, step?, from, manual, addedAt }
//   step    the exact step it was missed on (lesson-added entries), used for `words` items;
//           consonant / vowel / tone items are re-generated fresh (src/data/*Practice.js)
//   manual  true when added from the editor
//
// Stored per user (AsyncStorage `practice-pool:v1:<user>`, unchanged key; entries saved before
// `kind` existed get it from their item). Module cache + listeners, like practiceProgress.js.

import { useEffect, useState, useCallback } from 'react'
import { loadJSON, saveJSON } from './storage.js'
import { useAuth } from '../context/AuthContext.jsx'

const KEY = (scope) => `practice-pool:v1:${scope}`
const EMPTY = { entries: {} }

export const POOL_KINDS = ['consonants', 'vowels', 'words']

/** Which pool an item belongs to. */
export function kindOfItem(item) {
  const p = String(item).split('-')[0]
  if (p === 'cons') return 'consonants'
  if (p === 'vowel' || p === 'tone' || p === 'syl') return 'vowels'
  return 'words'
}

const cache = new Map()
const loading = new Map()
const listeners = new Map()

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
 *   const { entries, byKind, countOf, has, add, toggle, remove, ready } = usePracticePool()
 *   add([{ item, label, group, step }], fromLessonTitle)   ← the finish screen
 *   toggle({ item, label })                                 ← the editor chips
 */
export function usePracticePool() {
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

  const add = useCallback((items, from = '') => {
    const cur = cache.get(scope) || EMPTY
    const entries = { ...cur.entries }
    for (const x of items || []) {
      if (!x?.item) continue
      entries[x.item] = {
        item: x.item, kind: kindOfItem(x.item), label: x.label, group: x.group,
        step: x.step, from, manual: false, addedAt: Date.now(),
      }
    }
    write(scope, { entries })
  }, [scope])

  const toggle = useCallback(({ item, label }) => {
    const cur = cache.get(scope) || EMPTY
    const entries = { ...cur.entries }
    if (entries[item]) delete entries[item]
    else entries[item] = { item, kind: kindOfItem(item), label, manual: true, from: 'You chose it', addedAt: Date.now() }
    write(scope, { entries })
  }, [scope])

  const remove = useCallback((itemKeys) => {
    const cur = cache.get(scope) || EMPTY
    const entries = { ...cur.entries }
    for (const k of itemKeys || []) delete entries[k]
    write(scope, { entries })
  }, [scope])

  const list = Object.values(state.entries)
    .map((e) => ({ ...e, kind: e.kind || kindOfItem(e.item) }))
    .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0))
  const byKind = (kind) => list.filter((e) => e.kind === kind)
  const has = (item) => Boolean(state.entries[item])

  return {
    entries: list,
    count: list.length, // kept for the topic screen's card (all pools together)
    byKind,
    countOf: (kind) => byKind(kind).length,
    has,
    add,
    toggle,
    remove,
    ready,
  }
}
