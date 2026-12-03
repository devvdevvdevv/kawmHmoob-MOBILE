# Recorded takes would not play back in a Speak lesson (2026-10-27)

The author: *"User recorded audio not playing back, this is a different issue
similar to the original audio issue."* Then: *"The audio playback during the
speak lessons."*

It was not a different issue. It was **the same bug, in the three files the fix
never reached.**

Previous note, still correct in every finding: `notes/2026-10-14-audio-fixed-interruption-mode.md`.

---

## 1. What the October fix actually covered

`notes/2026-10-14-…` §2 identified native player churn as a cause: `remove()`
returning does not promise the AudioTrack and codec behind it are freed,
Android's output tracks are a finite pool, and roughly forty create/destroy
cycles later a new player gets a sink that renders nothing — `playing=true`, the
clock frozen at 0.00, `didJustFinish` never fires, no exception, silence until
the app restarts.

That fix was applied to **`useAudio.js` only.** It now holds one player for the
app's lifetime and `replace()`s the source per clip, so `stats.created` stays at
1 forever.

**The app has four playback owners** — `src/lib/audioOwner.js` says so in its own
header, and lists them. Three were never converted:

| owner | players per use, BEFORE |
|---|---|
| `useAudio.js` | 1 for the whole app ✅ fixed 2026-10-14 |
| `usePcmRecorder.js` `playTake` (Android) | 1 per "Play mine" |
| `usePronunciation.js` `playTake` (iOS) | 1 per "Play mine" |
| `lib/playToEnd.js` (A/B compare) | **3** per compare — native → you → native |

## 2. ⚠️ Why the Speak lesson is the worst possible place for it

`LessonScroll.jsx` is a chat-style scroll: *"Steps REVEAL one at a time but STAY
ON SCREEN, stacking downward like a conversation."*

So **every revealed step stays mounted**, and a lesson holds one `useRecorder()`
instance per `say` / `recall` / `dialogue` step — each one previously owning its
own private player, which is precisely the per-button mistake `useAudio` was
hoisted to module scope to escape (see its header, consequence 1).

Per step: one "Play mine" plus one A/B compare is **four** fresh native players.
An eight-step lesson with a couple of retakes burned **fifty**.

Meanwhile the native word clips in the same lesson burn **none**, because
`useAudio` was fixed. Tap the reference clip and it works; tap your own take and
it does not. That asymmetry is the entire reason this presented as a new,
unrelated bug.

## 3. ⚠️ And there was no evidence trail, which is why it looked like nothing happened

`useAudio` got three things these three files did not:

- `playerBroken` — a failed clip is torn down so the next press starts fresh
- `sessionDirty` + a session re-assert — repair on the next **tap**, not the next
  app launch
- the loaded-but-not-playing retry, and a final-status snapshot in the watchdog

`playTake`'s entire watchdog was `setTimeout(releasePlayer, 15000)`, and
`releasePlayer` **logged nothing**. A failed take quietly un-pressed its own
button fifteen seconds later with not one line anywhere. There was no way to
tell a dead player from an unreadable file from a wrong audio session.

`playToEnd`'s timeout was `setTimeout(finish, timeoutMs)` — it **resolved
identically to a clip that played**, so a compare just had a silent leg and left
no trace at all.

## 4. The fix: port the proven pattern outward, invent nothing

All three files now mirror `useAudio.js` exactly.

1. **One reused player per owner, at MODULE scope.** `replace({ uri })` +
   `seekTo(0)` instead of `createAudioPlayer`/`remove()`. Module scope for the
   same reason `useAudio` hoisted: many hook instances, one speaker.
   ⚠️ `seekTo(0)` after `replace` is not optional — a reused player keeps its
   position, so pressing the same take twice would start at the end and finish
   instantly, a silent bug of its own.
2. **`takeBroken` / `playerBroken`.** Reuse normally, hard reset after a failure,
   so one bad player cannot poison every press after it.
3. **`takeSessionDirty` + `restorePlaybackSession()`.** A failed take marks the
   session dirty and the *next press* repairs it before playing.
4. **The watchdog says something.** A `console.warn` with the player's own final
   status, read BEFORE it is paused — so `state=idle` there means ExoPlayer gave
   up on its own, which is what a failure to open the audio output looks like.
   Not behind `__DEV__`, matching `useAudio`.

**A `takeOwner = { token, setPlaying }`** replaces per-instance player refs. Only
the instance that is sounding gets its `playing` cleared, so one step's `reset()`
can no longer cut off a take another step started — the claim-token reasoning
from 2026-10-09, applied one level down.

**`restorePlaybackSession()` also collapses a duplication the file kept warning
about.** That `setAudioModeAsync` call was written out twice in
`usePcmRecorder.js`, each copy commented *"the two must not drift"*. A third
caller was one too many. One function is how they cannot drift.

Players per eight-step lesson: **~50 → 2.**

## 5. ⚠️ WHAT WAS DELIBERATELY NOT TOUCHED

**`interruptionMode: 'doNotMix'` on the two RECORD-mode calls**
(`usePcmRecorder.js`, `usePronunciation.js`) is unchanged.

It was the first suspect, because `notes/2026-10-14-…` documents that value
killing playback **twice**, and these are the last two `doNotMix` calls in the
app. It is not the cause here:

- `setAudioModeAsync` takes `Partial<AudioMode>`, so it merges rather than
  replaces (`node_modules/expo-audio/build/ExpoAudio.d.ts:235`).
- `stop()`'s `finally` **awaits** the restore to `mixWithOthers`.
- The "Play mine" button cannot render until `status !== 'recording'`, and
  `setStatus('idle')` runs **after** that awaited restore. The gate holds.

Per that note's own lesson — a comment outlived the finding that overturned it
and cost two outages — this line is not changed on a hunch.

**`usePronunciation`'s restore is copied byte-for-byte**, without
`shouldRouteThroughEarpiece`. That field is `@platform android` and this is the
iOS path, so adding it would be a no-op — but "a harmless no-op" in this
subsystem has been wrong twice.

## 6. ⚠️ VERIFICATION — AND WHAT IS NOT VERIFIED

Done: `eslint` clean on all three files (the project's 198 errors are
pre-existing, and `useRecorder.js`'s conditional-hook error is the documented
intentional one). Syntax checked. Every anchor in the patch asserted unique
before replacement. One `createAudioPlayer(` call site remains per file, inside
the `else` branch. Both `doNotMix` record calls confirmed present and unchanged.

⚠️ **NOT VERIFIED ON A DEVICE.** This is static reasoning plus a pattern that
worked once. The 2026-10-14 note says five changes landed over three days and
the device was only tested at the end — the same risk applies here.

**How to confirm it, in one lesson:** open a Speak lesson, and for each
say/recall step record, "Play mine", then A/B compare. Before, the takes went
quiet somewhere around the fortieth player with no log line. Now:

- Every take plays → fixed.
- A take fails → there is finally a `⏱ take playback watchdog` line with the
  final status. `state=idle` with the clock at 0.00 is the audio output failing
  to open; `buffering=true` with a frozen clock is the file never arriving. Those
  are different bugs and were previously indistinguishable.
- `⏹ take released — reason=` on every press tells a healthy finish from a
  teardown. `reason=finish` is good; `watchdog` and `play-failed` are not.

Related: [2026-10-14-audio-fixed-interruption-mode],
[2026-10-09-audio-one-speaker-fix], [2026-09-30-audio-stuck-playback-fix],
[2026-09-30-internal-testing-bugs-subscription-and-audio].
