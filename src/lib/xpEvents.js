// XP EVENTS — "you just earned N XP", from ProgressContext to the toast. 2026-11-13.
//
// The author: "users need to earn points for completing paths too". They already
// did (+2 per step, +1 per word marked Known, +5 per quiz, +10 per finished unit
// via PathRewards) — but nothing ever SHOWED it, so it read as if paths paid
// nothing. This carries each gain to src/components/common/XpToast.jsx.
//
// A plain module-level emitter, not context: the toast mounts once at the root and
// the gain is a moment, not state anyone renders from.

const listeners = new Set()

/** Subscribe to XP gains. Returns the unsubscribe function. */
export function onXpGain(cb) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

/** Announce a positive XP gain. Callers pass the delta, never the total. */
export function emitXpGain(amount) {
  if (!(amount > 0)) return
  for (const cb of listeners) {
    try { cb(amount) } catch (e) { console.warn('[xp] toast listener threw', e) }
  }
}
