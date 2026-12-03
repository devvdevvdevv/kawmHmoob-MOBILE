// Lesson 15 practice — separating audiences: WHO → WHAT → the DOOR.
// Run:  node js-ts-course/practice/p15-audiences.mjs
//
//   A. who        accountKind — one word for one user
//   B. what       the POLICY table · capabilitiesFor (fail closed)
//   C. the door   shouldShowInterstitial (pure pacing) · adsGuard (a closure)
//   D. explain    written answers, at the bottom
//
// None of this exists in the app yet. src/lib/ads.js has the REAL pacing for C1 —
// read it AFTER you've written yours.
import { check, assert, run, todo } from './check.mjs'

// ════════════════════════════════════════════════════════════════════════════
// A. WHO
// ════════════════════════════════════════════════════════════════════════════

// ── A1: accountKind ─────────────────────────────────────────────────────────
// Take ONE options object { user, isPro } and return exactly one of:
//   'guest'   no user at all, OR user.isGuest is true
//   'school'  user.schoolId is set (any non-empty string)
//   'pro'     isPro is true
//   'free'    everyone else
//
// ⚠️ ORDER: guest first (no account, nothing else can be true), then SCHOOL,
// then pro. A student with Pro is still 'school' (Lesson §2 "Order matters").
// Calling accountKind() with NO argument must return 'guest', not throw.
//
// Hint: guard clauses (Lesson 02 §C) — one `if … return` per line, most special first.
function accountKind(/* your parameters */) {
  return todo('accountKind')
}

// ════════════════════════════════════════════════════════════════════════════
// B. WHAT
// ════════════════════════════════════════════════════════════════════════════

// ── B1: the POLICY table ────────────────────────────────────────────────────
// Fill in true / false for every cell. This IS the product decision, so decide
// it, don't guess what the checks want. The checks below test only the cells
// the lesson argues for (ads, paywall, publicLeaderboard for school and pro).
//
//   ads                may we show ads?
//   paywall            may we show the upgrade screen / Pro locks?
//   publicLeaderboard  may their name appear on the public leaderboard?
//   dailyQuota         are the guest/free daily limits on?
//
// Replace every `undefined`.
const POLICY = {
  guest:  { ads: undefined, paywall: undefined, publicLeaderboard: undefined, dailyQuota: undefined },
  free:   { ads: undefined, paywall: undefined, publicLeaderboard: undefined, dailyQuota: undefined },
  pro:    { ads: undefined, paywall: undefined, publicLeaderboard: undefined, dailyQuota: undefined },
  school: { ads: undefined, paywall: undefined, publicLeaderboard: undefined, dailyQuota: undefined },
}

// ── B2: capabilitiesFor ─────────────────────────────────────────────────────
// Return the capabilities for a kind.
//   • a known kind → a COPY of its row (changing the result must NOT change POLICY)
//   • an unknown kind ('teacher', undefined, 'Pro' with a capital) → FAIL CLOSED:
//     a row with every capability false. Don't throw — the app has to keep working.
//
// Hint: `kind in POLICY` vs `POLICY[kind]` — try both with kind = 'toString'.
// Which one lies? (Use Object.hasOwn.)
function capabilitiesFor(kind) {
  return todo('capabilitiesFor')
}

// ════════════════════════════════════════════════════════════════════════════
// C. THE DOOR
// ════════════════════════════════════════════════════════════════════════════

// ── C1: shouldShowInterstitial ──────────────────────────────────────────────
// A PURE version of noteCompletion's decision in src/lib/ads.js.
// Takes ONE object: { caps, completions, now, lastShownAt, every = 3, gapMs = 180000 }
//   true only when ALL of:
//     caps.ads is true
//     completions is a multiple of `every` (and not 0)
//     now - lastShownAt >= gapMs
// Pure = no module variables, no Date.now() inside. The caller passes the time in,
// which is exactly what makes it testable.
function shouldShowInterstitial(/* your parameters */) {
  return todo('shouldShowInterstitial')
}

// ── C2: adsGuard ────────────────────────────────────────────────────────────
// Return a NEW function that calls fn(...args) only when caps.ads is true, and
// otherwise returns undefined WITHOUT calling fn.
//   const show = adsGuard(capabilitiesFor('school'), () => 'ad!')
//   show() → undefined, and the arrow never ran
// (Lesson 02 §F: the returned function remembers caps and fn.)
function adsGuard(caps, fn) {
  return todo('adsGuard')
}

// ════════════════════════════════════════════════════════════════════════════
// CHECKS — don't edit below, except the D answers at the very bottom.
// ════════════════════════════════════════════════════════════════════════════

