# 2026-12-06 — WAV → mp3: the bundle no longer ships studio masters

PLAN.md Phase 1 item. Follows notes/2026-10-18-vowel-tone-audio-wired.md.

## Result

| | before | after |
|---|---|---|
| `assets/audio` size | 117.0 MB | **16.7 MB** |
| WAV files in the bundle | 220 | **0** |
| `node scripts/convert-audio.mjs --check` | ❌ | **no WAV in the bundle ✅** |

## What was done, in order

1. **ffmpeg.** It wasn't installed, so I used `ffmpeg-static` (npm) from a temporary folder
   and put it on PATH for that one command. Nothing was added to package.json. Next time:
   `winget install ffmpeg`, or `npx ffmpeg-static` gives a path.
2. **`node scripts/convert-audio.mjs --write`** converted all 220 WAVs to mp3 (96k mono)
   beside the originals.
3. **146 hard-coded `.wav` paths in `src/data` were switched to `.mp3`.** This step was
   needed: `resolveAudioSrc` (src/lib/audioBase.js) does an EXACT `AUDIO_MAP` lookup, with no
   .wav→.mp3 fallback, and speakLessons' "ready" check, Flashcard, useAudio and the check
   scripts all read AUDIO_MAP directly. Moving the WAVs without this would have silenced
   every one of those clips.
   - reference.js 60 · speakLessons.js 54 · vocabulary.js 22 · vocabPractice.js 7 · speak.js 3
   - Only paths whose mp3 existed were changed. 8 `.wav` mentions were left alone because they
     are only comments (old filenames: o-notone, ch-redo-2, Ch-redo, nr-redo, KojNojZoo,
     Txuas Siab, KuvTxausSiabHeev, KuvTxuasSiabHeev).
   - The old "⚠️ .wav, not .mp3" warning comments in speak.js / speakLessons.js /
     vocabulary.js are now out of date but left in place (history).
4. **Masters moved to `audio-masters/`** (same subfolders as `assets/audio`), and
   `/audio-masters` is now in `.gitignore`. **This is the only copy of the studio takes: back
   it up.** If a clip ever needs re-encoding, convert from here.
5. **Regenerated:** `node scripts/generate-vowel-tone-audio.mjs` (104/104, all mp3) and
   `node scripts/generate-audio-map.js` (638 entries).

## Verified

- `convert-audio.mjs --check` ✅
- `check-lesson-audio.mjs`: "all referenced paths exist in audioMap ✅" (the 0% lessons are
  ones that haven't been recorded yet, as before)
- `check-foundations.mjs`: 3 problems, all from the earlier change and NOT this one. The
  "Kuv, Koj, Nws" lesson is hidden because `Koj nyob licas?` has no audio yet (blanked
  2026-11-26, waiting on a recording).
- `src/data/contours.json` was already keyed by `.mp3`, so pitch scoring is unaffected.
- `npx expo export --platform web` builds.

## Still to listen to (flagged by the vowel-tone generator, not new)

The filename's tone label disagrees with the spelling. If the recording matches the LABEL,
it's the wrong tone:
- `au-tone/aum-lowrising.mp3`: -m = lowfalling
- `ia-tone/ias-notone.mp3`: -s = low
- `u-tone/um-lowrising.mp3`: -m = lowfalling

## New recordings from now on

Drop the WAV in `assets/audio/...` → `node scripts/convert-audio.mjs --write` → move the WAV
to `audio-masters/` → point the data at the `.mp3` → `node scripts/generate-audio-map.js`.
