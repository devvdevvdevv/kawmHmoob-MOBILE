import { createAudioPlayer } from 'expo-audio'
import { resolveAudioSrc } from './audioBase.js'
import { claimPlayback, releasePlayback } from './audioOwner.js'

// One token for this module — 2026-10-09. Consecutive playToEnd() calls are a
// SEQUENCE (the A/B compare plays the reference, then the take), never
// simultaneous, so they can share a claim: each call's finish() releases before
// the next one claims. A per-call token would work too; this makes it obvious in
// a log that the compare is one owner rather than a new one per clip.
const SPEAKER_TOKEN = {}

// ── ⚠️ ONE PLAYER, REUSED — 2026-10-27 ──────────────────────────────────────
//
// This module used to call createAudioPlayer() and remove() for EVERY clip, and
// the A/B compare is three clips (native → you → native). That is the native
// churn that killed playback once already: see useAudio.js's header and
// notes/2026-10-14-audio-fixed-interruption-mode.md §2. remove() returning does
// not promise the AudioTrack behind it is freed, Android's output tracks are a
// finite pool, and roughly forty create/destroy cycles later a new player gets a
// sink that renders nothing — no exception, no error field, just silence.
//
// useAudio was converted to a single reused player on 2026-10-14. This file and
// the two playTake() implementations were not, which is why the failure came
// back through the Speak lesson rather than through the word clips.
//
// ⚠️ A/B COMPARE IS THE HEAVIEST CALLER: three players per press, and
// LessonScroll keeps every revealed step mounted, so a lesson's worth of
// compares used to run into dozens.
let player = null
// ⚠️ SET WHEN A CLIP FAILS. A reused player that has stopped rendering would
// poison every clip after it, so a failure means this one is torn down and the
// next call builds a fresh one. Reuse normally, hard reset after a failure.
let playerBroken = false
// The in-flight call's finish(). The listener is attached ONCE per player and
// outlives the call that built it, so it cannot close over a single `finish` —
// it has to look up whichever call is currently waiting.
let activeFinish = null

// Play one clip and RESOLVE WHEN IT FINISHES.
//
// Plain async utility, NOT a hook — no useState/useEffect/useRef. It runs from a
// button press, and hooks may only run during render. The missing `use` prefix
// is the tell.
//
// WHY IT EXISTS: useAudio().play() releases the previous clip before starting a
// new one (see release('replaced') in useAudio.js), so calling it twice
// interrupts rather than queues. And it
// returns as soon as the sound STARTS, never when it ends. To chain clips you
// need something awaitable.
//
// The trick: `didJustFinish` already reports the end — it just arrives as a
// callback. Wrapping it in a Promise turns "call me back" into "await me".
//
// See learning/speak/ab-compare-and-lesson-script-lesson.md Part 1.

/** Sleep for `ms`. setTimeout is a callback API too, so it wraps the same way. */
export function pause(ms) {
  // `resolve`, NOT `resolve()` — hand over the recipe, don't cook it.
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * @param {string|number} source  bundled path, file:// uri, or require()'d asset
 * @param {object}  [opts]
 * @param {boolean} [opts.isRecording]  true for a file:// take — skips resolveAudioSrc
 * @param {number}  [opts.timeoutMs]    safety net if didJustFinish never fires
 * @returns {Promise<void>} resolves when the clip ends (or times out)
 */
export function playToEnd(source, { isRecording = false, timeoutMs = 15000 } = {}) {
  // ── Source resolution — the bug that costs an hour ────────────────────────
  // A bundled clip ('/assets/audio/…') must go through resolveAudioSrc to become
  // a require()'d asset. A RECORDING ('file:///…') must NOT: resolveAudioSrc is
  // built for bundled paths and returns null for a file uri, so your own voice
  // would silently never play — no error, just silence.
  const resolved = isRecording ? { uri: source } : resolveAudioSrc(source)

  if (!resolved) {
    // Nothing playable (e.g. a lesson step with audio: ''). Resolve rather than
    // reject — a missing native clip should skip that leg of the sandwich, not
    // blow up the whole sequence.
    return Promise.resolve()
  }

  return new Promise((resolve) => {
    let timer = null
    let alreadyFinished = false

    // ONE cleanup, reachable from THREE places: normal finish, timeout, error.
    //
    // The guard matters: a clip ending normally at 2s leaves the 15s timer
    // armed. When it fires it calls finish() again. (The Promise itself ignores
    // a second resolve — this flag protects the CLEANUP, not the resolve.)
    //
    // This is a hand-rolled `finally`. A real try/finally cannot work here: the
    // executor returns while the clip is still playing, so a finally block would
    // run seconds before there is anything to clean up.
    const finish = (reason = 'finish') => {
      if (alreadyFinished) return
      alreadyFinished = true
      if (timer) { clearTimeout(timer); timer = null }
      // Stop the shared listener dispatching this call's finish again.
      if (activeFinish === finish) activeFinish = null
      // ⚠️ PAUSE, DO NOT REMOVE — see the module header; this is the fix.
      // `playerBroken` is the exception: a player that rendered nothing is not
      // trusted again, so it really is torn down.
      if (player) {
        try {
          if (playerBroken) {
            player.remove()
            player = null
          } else {
            player.pause()
          }
        } catch (e) {
          // A player that will not pause is itself the failure, so the next call
          // starts over rather than reusing it.
          if (__DEV__) console.warn('[playToEnd] pause/remove threw — discarding the player', e)
          playerBroken = true
          player = null
        }
      }
      releasePlayback(SPEAKER_TOKEN)
      // 'finish' is the healthy path; 'watchdog' and 'error' are the two that
      // used to resolve silently and leave a compare with a missing leg.
      if (__DEV__ && reason !== 'finish') console.log('[playToEnd] ended — reason=' + reason)
      resolve()
    }

    try {
      // resolveAudioSrc returns EITHER a require()'d asset (a number in RN, via
      // AUDIO_MAP) OR a URL string (via AUDIO_BASE_URL). createAudioPlayer takes
      // the asset directly but needs a string wrapped as { uri }. Mirrors
      // useAudio.js.
      const source = typeof resolved === 'string' ? { uri: resolved } : resolved

      if (player && !playerBroken) {
        player.replace(source)
        // ⚠️ seekTo(0) AFTER replace, because a reused player keeps its
        // position. Without it the second leg of an A/B compare starts at the
        // end of the previous clip and finishes instantly — which in a compare
        // is silence exactly where your own voice should be.
        player.seekTo(0).catch(() => {})
      } else {
        player = createAudioPlayer(source)
        playerBroken = false
        // ⚠️ ONE LISTENER FOR THE PLAYER'S WHOLE LIFE, attached before any
        // play(): a very short clip could otherwise finish before anyone is
        // listening, and didJustFinish would fire into the void. It dispatches
        // through `activeFinish` because it outlives the call that built it.
        player.addListener('playbackStatusUpdate', (status) => {
          // `?.` because this fires constantly (loading, buffering, position
          // updates) and a single null status would crash the app.
          if (status?.didJustFinish) activeFinish?.()
        })
      }

      activeFinish = finish
      // Claimed AFTER the player exists, so a failed construction cannot stop a
      // clip another owner is playing on its way out — same order as useAudio.
      claimPlayback(SPEAKER_TOKEN, finish)

      // ⚠️ THE TIMEOUT USED TO BE `setTimeout(finish, timeoutMs)` AND SAID
      // NOTHING. A clip that never rendered resolved exactly like one that
      // played, so a compare simply had a silent leg and left no trace. The
      // final snapshot is read BEFORE the player is paused, so `state=idle`
      // here means ExoPlayer gave up on its own — what a failure to open the
      // audio output looks like.
      timer = setTimeout(() => {
        let final = null
        try { final = player?.currentStatus } catch { /* a removed player has none */ }
        console.warn(
          '[playToEnd] ⏱ watchdog — the clip never finished',
          final
            ? `| final: t=${final.currentTime?.toFixed?.(2)} dur=${final.duration?.toFixed?.(2)} playing=${final.playing} buffering=${final.isBuffering} state=${final.playbackState}`
            : '| final: unavailable',
        )
        playerBroken = true
        finish('watchdog')
      }, timeoutMs)

      player.play()
    } catch (e) {
      if (__DEV__) console.warn('[playToEnd] failed', e)
      playerBroken = true
      finish('error') // never leave the caller awaiting forever
    }
  })
}
