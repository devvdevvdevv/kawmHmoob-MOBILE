import { useCallback, useEffect, useRef, useState } from 'react'
import {
  useAudioRecorder,
  createAudioPlayer,
  AudioModule,
  setAudioModeAsync,
} from 'expo-audio'
import * as FileSystem from 'expo-file-system/legacy'
import { WAV_OPTIONS } from '../lib/recordingOptions.js' // §7 — asks for linear PCM, not AAC
import { claimPlayback, releasePlayback, PLAYBACK_INTERRUPTION_MODE } from '../lib/audioOwner.js'

// Record the learner's voice and play it back. Box 1 of the pronunciation
// pipeline (see learning/pronunciation/voice-record-step-lesson.md).
//
// This hook is the RECORDING half only — it produces a file `uri` and can play
// it. Pitch detection / tone scoring (Boxes 2-3) read that file later; nothing
// here knows about tones yet.
//
// `status`: 'idle' | 'recording' | 'denied'

// ⚠️ RECORDING CEILING. An unbounded recording is a real hazard, not a tidiness
// issue: 44.1kHz 16-bit mono is ~5MB per minute, and wavDecode loads the whole
// file into one Float32Array to analyse it. Tap Record, put the phone in a
// pocket, and that array is hundreds of megabytes.
//
// 15s is deliberately generous — nothing this module teaches is longer than a
// sentence — so hitting it means something went wrong, not that someone was
// being thorough.
const MAX_RECORDING_MS = 15000

// ⚠️ PLAYBACK WATCHDOG — 2026-09-30. `playing` used to have one exit only,
// `didJustFinish`, so a take that never started playing left the button stuck
// until the app was restarted. expo-audio's AudioStatus has NO error field, so
// "it failed" is only ever observable as the absence of progress. Mirrors
// useAudio.js; see notes/2026-09-30-internal-testing-bugs-*.md (B1).
const PLAYBACK_CEILING_MS = 15000
const FINISH_GRACE_MS = 1500

// Delete a take we are finished with. Without this every recording a learner
// ever makes stays in the app sandbox forever, and the app eventually shows up
// in Settings using gigabytes for files nothing will ever read again.
//
// idempotent:true so a missing file is not an error — the recorder may have
// already replaced it.
async function discardTake(uri) {
  if (!uri) return
  try { await FileSystem.deleteAsync(uri, { idempotent: true }) } catch {}
}

// ── ⚠️ ONE PLAYBACK PLAYER FOR EVERY TAKE — 2026-10-27 ──────────────────────
//
// THE REPORT: "I record in a speak lesson and Play mine does nothing."
//
// SAME CAUSE AS THE 2026-10-08/14 HUNT, AND IT WAS ONLY EVER FIXED IN
// useAudio.js. See notes/2026-10-14-audio-fixed-interruption-mode.md §2:
// `remove()` returning does not promise the AudioTrack and codec behind it are
// freed, and Android's output tracks are a finite pool. Churn roughly forty of
// them and new players get a sink that renders nothing — `playing=true`, the
// clock frozen at 0.00, no exception, silence until the app restarts.
//
// playTake() used to call createAudioPlayer() on every press and remove() after.
// useAudio was converted to one reused player; this file, usePronunciation.js and
// lib/playToEnd.js were not.
//
// ⚠️ AND THE SPEAK LESSON IS THE WORST PLACE FOR IT. LessonScroll.jsx keeps every
// revealed step MOUNTED ("steps reveal one at a time but stay on screen"), so a
// lesson holds one of these hooks per say/recall/dialogue step — each one
// previously its own private player. One "Play mine" plus one A/B compare is
// FOUR fresh players (playToEnd makes three), so an eight-step lesson with a
// couple of retakes burned fifty. The native word clips in the same lesson burn
// none, because useAudio was fixed — which is exactly why this presented as a
// new, unrelated bug.
//
// ⚠️ MODULE SCOPE, NOT THE HOOK, for the same reason useAudio.js hoisted its
// state: many instances, one speaker. State inside the hook means one player per
// mounted step, which is the thing being fixed.
let takePlayer = null
// Who is sounding, as { token, setPlaying }. Only that instance gets its
// `playing` cleared, so releasing cannot un-press the button on another step.
let takeOwner = null
let takeTimer = null
// ⚠️ SET WHEN A TAKE FAILS. The player is reused, so one that has stopped
// rendering would poison every press after it. A failure marks it untrustworthy;
// the release below tears it down and the next press builds a fresh one.
// Reuse normally, hard reset after a failure.
let takeBroken = false
// Per-press diagnostic state. It CANNOT live in a closure: a reused player has
// one listener for its whole life, so playTake() resets these on every press.
let takeSawPlaying = false
let takeRetried = false
// Set when a take fails, cleared when the session is re-established. The next
// press repairs the session before playing — recovery on a tap, not a restart.
let takeSessionDirty = false

// ⚠️ THE PLAYBACK SESSION, IN ONE PLACE. This exact call was written out twice
// in this file, each copy carrying a comment saying the two must not drift. A
// third caller (the take-failure repair below) is one copy too many; one
// function is how they cannot drift.
function restorePlaybackSession() {
  return setAudioModeAsync({ interruptionMode: PLAYBACK_INTERRUPTION_MODE, allowsRecording: false, playsInSilentMode: true })
}

// ONE exit, reachable from six places: a normal finish, the watchdog, the next
// playTake(), starting a new recording, reset(), and unmount.
//
// ⚠️ PAUSE, DO NOT REMOVE — that is the whole fix. `takeBroken` is the one
// exception: a player that failed is never trusted again.
function releaseTakePlayer(reason = 'unknown') {
  if (takeTimer) { clearTimeout(takeTimer); takeTimer = null }
  if (takePlayer) {
    try {
      if (takeBroken) {
        takePlayer.remove()
        takePlayer = null
      } else {
        takePlayer.pause()
      }
    } catch (e) {
      // A player that will not pause is itself the failure, so the next press
      // starts over rather than reusing it.
      console.warn('[record] take player pause/remove threw — discarding it', e)
      takeBroken = true
      takePlayer = null
    }
  }
  const owner = takeOwner
  takeOwner = null
  if (owner) {
    // Hand the speaker back, and clear the button on the step that owns it.
    releasePlayback(owner.token)
    owner.setPlaying(false)
  }
  // ⚠️ ONLY LOG A RELEASE THAT HAD SOMETHING TO RELEASE. playTake() calls this
  // unconditionally before every press, and thirty "released nothing" lines
  // would bury the ones that matter. The reason is the point of the line:
  // 'finish' and 'replaced' are healthy, 'watchdog' and 'play-failed' are not.
  if (__DEV__ && owner) console.log('[record] ⏹ take released — reason=' + reason)
}

// ⚠️ ONE STATUS LISTENER PER PLAYER, attached when it is built and serving every
// take that player goes on to play. Mirrors attachStatusListener in useAudio.js.
function attachTakeListener(p) {
  p.addListener('playbackStatusUpdate', (s) => {
    // A replaced player can still deliver one last event; it must not clear
    // state belonging to the take that replaced it.
    if (takePlayer !== p) return
    if (s?.playing) takeSawPlaying = true
    if (s?.didJustFinish) return releaseTakePlayer('finish')

    // ⚠️ PLAY AGAIN ONCE LOADED, IF IT NEVER STARTED. A player can be told to
    // play before its asset is ready, and expo-audio reports no error when that
    // call lands on nothing. `takeRetried` stops this looping.
    if (s?.isLoaded && !s.playing && !takeSawPlaying && !takeRetried && (s.currentTime || 0) === 0) {
      takeRetried = true
      if (__DEV__) console.log('[record] take loaded but not playing — calling play() again')
      try { p.play() } catch (e) { console.warn('[record] take retry play threw', e) }
    }

    // Tighten the deadline once the take says how long it really is. `takeTimer`
    // is checked so this only ever re-arms a live timer.
    if (s?.isLoaded && s.duration > 0 && takeTimer) {
      clearTimeout(takeTimer)
      takeTimer = setTimeout(() => failTakePlayback(p, 'duration'), s.duration * 1000 + FINISH_GRACE_MS)
    }
  })
}

