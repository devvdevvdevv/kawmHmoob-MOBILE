# The unverified sentence drafts are admin-only now (2026-10-27)

The author: *"Why did you make the unverified sentences available for non
developer users to see. fucking seperate the debugging"*.

Fair. On 2026-10-25 the ruling was *"bring them back, but i will verify them …
still 'seperate' the unverified ones for now"*. They were separated into their
own GROUP — and then that group was put on the sentence-builder hub for every
learner. A group of its own is not the same as separated from learners.

---

## 1. What was exposed

`INCLUDE_UNREVIEWED_AI = false` already keeps `source: 'ai'` sentences out of
topic groups, grammar drills and the open mixed pool. The leak was the group
built to hold them:

| surface | before |
|---|---|
| "Unverified sentences" card, `app/words/sentences/index.jsx` | shown to **everyone** — gated only on `unverifiedCount >= SESSION_LENGTH` |
| `/words/sentences/unverified` | **no guard at all** |

⚠️ **The builder is the one place an unchecked sentence gets DRILLED.** It
scrambles the sentence into chips and marks the learner right only for
reproducing that word order — so a wrong sentence does not just get read, it
gets taught. `sentenceBuilder.js`'s own header says this, citing `animals-tiger`
shipping "Txhob tsis…" with the particles reversed and the builder teaching that
order.

The card's caption was *"Practise them, but trust your sets first"* — which asks
the learner to do the reviewing. That is the author's job, not theirs.

## 2. The fix — two gates, because one is only a suggestion

**The card** (`app/words/sentences/index.jsx`) is behind `showUnverified =
isAdmin(user)`, and its caption now reads "Admin only" and describes reviewing
rather than practising.

⚠️ The `unverifiedCount` useMemo is **still computed for everyone**, because a
hook may not hide behind a condition. It is the section that is gated.

**The route** (`app/words/sentences/[groupId].jsx`) redirects a non-admin to the
hub. Hiding a card is a suggestion; a URL is reachable by deep link, typed
address or back-stack entry. Same lesson `src/lib/admin.js` states and
AdminGate / PaywallGate are built on: guard the destination, not the doorway.

### ⚠️ THE GUARD IS A WRAPPER COMPONENT, AND THE FIRST ATTEMPT WAS WRONG

`if (group === UNVERIFIED && !isAdmin(user)) return <Redirect/>` was first
written partway down `SentenceBuilder()`. eslint rejected it with **20
rules-of-hooks errors**: every one of the ~18 hooks below an early return becomes
conditional.

So the default export is now a four-line `SentenceBuilderRoute()` with two hooks
of its own, deciding whether the screen MOUNTS; `SentenceBuilder` is an ordinary
inner component with its hooks untouched.

`app/path/[unitId]/flashcards.jsx:35` gets away with the inline form only
because its guard sits above every hook in a much smaller file. It is not a
pattern to copy into a screen this size.

A `Redirect` rather than AdminGate's dead-end screen: every OTHER group on that
route is an ordinary drill, so the hub is the right place to land.

## 3. ⚠️ WHAT IS STILL UNREVIEWED AND STILL IN FRONT OF LEARNERS

**This fix covers the standalone drafts group ONLY.** Two other sources of
unreviewed Hmong reach learners, both by the author's own earlier rulings, so
neither was touched:

1. **Path-unit top-ups** — `pathUnitExercises()` fills a short unit from its own
   words' `source: 'ai'` examples and from `pathSentences.js`, each marked
   `unreviewed: true`. The ruling behind it was *"every thing has at least 7
   moderately difficult sentences in the path"*; without it You & Me (4), Time &
   Days (3), Daily Life (1) and Questions (0) lose their Sentences step.
   ⚠️ These also flow into the hub's **mixed review**, via
   `exercisesForUnits` → `exercisesInGroup('path-…')`.
   ⚠️ **And nothing renders the `unreviewed` flag.** Grepping `app/` and
   `src/components/` for `.unreviewed` finds no UI at all, so these are drilled
   with no label — less separated than the group that was just hidden.
2. **`grammarSentences.js`** — `categoryTitle: 'Grammar practice (unreviewed)'`,
   `placeholder: true`, in `allSentenceExercises()`. The hub stopped offering
   those drills on 2026-10-19, but `/words/sentences/mixed` is still a URL.

**The decision is the author's**, because fixing (1) means either accepting four
units with no sentence step or writing the sentences. It is listed here rather
than acted on.

## 4. Verification

`eslint` clean on both changed files. The 20-error first attempt is recorded
above so the wrapper is not "simplified" back into an early return.

Also corrected: a changelog entry claimed, as a learner-facing improvement, that
"the drills built from sentences a speaker has not checked yet are kept in their
own group rather than mixed in with the rest." A learner can no longer see that
group, so the sentence now describes only what they do see — mixed review drawn
from unlocked sets.

⚠️ **NOT verified on a device.** What to check: sign in as a non-admin (or as a
guest) and confirm the hub has no "Unverified sentences" section and that
`/words/sentences/unverified` lands on the hub; then sign in as an admin and
confirm both still work.

Related: [2026-10-19-sentence-builder-hub], [TODO].