check('A1 no argument → guest', () => assert.equal(accountKind(), 'guest'))
check('A1 no user → guest', () => assert.equal(accountKind({ user: null, isPro: true }), 'guest'))
check('A1 isGuest → guest', () => assert.equal(accountKind({ user: { isGuest: true, schoolId: 's1' } }), 'guest'))
check('A1 plain account → free', () => assert.equal(accountKind({ user: { id: 'u' }, isPro: false }), 'free'))
check('A1 Pro → pro', () => assert.equal(accountKind({ user: { id: 'u' }, isPro: true }), 'pro'))
check('A1 school → school', () => assert.equal(accountKind({ user: { id: 'u', schoolId: 's1' } }), 'school'))
check('A1 ORDER: a student with Pro is still school', () =>
  assert.equal(accountKind({ user: { id: 'u', schoolId: 's1' }, isPro: true }), 'school'))
check('A1 empty schoolId is not a school', () =>
  assert.equal(accountKind({ user: { id: 'u', schoolId: '' }, isPro: false }), 'free'))

check('B1 every cell is filled in', () => {
  for (const [kind, row] of Object.entries(POLICY))
    for (const [cap, v] of Object.entries(row))
      assert.equal(typeof v, 'boolean', `POLICY.${kind}.${cap} is still ${v}`)
})
check('B1 school: no ads, no paywall, not on the public leaderboard', () => {
  assert.equal(POLICY.school.ads, false)
  assert.equal(POLICY.school.paywall, false)
  assert.equal(POLICY.school.publicLeaderboard, false)
})
check('B1 pro: no ads', () => assert.equal(POLICY.pro.ads, false))
check('B1 free: ads and paywall', () => {
  assert.equal(POLICY.free.ads, true)
  assert.equal(POLICY.free.paywall, true)
})

check('B2 known kind → its row', () => assert.deepEqual(capabilitiesFor('free'), POLICY.free))
check('B2 returns a copy', () => {
  const c = capabilitiesFor('school'); c.ads = true
  assert.equal(POLICY.school.ads, false, 'changing the result changed POLICY')
})
check('B2 unknown kind fails CLOSED', () => {
  for (const k of ['teacher', undefined, 'Pro', 'toString'])
    for (const v of Object.values(capabilitiesFor(k)))
      assert.equal(v, false, `capabilitiesFor(${String(k)}) let something through`)
})
check('B2 the closed row has every capability key', () =>
  assert.deepEqual(Object.keys(capabilitiesFor('nope')).sort(), Object.keys(POLICY.free).sort()))

const free = { ads: true }, none = { ads: false }
check('C1 3rd completion, long gap → show', () =>
  assert.equal(shouldShowInterstitial({ caps: free, completions: 3, now: 1e6, lastShownAt: 0 }), true))
check('C1 no ads capability → never', () =>
  assert.equal(shouldShowInterstitial({ caps: none, completions: 3, now: 1e6, lastShownAt: 0 }), false))
check('C1 2nd completion → no', () =>
  assert.equal(shouldShowInterstitial({ caps: free, completions: 2, now: 1e6, lastShownAt: 0 }), false))
check('C1 0 completions → no', () =>
  assert.equal(shouldShowInterstitial({ caps: free, completions: 0, now: 1e6, lastShownAt: 0 }), false))
check('C1 too soon after the last → no', () =>
  assert.equal(shouldShowInterstitial({ caps: free, completions: 6, now: 100000, lastShownAt: 0 }), false))
check('C1 custom every / gap', () =>
  assert.equal(shouldShowInterstitial({ caps: free, completions: 5, now: 10, lastShownAt: 0, every: 5, gapMs: 10 }), true))

check('C2 ads on → runs and returns', () =>
  assert.equal(adsGuard({ ads: true }, (a, b) => a + b)(2, 3), 5))
check('C2 ads off → fn never runs', () => {
  let ran = false
  const r = adsGuard(capabilitiesFor('school'), () => { ran = true; return 'ad!' })()
  assert.equal(r, undefined); assert.equal(ran, false)
})

run('Lesson 15 — separating audiences')

// ════════════════════════════════════════════════════════════════════════════
// D. EXPLAIN IT — answer in your own words, in comments. No checks; these are
//    the "you own it" test from the lesson.
// ════════════════════════════════════════════════════════════════════════════
// D1. Why does 'school' come before 'pro' in accountKind? Give the bug that the
//     other order causes (hint: MONETIZATION_ENABLED = false).
//
// D2. Why must "this user is in a school" come from the server, not the phone?
//
// D3. Why does the school check have to stop ads.js's `ads()` from running at
//     all, instead of just hiding the "Watch an ad" button?
//
// 4b answers (from the lesson's in-app section):
//   1. lines in ads.js that change:
//   2. where AudienceProvider goes, what it reads, who reads it:
//   3. three isPro files and the capability each is really asking about:
