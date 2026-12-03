import { useCallback, useEffect, useRef, useState } from 'react'
import { Platform } from 'react-native'
import { useAudioRecorder, AudioStudioModule } from '@siteed/audio-studio'
import { createAudioPlayer, setAudioModeAsync } from 'expo-audio'
import * as FileSystem from 'expo-file-system/legacy'
import { claimPlayback, releasePlayback, PLAYBACK_INTERRUPTION_MODE } from '../lib/audioOwner.js'

// Records REAL 16-bit PCM WAV — on Android too.
//
// WHY THIS EXISTS ALONGSIDE usePronunciation():
// `usePronunciation` uses expo-audio, which wraps Android's MediaRecorder. That
// API's entire format list (3gp/mpeg4/amrnb/amrwb/aac_adts/mpeg2ts/webm) has NO
// PCM option, so on Android it can only ever produce compressed audio — which
// wavDecode.js cannot read, which means no pitch, no score. See
// src/lib/recordingOptions.js for the receipts.
//
// @siteed/audio-studio talks to Android's lower-level AudioRecord API instead,
// which hands back raw samples. Its `encoding: 'pcm_16bit'` is documented as
// working on ALL platforms.
//
// ✅ VERIFIED ON AN ANDROID DEVICE 2026-08-20 via /wav-spike: real PCM in,
// decodes, pitch extracts. The Kotlin build break from notes/2026-08-13 is gone.
//
// ⚠️ NOT verified on iOS. The library claims pcm_16bit on all platforms, but iOS
// already has a proven path (expo-audio → LINEARPCM), so there is no reason to
// gamble it. src/hooks/useRecorder.js picks per platform and explains why.
//
// API mirrors usePronunciation deliberately — including reset() — so useRecorder
// can swap between them with callers noticing nothing. Plus `info`, the format
// metadata that made the spike readable.

// 44100 matches recordingOptions.js: consonants (s/sh/f/t) need the bandwidth to
// sound right on playback. Pitch analysis downsamples to 16k afterwards anyway.
// SampleRate is a union type in this library: 16000 | 44100 | 48000.

// ⚠️ RECORDING CEILING. An unbounded recording is a real hazard, not a tidiness
// issue: 44.1kHz 16-bit mono is ~5MB per minute, and wavDecode loads the whole
// file into one Float32Array to analyse it. Tap Record, put the phone in a
// pocket, and that array is hundreds of megabytes.
//
// 15s is deliberately generous — nothing this module teaches is longer than a
// sentence — so hitting it means something went wrong, not that someone was
// being thorough.
const MAX_RECORDING_MS = 15000

// ⚠️ PLAYBACK WATCHDOG — 2026-09-30. Mirrors useAudio.js / usePronunciation.js.
// `playing` had one exit (`didJustFinish`), and expo-audio's AudioStatus has no
// error field, so a clip that never started was indistinguishable from one
// still going — permanently. See notes/2026-09-30-internal-testing-bugs-*.md.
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
  return setAudioModeAsync({
    interruptionMode: PLAYBACK_INTERRUPTION_MODE,
    allowsRecording: false,
    playsInSilentMode: true,
    // Named explicitly so playback goes back to the speaker rather than
    // inheriting whatever the recording session left behind.
    shouldRouteThroughEarpiece: false,
  })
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
      console.warn('[pcm] take player pause/remove threw — discarding it', e)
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
  if (__DEV__ && owner) console.log('[pcm] ⏹ take released — reason=' + reason)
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
      if (__DEV__) console.log('[pcm] take loaded but not playing — calling play() again')
      try { p.play() } catch (e) { console.warn('[pcm] take retry play threw', e) }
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
    '[pcm] ⏱ take playback watchdog —', which,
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
    if (__DEV__) console.warn('[pcm] session re-assert after a failed take failed', e)
  })
}

const CONFIG = {
  sampleRate: 44100,
  channels: 1,          // mono — one voice, one mic
  encoding: 'pcm_16bit', // ← the entire reason for this hook
}

export function usePcmRecorder() {
  const { startRecording, stopRecording, isRecording } = useAudioRecorder()
  const [status, setStatus] = useState('idle') // 'idle' | 'recording' | 'denied' | 'error'
  const [uri, setUri] = useState(null)
  const [info, setInfo] = useState(null)
  const [error, setError] = useState(null)
  const [playing, setPlaying] = useState(false)

  const timerRef = useRef(null)
  // This instance's claim on the speaker — 2026-10-09. See src/lib/audioOwner.js.
  const speakerRef = useRef({})
  const uriRef = useRef(null)
  // ⚠️ A REF, NOT A DIRECT CALL. The recording ceiling inside start() needs to
  // invoke stop(), but stop is declared BELOW start — naming it in start's deps
  // array would read it before initialisation and throw during render. The ref
  // is assigned after stop exists and always holds the latest one.
  const stopRef = useRef(null)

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

  // On unmount: release the player, cancel the timer, and bin the take.
  useEffect(() => {
    return () => {
      releasePlayer()
      if (timerRef.current) clearTimeout(timerRef.current)
      discardTake(uriRef.current)
    }
  }, [releasePlayer])

  const start = useCallback(async () => {
    try {
      setError(null)
      const perm = await AudioStudioModule.requestPermissionsAsync()
      if (!perm?.granted) { setStatus('denied'); return }

      // Any previous take is stale — drop it so the UI can't offer to play a
      // recording that no longer matches what the learner is doing.
      releasePlayer()
      setPlaying(false)
      // Delete it, do not just forget it — dropping the reference leaks the file.
      discardTake(uriRef.current)
      setUri(null)
      setInfo(null)

      // ⚠️ THE ANDROID AUDIO SESSION, AND WHY THIS HOOK NEEDS IT TOO —
      // 2026-09-30. This file records through @siteed/audio-studio but plays
      // back through expo-audio: TWO native audio stacks sharing ONE session.
      // usePronunciation (iOS) bracketed its recording with setAudioModeAsync
      // from the start; this hook never called it at all, so nothing ever put
      // the session back into playback mode after AudioRecord had held it.
      //
      // When that happens the failure is SILENT: createAudioPlayer succeeds,
      // play() returns, no exception is thrown, no sound comes out — and
      // because nothing plays, `didJustFinish` never fires. That is the
      // "audio sticks after recording and only a restart fixes it" report.
      // 'doNotMix' while recording too: other apps must stop, not duck, or they
      // bleed into the take. (interruptionMode added 2026-10-14 — see _layout.jsx.)
      await setAudioModeAsync({ interruptionMode: 'doNotMix', allowsRecording: true, playsInSilentMode: true })

      await startRecording(CONFIG)
      setStatus('recording')

      // Safety ceiling — see MAX_RECORDING_MS.
      clearTimer()
      timerRef.current = setTimeout(() => {
        if (__DEV__) console.warn('[pcm] hit the ' + MAX_RECORDING_MS + 'ms ceiling — auto-stopping')
        // ⚠️ ROUTED THROUGH stop(), NOT stopRecording() — 2026-09-30. Calling
        // the library directly skipped setUri/setInfo AND the audio-mode
        // restore, so hitting the ceiling silently threw the take away and left
        // the session in recording mode. usePronunciation always called its own
        // stop() here; this hook did not, and the two must behave identically
        // or useRecorder cannot swap between them.
        stopRef.current?.()
      }, MAX_RECORDING_MS)
    } catch (e) {
      console.warn('[pcm] start failed', e)
      setError(e?.message || String(e))
      setStatus('error')
      // ⚠️ RESTORE THE SESSION ON A FAILED START TOO — 2026-10-07. The 09-30
      // pass put the restore in stop()'s finally, which covers a recording that
      // began and then failed. It does NOT cover this path: the mode is flipped
      // to allowsRecording:true a few lines above, so anything that throws
      // between there and 'recording' — a permission refusal, a busy mic,
      // startRecording itself — leaves the session in RECORDING mode and never
      // calls stop(). Every clip afterwards plays into the earpiece or not at
      // all, with no error anywhere, until the app is restarted.
      //
      // Identical to the finally in stop(); the two must not drift.
      try {
        await restorePlaybackSession()
      } catch (e2) {
        console.warn('[pcm] audio mode restore after failed start failed', e2)
      }
    }
  }, [startRecording, releasePlayer, clearTimer])

  const stop = useCallback(async () => {
    clearTimer()
    // ⚠️ A LOCAL, NOT STATE — 2026-09-30. The finally below used to read
    // `status` from the closure to decide whether to reset it. setStatus is
    // async and the closure holds the value from the render that created this
    // callback, so on the failure path `status` was still 'recording': the
    // guard passed and the 'error' set one line earlier was immediately
    // overwritten with 'idle'. A failed stop presented as a successful one with
    // no take — actively hiding the very failures this file needed to report.
    let failed = false
    try {
      const rec = await stopRecording()
      if (rec) {
        setUri(rec.fileUri)
        // The metadata IS the experiment: mimeType/bitDepth/sampleRate tell you
        // whether this platform actually honored the PCM request.
        setInfo({
          fileUri: rec.fileUri,
          mimeType: rec.mimeType,
          sampleRate: rec.sampleRate,
          bitDepth: rec.bitDepth,
          channels: rec.channels,
          size: rec.size,
          durationMs: rec.durationMs,
          platform: Platform.OS,
        })
      }
      return rec
    } catch (e) {
      console.warn('[pcm] stop failed', e)
      failed = true
      setError(e?.message || String(e))
      setStatus('error')
      return null
    } finally {
      // ⚠️ THE RESTORE RUNS WHETHER OR NOT THE RECORDER STOPPED CLEANLY, and
      // that is the point: a session left in recording mode is exactly what
      // kills every later playback, and a failed stop is when it is MOST likely
      // to happen. shouldRouteThroughEarpiece is named explicitly so playback
      // goes back to the speaker rather than inheriting whatever the recording
      // session left behind.
      try {
        await restorePlaybackSession()
      } catch (e) {
        console.warn('[pcm] audio mode restore failed', e)
      }
      if (!failed) setStatus('idle')
    }
    // `status` is deliberately NOT a dependency any more — reading it here was
    // the bug described at the top of this function.
  }, [stopRecording, clearTimer])

  // Kept current so the recording ceiling in start() can reach the latest stop
  // without naming it in a deps array declared above it.
  stopRef.current = stop

  // Throw away the current take so the learner can record again from scratch.
  // Mirrors usePronunciation.reset — the two hooks must stay API-identical or
  // useRecorder cannot swap between them.
  const reset = useCallback(() => {
    releasePlayer()
    setPlaying(false)
    discardTake(uriRef.current)
    setUri(null)
    setInfo(null)
  }, [releasePlayer])

  // Play the take back. A local file uri is already playable — do NOT run it
  // through resolveAudioSrc(), which is built for bundled '/assets/audio/…'
  // paths and would turn a 'file:///…' recording into null.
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
      if (__DEV__) console.log('[pcm] previous take failed — re-establishing the audio session first')
      try {
        await restorePlaybackSession()
        takeSessionDirty = false
      } catch (e) {
        // Logged, then carry on and try to play: a take that might not sound
        // beats a button that does nothing.
        console.warn('[pcm] session repair before a take failed', e)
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
      console.warn('[pcm] playback failed', e)
      takeBroken = true
      releaseTakePlayer('play-failed')
    }
  }, [uri, releasePlayer])

  return {
    status: isRecording ? 'recording' : status,
    uri,
    info,
    error,
    start,
    stop,
    playTake,
    playing,
    reset,
    // Mirrors usePronunciation — the two must stay API-identical or useRecorder
    // cannot swap between them.
    stopPlayback: releasePlayer,
  }
}