// ⚠️ THE WATCHDOG USED TO BE `setTimeout(releasePlayer, 15000)` AND LOGGED
// NOTHING AT ALL. That is why a failed take was invisible: the button quietly
// un-pressed itself fifteen seconds later with not one line anywhere, so there
// was no way to tell a dead player from an unreadable file from a wrong session.
//
// The final status snapshot is the most informative thing in this file when a
// take fails — whether it was buffering, whether it claimed to be playing, and
// where the clock stopped. It is read BEFORE the player is paused, so
// `state=idle` here means ExoPlayer gave up on its own, which is what a failure
// to open the audio output looks like.
function failTakePlayback(p, which) {
  // A stale timer from a take that has already been replaced must not report on
  // the one playing now.
  if (takePlayer !== p) return
  let final = null
  try { final = p.currentStatus } catch { /* a removed player has none */ }
  console.warn(
    '[record] ⏱ take playback watchdog —', which,
    takeSawPlaying ? 'it SAID playing but never finished' : 'it NEVER started (playing stayed false)',
    final
      ? `| final: t=${final.currentTime?.toFixed?.(2)} dur=${final.duration?.toFixed?.(2)} playing=${final.playing} buffering=${final.isBuffering} state=${final.playbackState} mute=${final.mute}`
      : '| final: unavailable',
  )
  // The player accepted a take and rendered nothing, so it is not reused:
  // releaseTakePlayer tears it down and the next press builds a fresh one.
  takeBroken = true
  releaseTakePlayer('watchdog')
  // And the session gets repaired, so the NEXT press works rather than the next
  // app launch.
  takeSessionDirty = true
  restorePlaybackSession().catch((e) => {
    if (__DEV__) console.warn('[record] session re-assert after a failed take failed', e)
  })
}

export function usePronunciation() {
  // WAV_OPTIONS is applied at prepareToRecordAsync() time — the format is decided
  // BEFORE capture, never converted afterward.
  const recorder = useAudioRecorder(WAV_OPTIONS)
  const [status, setStatus] = useState('idle')
  const [uri, setUri] = useState(null)
  const [playing, setPlaying] = useState(false)

  // Auto-stop timer for MAX_RECORDING_MS.
  const timerRef = useRef(null)
  // This instance's claim on the speaker — 2026-10-09. An object identity, not a
  // name: two screens can each be running a recorder, and they must not look
  // like one owner. See src/lib/audioOwner.js.
  const speakerRef = useRef({})
  // Latest uri in a ref, so unmount cleanup can delete a take it never rendered.
  const uriRef = useRef(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current) { clearTimeout(timerRef.current); timerRef.current = null }
  }, [])

  // ⚠️ setPlaying(false) BELONGS HERE. Releasing the player while leaving
  // `playing` true is the stuck-button state with extra steps: no sound, and a
  // UI insisting otherwise. Every caller of this wanted both halves.
  //
  // ⚠️ AND IT NO LONGER REMOVES THE PLAYER — see the module header. This is the
  // per-instance wrapper: it clears THIS step's button, and only tears the
  // shared player down if this step is the one sounding. Without that guard, one
  // step's reset() would cut off a take another step started.
  const releasePlayer = useCallback(() => {
    if (!takeOwner || takeOwner.token === speakerRef.current) releaseTakePlayer('release')
    setPlaying(false)
  }, [])

  useEffect(() => { uriRef.current = uri }, [uri])

  // On unmount: release the player, cancel the timer, and bin the take. The
  // learner has left this step; the file has no reader left.
  useEffect(() => {
    return () => {
      releasePlayer()
      if (timerRef.current) clearTimeout(timerRef.current)
      discardTake(uriRef.current)
    }
  }, [releasePlayer])

  const start = async () => {
    try {
      const perm = await AudioModule.requestRecordingPermissionsAsync()
      if (!perm.granted) { setStatus('denied'); return }

      // Any previous take is now stale — drop it so the UI can't offer to play a
      // recording that no longer matches what the learner is doing.
      releasePlayer()
      setPlaying(false)
      // Delete it, do not just forget it — dropping the reference leaks the file.
      discardTake(uriRef.current)
      setUri(null)

      // iOS needs the audio session put into recording mode first.
      // 'doNotMix' while recording too — see the note in app/_layout.jsx.
      await setAudioModeAsync({ interruptionMode: 'doNotMix', allowsRecording: true, playsInSilentMode: true })

      await recorder.prepareToRecordAsync()
      recorder.record()
      setStatus('recording')

      // Safety ceiling. stop() clears this, so it only ever fires when the
      // learner did not stop themselves.
      clearTimer()
      timerRef.current = setTimeout(() => {
        if (__DEV__) console.warn('[record] hit the ' + MAX_RECORDING_MS + 'ms ceiling — auto-stopping')
        stop()
      }, MAX_RECORDING_MS)
    } catch (e) {
      console.warn('[record] start failed', e)
      setStatus('idle')
      // ⚠️ SAME HOLE AS usePcmRecorder's start(), fixed 2026-10-07. The session
      // was already flipped to allowsRecording:true above; if prepareToRecordAsync
      // or record() throws we never reach stop(), so without this the session
      // stays in recording mode and iOS routes every later clip to the earpiece.
      // The UI shows 'idle', which is why this looked like "audio randomly stops
      // working" rather than like a failed recording.
      try {
        await restorePlaybackSession()
      } catch (e2) {
        console.warn('[record] audio mode restore after failed start failed', e2)
      }
    }
  }

  const stop = async () => {
    clearTimer()
    try {
      await recorder.stop()
      setUri(recorder.uri)
    } catch (e) {
      console.warn('[record] stop failed', e)
    } finally {
      // ⚠️ iOS: leaving allowsRecording=true routes playback to the quiet
      // EARPIECE, so "Play my take" sounds broken/inaudible. Flipping it back
      // sends audio to the speaker again.
      //
      // ⚠️ MOVED INTO THE FINALLY — 2026-09-30. It used to sit inside the try,
      // on the line AFTER `await recorder.stop()`. A recorder that failed to
      // stop therefore skipped it entirely and stranded the session in
      // recording mode FOR THE REST OF THE PROCESS: every clip afterwards
      // played into the earpiece, and `status` was still reset to 'idle' below
      // so the UI looked perfectly fine. Restoring the session is exactly the
      // kind of work that matters MORE when the thing before it failed.
      try {
        await restorePlaybackSession()
      } catch (e) {
        console.warn('[record] audio mode restore failed', e)
      }
      setStatus('idle')
    }
  }

  // Throw away the current take so the learner can record again from scratch.
  // Used by the "Try again" self-assessment: saying you want another go should
  // actually GIVE you another go, not just record a preference.
  const reset = useCallback(() => {
    releasePlayer()
    setPlaying(false)
    discardTake(uriRef.current)
    setUri(null)
  }, [releasePlayer])

  // Play the take back. NOTE: this deliberately does NOT use useAudio() —
  // that hook runs sources through resolveAudioSrc(), which is built for bundled
  // '/assets/audio/…' paths and would mangle a 'file:///…' recording into null.
  // A local recording is already a playable uri; hand it straight to the player.
  //
  // ⚠️ ASYNC NOW, AND NO CALLER AWAITS IT — same as useAudio's play(). The
  // session repair below is a promise; a Button's onPress is fire-and-forget and
  // that is still correct.
  const playTake = useCallback(async () => {
    if (!uri) return
    // Stop whatever is sounding first — including a take another step started.
    releaseTakePlayer('replaced')

    // ⚠️ REPAIR THE SESSION FIRST IF THE LAST TAKE FAILED. Awaited, because
    // starting a take into a session that is still being configured is the exact
    // failure being recovered from. Only ever runs after a failure, so it costs
    // a healthy press nothing.
    if (takeSessionDirty) {
      if (__DEV__) console.log('[record] previous take failed — re-establishing the audio session first')
      try {
        await restorePlaybackSession()
        takeSessionDirty = false
      } catch (e) {
        // Logged, then carry on and try to play: a take that might not sound
        // beats a button that does nothing.
        console.warn('[record] session repair before a take failed', e)
      }
    }

    try {
      // ⚠️ RESET THE PER-PRESS COUNTERS BEFORE THE PLAYER IS TOUCHED. The
      // listener is already attached on a reused player and can fire the moment
      // replace() lands, so resetting afterwards would have it counting against
      // the previous take.
      takeSawPlaying = false
      takeRetried = false

      let p = takePlayer
      if (p && !takeBroken) {
        p.replace({ uri })
        // ⚠️ seekTo(0) AFTER replace, because a reused player keeps its
        // position: without it a second press of the same take starts at the end
        // and finishes instantly, which is its own silent bug.
        p.seekTo(0).catch(() => {})
      } else {
        p = createAudioPlayer({ uri })
        takePlayer = p
        takeBroken = false
        attachTakeListener(p)
      }

      takeOwner = { token: speakerRef.current, setPlaying }
      setPlaying(true)
      // Take the speaker, so a word clip still sounding does not play over the
      // take — 2026-10-09.
      claimPlayback(speakerRef.current, releasePlayer)

      // Armed before play(): a take that fails instantly still needs something
      // waiting to free the button.
      takeTimer = setTimeout(() => failTakePlayback(p, 'ceiling'), PLAYBACK_CEILING_MS)

      p.play()
    } catch (e) {
      console.warn('[record] playback failed', e)
      takeBroken = true
      releaseTakePlayer('play-failed')
    }
  }, [uri, releasePlayer])

  // `stopPlayback` is exported so a stuck take can be cleared by tapping, the
  // same escape hatch AudioButton got. Callers that ignore it lose nothing.
  return { status, uri, start, stop, playTake, playing, reset, stopPlayback: releasePlayer }
}
