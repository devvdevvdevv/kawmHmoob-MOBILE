// BUILD REAL WORDS — the final Foundations block, 2026-11-22.
//
// Author: "need a final foundational, building actual words … for example kuv, koj, nws …
// the tones and vowels will be included, the only difference would be number of consonants.
// Find 10 words that have voice if possible (then as many as you can below 10) that have 1,
// 2, 3, 4 consonants, separate them into 4 foundations. Try to also find some with mid tone
// … for mid tone the user would put the vowel by itself. Showcase at least 4 vowels and 4
// tones, 1 correct, 1 trick, and 4 consonants … keep the consonants similar with a random
// outlier, e.g. r, rh, nrh and plh … some words may not even use consonants, just vowels +
// tones; include that disclaimer … check will always be available."
//
// ── The words ───────────────────────────────────────────────────────────────
// Every word is a dictionary entry (vocabulary.js) WITH A RECORDING, one syllable, chosen
// for a spread of vowels and tones, with mid-tone words (no tone letter) in every part.
// How many exist with audio (scanned 2026-11-22): 1-letter consonant 67 · 2-letter 33 ·
// 3-letter 9 · 4-letter ONE (ntshe). So:
//   Part 1  10 one-letter words + 3 with NO consonant (wb, ob, and ua: just a vowel)
//   Part 2  10 two-letter words
//   Part 3  all 9 three-letter words
//   Part 4  the only four-letter word, then a final mix from every level
// ⚠️ NO NEW HMONG: the words, their recordings and their meanings come from vocabulary.js.
// GLOSS lists the few meanings shortened for the screen (the dictionary's own words, cut
// down), plus nplooj = "leaf" from lessons/hmong-word-structure.js.
//
// ── The pieces ──────────────────────────────────────────────────────────────
// Each word is split by the alphabet (reference.js): the LONGEST consonant it starts with,
// then the longest vowel, then the tone letter (or none = mid). The options per word:
//   consonant  the answer + its 2 most look-alike consonants + 1 outlier sharing no letter
//              (for r: r, rh, nr… + plh). A word with no consonant still shows 4: placing
//              any of them is the trap.
//   vowel      the answer + its most look-alike vowel (the trick) + 2 others
//   tone       the answer + 1 trick + 2 others; a MID-tone word has no right tone piece,
//              so all 4 are traps ("put the vowel by itself").
// Fixed per word (seededShuffle), so a word's options are the same every visit.

import { categories } from './vocabulary.js'
import { consonants, vowels } from './reference.js'
import { seededShuffle, distractors } from './consonantPractice.js'
import { VOWEL_TONE_AUDIO, VOWEL_TONE_AUDIO_FEMALE } from './vowelToneAudio.js' // the pieces' sounds (2026-11-25)

// A consonant's recording (Emily first, like the Foundations consonant lessons), and a vowel +
// tone syllable's (Emily first; '' tone = the bare vowel = its mid tone).
const consByLetter = Object.fromEntries(consonants.map((c) => [c.letter, c]))
const consonantSound = (l) => consByLetter[l]?.audioFemale || consByLetter[l]?.audio || ''
const vowelToneSound = (v, t) => VOWEL_TONE_AUDIO_FEMALE[v + t] || VOWEL_TONE_AUDIO[v + t] || ''

const CONS = consonants.map((c) => c.letter)
const VOWS = vowels.map((v) => v.letter)
const TONES = ['b', 'j', 'v', 's', 'g', 'm', 'd']
const byLength = (list) => [...list].sort((a, b) => b.length - a.length)

/** Split a one-syllable word into { consonant, vowel, tone } by the alphabet. */
export function splitSyllable(word) {
  const w = String(word).toLowerCase()
  const consonant = byLength(CONS).find((c) => w.startsWith(c)) || ''
  const rest = w.slice(consonant.length)
  const vowel = byLength(VOWS).find((v) => rest.startsWith(v)) || ''
  const tone = rest.slice(vowel.length)
  if (!vowel || (tone && !TONES.includes(tone))) return null
  return { consonant, vowel, tone }
}

// Dictionary entry by headword (first one with a recording wins).
const entries = new Map()
for (const cat of categories) {
  for (const w of cat.words || []) {
    const h = String(w.hmongRPA || '').trim().toLowerCase()
    if (h && w.audioFile && !entries.has(h)) entries.set(h, w)
  }
}

// Meanings shortened for the screen (the dictionary's words, trimmed).
const GLOSS = {
  nplooj: 'leaf', // lessons/hmong-word-structure.js
  txhais: 'one of a pair',
  nws: 'he / she',
  muag: 'to sell',
  thiab: 'and',
}
function meaning(h, entry) {
  if (GLOSS[h]) return GLOSS[h]
  return String(entry?.english || '')
    .split(/;| — |\s\(/)[0]
    .replace(/^\(|\)$/g, '')
    .trim()
}

/** Letters with nothing in common with `c`, for the outlier. */
const outlierFor = (c, seed) => {
  const pool = CONS.filter((x) => x !== c && ![...x].some((ch) => c.includes(ch)))
  return seededShuffle(pool, seed)[0]
}

function wordStep(h) {
  const entry = entries.get(h)
  const parts = splitSyllable(h)
  if (!entry || !parts) return null
  const { consonant, vowel, tone } = parts
  const id = `word-${h}`

  const consonantOptions = consonant
    ? [consonant, ...distractors(consonant, CONS).slice(0, 2), outlierFor(consonant, `${id}-out`)]
    : seededShuffle(CONS.filter((c) => c.length === 1), `${id}-cons`).slice(0, 4)

  const vowelTrick = distractors(vowel, VOWS)[0]
  const vowelOptions = [vowel, vowelTrick, ...seededShuffle(VOWS.filter((v) => v !== vowel && v !== vowelTrick), `${id}-vow`).slice(0, 2)]

  // ⚠️ THE LOOK-ALIKE TONE IS ALWAYS THERE — 2026-11-23 (author: "if a tone is b, make sure
  // j is in there to choose; if it's rising, make sure d is in there too. This mostly applies
  // to b, j, d and v, not really s, no tone, or g … no tone is basically don't put anything
  // in, so just fill all 4"). So a word with b gets j among its tone pieces (and j → b,
  // v → d, d → v). s, g and mid-tone words keep 4 random tone pieces as before.
  // Was: [tone, ...3 random others] for every tone.
  const TRICK_TONE = { b: 'j', j: 'b', v: 'd', d: 'v' }
  const trick = TRICK_TONE[tone]
  const toneOptions = tone
    ? [tone, ...(trick ? [trick] : []), ...seededShuffle(TONES.filter((t) => t !== tone && t !== trick), `${id}-tone`).slice(0, trick ? 2 : 3)]
    : seededShuffle(TONES, `${id}-tone`).slice(0, 4) // mid tone: every tone piece is a trap

  // THE PIECES' OWN SOUNDS — 2026-11-25 (author: "there should be an option to hear the sound
  // too, so Ntsib: user picks nts, ts, xy, can hear the sound for each part they're building.
  // For vowels and tones: the vowel by itself plays the vowel mid tone only; if the tone is
  // applied, play the vowel + tone sound"). WordBuildStep plays these as pieces are placed:
  //   cons[letter]   the consonant (Emily where she recorded it)
  //   vowel[v]       the vowel alone = its mid-tone syllable
  //   syl[v + m]     the vowel WITH a tone, for every vowel option × tone option
  const sounds = {
    cons: Object.fromEntries(consonantOptions.map((c) => [c, consonantSound(c)])),
    vowel: Object.fromEntries(vowelOptions.map((v) => [v, vowelToneSound(v, '')])),
    syl: Object.fromEntries(vowelOptions.flatMap((v) => toneOptions.map((t) => [v + t, vowelToneSound(v, t)]))),
  }

  const pieces = [consonant, vowel, tone].filter(Boolean)
  const kinds = [consonant && 'consonant', 'vowel', tone && 'tone'].filter(Boolean)
  return {
    id,
    type: 'wordbuild',
    item: `word-${h}`,
    hmong: h,
    english: meaning(h, entry),
    audio: entry.audioFile,
    pieces,
    kinds,
    breakdown: `${consonant || '(no consonant)'} + ${vowel} + ${tone || '(no tone letter: mid)'}`,
    options: { consonant: consonantOptions, vowel: vowelOptions, tone: toneOptions },
    sounds,
  }
}

// ── For the Words page's "Spell it out" (2026-11-26) ────────────────────────
// Author: "the word builder within the vocab: replace it with the word builder we built in the
// Foundations". Every recorded, one-syllable dictionary word that splits cleanly into consonant +
// vowel + tone, as ready `wordbuild` steps. `onlyIds` narrows to a set of entry ids (a path unit).
export function wordBuildPool(onlyIds = null) {
  const out = []
  for (const [h, entry] of entries) {
    if (onlyIds && !onlyIds.includes(entry.id)) continue
    const step = wordStep(h)
    if (step) out.push(step)
  }
  return out
}

// ── The intro (Part 1) — PLACEHOLDER for the author to rewrite ─────────────
const WORDS_INTRO = {
  id: 'intro-words',
  type: 'concept',
  title: 'Building real words',
  body: [
    'You know the three parts now. Time to put them together into **real words**:',
    // 2026-11-23 (author: "we need to explain and iterate that the user will be sounding out a
    // word, and rebuilding it using the consonant, vowel, and tone if applicable, so the user
    // knows what to do").
    '**What you\'ll do:** you\'ll **hear a word**, **sound it out**, then **rebuild it** piece by piece:',
    { text: '1.  the **consonant** it starts with', list: true },
    { text: '2.  the **vowel** in the middle', list: true },
    { text: '3.  the **tone** letter at the end, **if it has one**', list: true },
    'Say it quietly to yourself first. Where does it start? What\'s the middle sound? Does the pitch go up, down, or stay flat?',
    { text: '**Consonant**  +  **Vowel**  +  **Tone**', list: true },
    { text: '**kuv**  =  k + u + v   (I / me)', list: true },
    { text: '**koj**  =  k + o + j   (you)', list: true },
    { text: '**nws**  =  n + w + s   (he / she)', list: true },
    '**Two things to watch for:**',
    // SPACED OUT 2026-11-23 (author: "space these out … wb = w + b (we two), [then on its own
    // line] ob = o + b (two)"). One example per line. Was two packed lines:
    //   '**Some words have no consonant at all**, just a vowel + tone: **wb** = w + b (we two), **ob** = o + b (two).'
    //   '**Some words have no tone letter.** That's the **mid tone**: place the consonant and vowel and stop. **zoo** = z + oo (good). **ua** (to do) is just a vowel.'
    '**Some words have no consonant at all**, just a vowel + tone:',
    { text: '**wb**  =  w + b   (we two)', list: true },
    { text: '**ob**  =  o + b   (two)', list: true },
    '**Some words have no tone letter.** That\'s the **mid tone**: place the consonant and vowel and stop.',
    { text: '**zoo**  =  z + oo   (good)', list: true },
    { text: '**ua**  =  just a vowel   (to do)', list: true },
    'Each lesson keeps the vowels and tones mixed; only the **consonant** gets longer: one letter, then two, three, and four.',
    '**How it works:** play the word, then tap the pieces in order. Every row has look-alike traps, and a mid-tone word has **no** right tone piece.',
    '**Check is always on.** Checking a half-built word counts as wrong, so build the whole word before you check. Anything wrong comes back until you get it.',
  ],
  examples: ['kuv', 'koj', 'nws'].map((h) => ({ hmong: h, english: splitSyllable(h) ? [splitSyllable(h).consonant, splitSyllable(h).vowel, splitSyllable(h).tone].filter(Boolean).join(' + ') : '', audio: entries.get(h)?.audioFile || '' })),
}

const PART_WORDS = [
  { title: 'One-letter consonants', intro: 'Words that start with a single consonant, plus three with **no consonant at all** (wb, ob, ua).', words: ['kuv', 'koj', 'nws', 'zoo', 'wb', 'me', 'pom', 'ob', 'teb', 'no', 'muag', 'ua', 'siab'] },
  { title: 'Two-letter consonants', intro: 'Words that start with a **double consonant**: ny, ph, pl, ts, nt, qh, xy. Remember the patterns: **+ h** is a breath after, **n +** is a hum before.', words: ['nyiaj', 'phem', 'plaub', 'tsib', 'ntev', 'qhia', 'ntau', 'xya', 'tsawg', 'tsis'] },
  { title: 'Three-letter consonants', intro: 'Words that start with a **triple consonant**. These are all of the recorded ones in the app.', words: ['nplooj', 'txhais', 'tshev', 'ntsib', 'nthuav', 'ntsia', 'tshiab', 'txhiab', 'plhom'] },
  {
    title: 'Four-letter consonants + final mix',
    intro: 'There is **one** recorded four-letter word: **ntshe** (maybe). After it, a final mix of words from every level.',
    words: ['ntshe', 'kuv', 'nyiaj', 'ntsib', 'ua', 'plaub', 'nplooj', 'zoo'],
  },
]

// ★ Part 5: EVERY word — 2026-11-23 (author: "add a 5th build words with all in it"). Each
// distinct word from Parts 1–4 once (33), in a fixed mixed order, so one-letter and
// four-letter consonants, no-consonant and mid-tone words all land side by side.
const ALL_WORDS = [...new Set(PART_WORDS.flatMap((p) => p.words))]
PART_WORDS.push({
  title: 'Every word',
  intro: `All **${ALL_WORDS.length} words** from the four parts, mixed together: one-letter to four-letter consonants, words with no consonant, and words with no tone letter.`,
  words: seededShuffle(ALL_WORDS, 'vp-words-5'),
})

// The lesson card's one-line description, per part (2026-11-23).
const PART_BLURBS = [
  'Sound it out: build Hmong words from a single-letter consonant, a vowel and a tone. Some have no consonant.',
  'Sound it out: build Hmong words that start with a double consonant, plus a vowel and a tone.',
  'Sound it out: build Hmong words that start with a triple consonant, plus a vowel and a tone.',
  'Sound it out: build the four-letter-consonant word, then a mix from every level.',
  'Sound it out: every word from Parts 1–4, mixed. Any consonant length, with or without a tone letter.',
]

export const wordBuildLessons = PART_WORDS.map((p, i) => {
  const id = `vp-words-${i + 1}`
  const steps = p.words.map(wordStep).filter(Boolean)
  return {
    id,
    title: `Build words · Part ${i + 1}: ${p.title}`,
    badge: String(i + 1),
    // A real description, not the word list — 2026-11-23 (author: "get rid of the kuv, koj,
    // nws, zoo etc description, and more accurate description: sound it out, build Hmong
    // words with single consonant with vowels and tones"). Was: blurb: p.words.join(', ')
    blurb: PART_BLURBS[i] || p.title,
    steps: [
      ...(i === 0 ? [WORDS_INTRO] : []),
      {
        id: 'concept',
        type: 'concept',
        title: p.title,
        body: [
          p.intro,
          // "Sound it out, then rebuild it" on every part's card too (2026-11-23).
          // Was: `**In this part:** ${steps.length} words. Play each one, build it from the pieces, then check.`
          `**In this part:** ${steps.length} words. For each one: **listen**, **sound it out**, then **rebuild** it from the pieces (consonant, vowel, and the tone if it has one), then check.`,
          'After each word you\'ll see how it splits: consonant + vowel + tone.',
        ],
        examples: steps.slice(0, 3).map((s) => ({ hmong: s.hmong, english: s.english, audio: s.audio })),
      },
      ...steps,
    ],
  }
})

// ── Development check: every chosen word resolved to a recorded entry ───────
if (typeof __DEV__ !== 'undefined' && __DEV__) {
  const missing = PART_WORDS.flatMap((p) => p.words).filter((h) => !wordStep(h))
  if (missing.length) console.warn('[wordBuildPractice] words with no recorded entry / no split', missing)
}
