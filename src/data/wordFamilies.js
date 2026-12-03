// Word families — Speak practice built on shared rimes.
//
// PLACEHOLDER / BAREBONES. The data shape and the screen exist; the recording,
// comparison, and scoring do NOT. See notes/46 and
// notes/future-implementations/01-pronunciation-dataset.md for the real plan.
//
// THE IDEA
// A "family" is a set of words that share the same ending sound (rime), so the
// learner drills one contrast at a time instead of random words. Because every
// Hmong word is consonant + vowel + tone, you can hold two pieces steady and
// vary the third:
//
//   kind: 'vowel'      → same vowel + tone, vary the CONSONANT   (da, ma, pa)
//   kind: 'tone'       → same consonant + vowel, vary the TONE   (pob, poj, pov…)
//   kind: 'consonant'  → same consonant, vary vowel/tone
//
// The DERIVED letter drills below (consonantFamilies, vowelFamilies) stretch
// those names: they're "say each letter of this type", not a syllable contrast.
// They reuse the kind of the letter they cover — a consonant letter drill is
// `consonant`, a vowel letter drill is `vowel`. Worth knowing before filtering
// on `kind` and expecting only contrast sets.
//
// A fourth kind drills a PATTERN rather than a sound:
//
//   kind: 'phrase'     → same sentence frame, vary the slots (telling the time)
//
// Phrase families have no consonant/vowel/tone breakdown — the unit of practice
// is the whole utterance, so the screen skips the split the letter drills show.
//
// THE EVENTUAL FLOW (not built yet)
//   hear the reference → record yourself → compare → score
//   ≥ PASS_SCORE  → advance to the next word
//   below         → try again
// This is meant to replace the generic mini-quiz at the end of alphabet
// lessons: a speaking task instead of a multiple-choice one.

// Score a learner must beat to advance. Tuning this is a Phase-2 job — it means
// nothing until real scoring exists (notes/19 covers calibrating it honestly).
export const PASS_SCORE = 80

import { consonantGroups, vowelGroups, tones } from './reference.js' // + tones, 2026-11-22
import { VOWEL_TONE_AUDIO, VOWEL_TONE_AUDIO_FEMALE } from './vowelToneAudio.js'
import { toneSlug } from '../lib/syllableTable.js'

// Consonant drills — one per consonant type (single / double / triple /
// quadruple). DERIVED from `consonantGroups` in reference.js, so each drill
// picks up its letters AND their reference recordings automatically; record a
// new consonant and it appears here with no edit. See notes/50.
//
// These replace the `mini-quiz` step the consonant lessons used to end on: a
// multiple-choice question can't show you can *say* a consonant.
// ⚠️ LETTERS ARE CAPITALISED FOR DISPLAY — 2026-10-15 (author: "Capitalize
// everything"). reference.js is inconsistent at source: single consonants are
// lowercase ('c', 'd') while doubles and triples are already capitalised ('Ch',
// 'Hml'), so the Speak drills showed "c d f h" in one card and "Ch Dh Hl Hm" in
// the next. One rule here fixes every surface at once — the family cards, the
// letter tiles, the big letter on the drill, the prev/next buttons and the
// accessibility labels all read `hmong`.
//
// ⚠️ IT IS APPLIED TO `hmong` ONLY, NEVER TO `id` OR `audio`. The ids are
// progress keys (`family-consonant-c`) and the audio paths are filenames; both
// must stay exactly as they are or a learner's practised letters and every clip
// detach. Capitalising a DISPLAY string is safe — nothing in the app matches on
// this field, which was checked before the change.
const cap = (s) => {
  const str = String(s || '')
  return str.charAt(0).toUpperCase() + str.slice(1)
}

const consonantFamilies = consonantGroups.map((g) => ({
  id: `family-consonant-${g.id}`,
  kind: 'consonant',
  focus: g.id,
  // g.title is like 'Single | Cov Tsiaj Ntawv Txiv Tab' — keep the Hmong half.
  title: `${g.title.split('|')[0].trim()} Consonants`,
  description: `Say each ${g.id} consonant. ${g.blurb} Listen first, then record yourself.`,
  pattern: g.blurb,
  words: g.items.map((c) => ({
    id: `family-consonant-${c.letter}`,
    hmong: cap(c.letter),
    english: c.sound || '',
    audio: c.audio || '',
    // The second voice, carried so the Speak screen can pick at RENDER time — this
    // file runs once at load and can't see the preference (2026-10-25).
    audioFemale: c.audioFemale || '',
    example: c.exampleWord || '',  // shown on the family screen's letter card, 2026-09-28
    // A bare consonant has no vowel/tone — the breakdown is skipped for these.
  })),
}))

// Vowel drills — one per vowel type (single / double). Same derivation as the
// consonant families above, from `vowelGroups`, so a newly recorded vowel shows
// up here with no edit.
//
// These exist so the vowel lessons END THE SAME WAY the consonant lessons do.
// Both were alphabet lessons, but the consonant ones moved to a speak-drill
// (notes/50) while the vowel ones were left on the old `mini-quiz` — so the two
// halves of Foundations taught the same kind of thing and then tested it two
// different ways. See notes/60.
//
// Word ids are `family-vowel-<group>-<letter>`, NOT `family-vowel-<letter>`:
// the latter would produce `family-vowel-a`, which is already a family id.
const vowelFamilies = vowelGroups.map((g) => ({
  id: `family-vowel-${g.id}`,
  kind: 'vowel',
  focus: g.id,
  // g.title is like 'Single | Cov Tab' — keep the Hmong half.
  title: `${g.title.split('|')[0].trim()} Vowels`,
  description: `Say each ${g.id} vowel. ${g.blurb} Listen first, then record yourself.`,
  pattern: g.blurb,
  words: g.items.map((v) => ({
    id: `family-vowel-${g.id}-${v.letter}`,
    hmong: cap(v.letter),
    english: v.sound || '',
    audio: v.audio || '',
    audioFemale: v.audioFemale || '', // Emily's no-tone syllable, 2026-10-25
    example: v.exampleWord || '',  // shown on the family screen's letter card, 2026-09-28
    // A bare vowel has no consonant/tone — the breakdown is skipped for these.
  })),
}))

// ── Tone drills: ONE TONE ON EVERY VOWEL — 2026-11-22 (author: "for the eight tones within
// the alphabet drill, add the tones + vowels, and comment out the current tones. For each
// tone, have the user see the tone on every vowel + tone they see, kind of like how it is in
// reference, but include the record / playback feature").
//
// One drill per tone (8), each holding that tone on all 13 vowels: High → ab, eb, ib, ob, ub,
// wb, aib, aub… The same grouping as Reference's /tone/<marker> page, but on the Speak family
// screen, which has the tiles, "Hear it again", and record + play back + compare.
// Replaces the old "The tones" cards on the Speak tab's Alphabet section (the Cim-name drill,
// speak.js group 'speak-tones'), which are commented out there, not deleted.
//
// ⚠️ kind: 'tone' here means "one tone, every vowel". The note at the top of this file
// imagined 'tone' as "one syllable, every tone" (pob/poj/pov…). This is the reverse; the
// family screen reads `kind === 'tone'` to show "vowel + tone letter" instead of "N letters,
// one sound". Nothing else filtered on kind 'tone' before this.
// Both voices: `audio` = the male clip, `audioFemale` = Emily's, chosen at render time by
// the voice preference, like every other alphabet drill. All 104 exist in both.
// Word ids `family-tone-<slug>-<vowel>` are progress keys: don't rename.
const toneVowelOrder = vowelGroups.flatMap((g) => g.items.map((v) => v.letter))
const toneFamilies = tones.map((t) => {
  const slug = toneSlug(t)
  // + the Hmong name (2026-11-22, author: "still refer to them by their Hmong name too, for
  // example, b high tone is still Cim Siab"): "High tone (b) · Cim Siab".
  // Was: `${t.name} tone (b)`
  const cim = t.example2 || ''
  const name = `${t.name} tone${t.marker ? ` (${t.marker})` : ' (no letter)'}${cim ? ` · ${cim}` : ''}`
  return {
    id: `family-tone-${slug}`,
    kind: 'tone',
    focus: slug,
    marker: t.marker,
    title: name,
    description: `${t.description}. Hear it on every vowel, then record yourself and compare.`,
    pattern: t.marker
      ? `vowel + ${t.marker}. The "${t.marker}" is never said: it sets the pitch.`
      : 'vowel + no tone letter (the mid tone).',
    words: toneVowelOrder.map((v) => ({
      id: `family-tone-${slug}-${v}`,
      hmong: cap(v + t.marker),
      english: `${v} + ${t.name.toLowerCase()} tone${cim ? ` (${cim})` : ''}`,
      vowelPart: v,
      toneMarker: t.marker,
      toneName: t.name,
      toneCim: cim, // the Hmong name, shown on the syllable card (2026-11-22)
      audio: VOWEL_TONE_AUDIO[v + t.marker] || '',
      audioFemale: VOWEL_TONE_AUDIO_FEMALE[v + t.marker] || '',
    })),
  }
})

export const wordFamilies = [
  ...consonantFamilies,
  ...vowelFamilies,
  ...toneFamilies, // 2026-11-22: one tone on every vowel, with record / playback
  // ── COMMENTED OUT: no recordings yet ──────────────────────────────────────
  // Speak should only show families that can actually be recorded + scored.
  // These two ("The a family", "Telling the time") are entirely audio: '' —
  // uncomment each once its native recordings exist. Do NOT delete; the Hmong,
  // breakdowns, and ids are worth keeping. See notes/62.
  //
  // {
  //   id: 'family-vowel-a',
  //   kind: 'vowel',
  //   focus: 'a',
  //   title: 'The “a” family',
  //   description:
  //     'Words that share the same ending sound: a consonant + “a”, with no tone letter (the mid tone). Only the first sound changes.',
  //   pattern: 'consonant + a + (no tone)',
  //   words: [
  //     { id: 'family-a-da', hmong: 'da', consonant: 'd', vowel: 'a', tone: '', english: '', audio: '' }, // TODO-VERIFY: meaning of "da"
  //     { id: 'family-a-ma', hmong: 'ma', consonant: 'm', vowel: 'a', tone: '', english: '', audio: '' }, // TODO-VERIFY: meaning of "ma"
  //     { id: 'family-a-pa', hmong: 'pa', consonant: 'p', vowel: 'a', tone: '', english: '', audio: '' }, // TODO-VERIFY: meaning of "pa"
  //   ],
  // },
  // {
  //   id: 'family-time-clock',
  //   kind: 'phrase',
  //   focus: 'teev',
  //   title: 'Telling the time',
  //   description:
  //     'Say each time out loud. The order is always hour → “teev” → minutes → a.m./p.m. Listen first, then record yourself.',
  //   pattern: '[number] teev [minutes] [sawv ntxov / tsaus ntuj]',
  //   words: [
  //     { id: 'family-time-4', hmong: 'Plaub teev', english: "4 o'clock", audio: '' },
  //     { id: 'family-time-2-30', hmong: 'Ob teev pebcaug', english: '2:30', audio: '' },
  //     { id: 'family-time-2-30-mus', hmong: 'Ob teev mus pebcaug', english: '2:30 (the “mus” variant)', audio: '' },
  //     { id: 'family-time-3-46-thiab', hmong: 'Peb teev thiab plaubcaum rau feeb', english: '3:46 (literally "3 hours and 46 minutes")', audio: '' },
  //     { id: 'family-time-6-30-am', hmong: 'Rau teev pebcaug sawv ntxov', english: '6:30 a.m.', audio: '' },
  //     { id: 'family-time-5-25-pm', hmong: 'Tsib teev neesnkaum tsib tsaus ntuj', english: '5:25 p.m.', audio: '' },
  //     { id: 'family-time-now-4', hmong: 'Tamsim nov yog plaub teev', english: "It's 4 o'clock now", audio: '' },
  //     { id: 'family-time-now-4-pm', hmong: 'Tamsim nov yog plaub teev tsuas ntuj', english: "It's 4 p.m. now", audio: '' },
  //     { id: 'family-time-clock-says', hmong: 'Lub teevsij hais tias nws peb teev mus plaubcaum tsib tsaus ntuj', english: 'The clock says it’s 3:45 p.m.', audio: '' },
  //   ],
  // },
  // Next families to build (same shape):
  //   - one per vowel: e, i, o, u, w, then the double vowels
  //   - tone families: same syllable across all 8 tones (pob/poj/pov/po/pos/pog/pom/pod)
  //   - consonant families: one consonant across several vowels
  //   - more phrase families: greetings, asking a price
]

// ── Helpers ─────────────────────────────────────────────────────────────────

export function getWordFamily(familyId) {
  return wordFamilies.find((f) => f.id === familyId) || null
}

export function familiesByKind(kind) {
  return wordFamilies.filter((f) => f.kind === kind)
}
