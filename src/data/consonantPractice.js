// CONSONANT LESSONS for Vocab Practice — 2026-11-22.
//
// The author's order (one course, pronouns and letters taking turns):
//    1 Singular pronouns        Kuv, koj, nws                 (vocabPractice.js)
//    2 Single consonants        Part 1, 2, 3                  ← here
//    3 Dual pronouns            Wb, neb, nkawd                (not built yet)
//    4 Double consonants        Part 1–4                      ← here
//    5 Plural pronouns          Peb, nej, lawv                (not built yet)
//    6 Triple consonants        Part 1–3                      ← here
//    7 Quadruple consonants     one lesson                    ← here
//    8 Consonant review         checkpoint, every group       ← here
//    9 Vowels                   main vowels first, in parts   (not built yet)
//   10 Tones                    then the tones, in parts      (not built yet)
//   11 Combined reading         tones + vowels together       (not built yet)
//   12 Yog and descriptions     the next block                (not built yet)
// The sections are put in that order in vocabPractice.js → practiceTopics.
//
// ⚠️ NO NEW HMONG. Every letter, its English "sounds like" hint and its recording come
// from src/data/reference.js (`consonants`, the same list the Alphabet / Reference tab
// shows), so a re-recording there reaches these lessons too. The group names
// ("Cov Tsiaj Ntawv Txiv Tab" …) are reference.js's own consonantGroups titles.
//
// ── One part = one lesson ───────────────────────────────────────────────────
//   1. concept   the letters in this part, each with a play button
//   2. speak     one per letter: hear it, say it (any recording passes)
//   3. pick      one per letter, LISTEN ONLY (promptLang 'audio'): "which one do you
//                hear?" The three wrong options are the LOOK-ALIKES the learner has
//                already met (ph → p, pl, th…), never a letter from a later part.
//
// The `item` of every step is `cons-<letter>`, so a missed letter shows up as
// "N to review" on the topic screen, the same as a missed pronoun.
//
// The parts are grouped by how the letters sound (puff of air, quiet h-, nasal n-…),
// not alphabetically, so letters that are easy to confuse are learned side by side.
// To regroup: move letters between the arrays in PARTS. Nothing else changes.

import { consonants, consonantGroups } from './reference.js'

const byLetter = Object.fromEntries(consonants.map((c) => [c.letter, c]))

// ⚠️ EMILY'S VOICE FIRST — 2026-11-25 (author: "replace the consonants with Emily's recording
// if possible"). Every consonant step, card row and build plays `audioFemale` when Emily
// recorded it, else the original male clip. She has 37 of the 56: every double, triple and
// quadruple EXCEPT hm and nqh, and NONE of the 17 single consonants, so the singles (and
// hm, nqh) stay in the male voice until she records them; they switch automatically then.
// Was: `c.audio` (male) everywhere in this file.
const consAudio = (c) => c.audioFemale || c.audio

// ── The parts ───────────────────────────────────────────────────────────────
// Every letter of every group appears exactly once (checked at the bottom of this
// file in development).
const PARTS = {
  single: [
    { letters: ['c', 'd', 'f', 'h', 'k', 'l'] },
    { letters: ['m', 'n', 'p', 'q', 'r', 's'] },
    { letters: ['t', 'v', 'x', 'y', 'z'] },
  ],
  double: [
    // Notes reworded 2026-11-22 to the author's words. Was: 'A letter plus h: the same sound with a puff of air after it.'
    { letters: ['ph', 'th', 'kh', 'qh', 'rh', 'ch', 'dh'], note: '**+ h**: the single consonant with a breath after it. **ph** is **p** with a breath after.' },
    { letters: ['hl', 'hm', 'hn', 'ml', 'pl'], note: 'hl, hm, hn: an h in front makes the sound quiet and breathy. ml and pl are two letters said as one sound.' },
    { letters: ['np', 'nt', 'nk', 'nq', 'nc', 'nr'], note: '**n +**: the single consonant with a nasal "n" sound at the beginning of it. **np** is **p** with a nasal "n" first.' }, // Was: 'An n in front adds a nasal hum before the sound.'
    // note added 2026-11-22 (author: "emphasis each letter").
    { letters: ['ny', 'ts', 'tx', 'xy'], note: 'In each of these, listen for the **first letter**: the nasalized **"n"** in ny, the noticeable **"t"** in ts and tx, the **"x"** in xy.' },
  ],
  triple: [
    { letters: ['nph', 'nth', 'nkh', 'nqh', 'nch', 'nrh'], note: 'Both at once: a nasal "n" sound at the beginning **and** a breath after. **nph** is **p** with both.' }, // Was: 'The nasal n in front AND the puff of air after.'
    { letters: ['nts', 'ntx', 'npl', 'hml', 'hny'], note: '**n +** a double consonant: **nts** is **ts** with a nasal "n" sound at the beginning. **hml** and **hny** start with a quiet h instead.' },
    { letters: ['tsh', 'txh', 'plh'], note: 'A double consonant **+ h**: **tsh** is **ts** with a breath after.' },
  ],
  quadruple: [
    // note commented out 2026-11-22: GROUP_INTRO.quadruple now says this, letter by letter.
    // note: 'All three are **n +** a double consonant **+ h**: **ntsh** is **ts** with a nasal "n" sound at the beginning and a breath after.'
    { letters: ['nplh', 'ntsh', 'ntxh'] },
  ],
}

// ── How each bigger group is built — 2026-11-22 (author: "for the introduction of double,
// triple and quadruple, we need a brief explanation that these consonants often are sounds
// combined together. Double: usually a nasalized n coming before, or a breathy h coming
// after. Triple: it can be both. Quad: both, but with the more unique double. Explain it
// better though"). Shown on the FIRST part's card of each group, after the group title.
// ⚠️ EXPANDED, PLACEHOLDER — 2026-11-22, later (author: "make the introductions for
// everything a bit better, and explain everything; I will fix it later, but will add to
// it"). The pattern lines above are kept; added: why it matters, a "how to hear it" tip, and
// what the parts cover. English only, no new Hmong. Rewrite freely.
const GROUP_INTRO = {
  double: [
    'Double consonants are usually **two sounds combined into one**.',
    'Most follow one of two patterns:',
    { text: '**n +** a single consonant: a nasal "n" hum comes first.  **np** = n + p', list: true },
    { text: 'a single consonant **+ h**: a breath of air comes after.  **ph** = p + h', list: true },
    'A few, like **hl**, **ny** and **ts**, are their own sounds. Each one is explained as you meet it.',
    '**Why it matters:** **p** and **ph** are different letters, so they make different words. Hearing the breath (or the hum) is the whole difference.',
    '**How to hear it:** hold your hand in front of your mouth. On **ph** you feel a puff of air; on **p** you barely feel anything. For **n +**, the sound starts in your nose, like a short "mm" or "nn" before the letter.',
    '**The four parts:** + h · the quiet h in front (hl, hm, hn) with ml and pl · n + · and a last few with their own sounds (ny, ts, tx, xy). A build review closes the level.',
  ],
  triple: [
    'Triple consonants put the double-consonant patterns **together**:',
    { text: '**n +** consonant **+ h**: the nasal "n" first AND the breath after.  **nph** = n + p + h', list: true },
    { text: '**n +** a double consonant.  **nts** = n + ts', list: true },
    { text: 'a double consonant **+ h**.  **tsh** = ts + h', list: true },
    '**hml** and **hny** are different: they put the quiet, breathy h in front.',
    'If you know the doubles, you can already work out most of the triples.',
    '**How to say them:** slowly first, one piece at a time (n… p… h), then faster and faster until the pieces melt into **one sound**. Three letters is still one sound, not three.',
  ],
  quadruple: [
    'Quadruple consonants are **both patterns at once**, built around one of the more unusual doubles (**pl**, **ts**, **tx**):',
    { text: '**nplh** = n + pl + h', list: true },
    { text: '**ntsh** = n + ts + h', list: true },
    { text: '**ntxh** = n + tx + h', list: true },
    'Four letters, but still **one sound**, said quickly together.',
    'There are only **three**, and you already know every piece of them. This is the last consonant level.',
  ],
}

const GROUP_ORDER = ['single', 'double', 'triple', 'quadruple']
const groupInfo = Object.fromEntries(consonantGroups.map((g) => [g.id, g]))
const NAMES = { single: 'Single consonants', double: 'Double consonants', triple: 'Triple consonants', quadruple: 'Quadruple consonants' }

// ── Helpers ─────────────────────────────────────────────────────────────────

/** The English "sounds like" hint, or '' when it would only repeat the letter (most triples). */
function soundHint(c) {
  const s = (c.sound || '').trim()
  return s && s.toLowerCase() !== c.letter ? `sounds like "${s}"` : ''
}

// ── How a letter is BUILT — 2026-11-22 (author: "with + h, it's the single consonant with
// a breath after; with n +, it's the single consonant with a nasalized 'n' sound at the
// beginning of it. Write this for all"). Rule-based, so every letter that fits gets it:
//   ph, th, kh, qh, rh, ch, dh   → "p with a breath after"
//   tsh, txh, plh                → "ts with a breath after"
//   np, nt, nk, nq, nc, nr       → "p with a nasal "n" sound at the beginning"
//   nts, ntx, npl                → "ts with a nasal "n" sound at the beginning"
//   nph, nth, nkh, nqh, nch, nrh,
//   nplh, ntsh, ntxh             → "p with a nasal "n" sound at the beginning and a breath after"
// NOT these, which only LOOK like the pattern:
//   hl, hm, hn, hml, hny  the h comes FIRST (a quiet, breathy sound), not after
//   ny                    its own sound (like the ny in "canyon"), not n + y
// Letters with no rule keep the "sounds like" hint.
const NOT_N_PLUS = ['ny']
const isKnown = (l) => Boolean(byLetter[l])

function breathBase(letter) {
  // "X with a breath after": ends in h, X is a real consonant, and X isn't just 'h'.
  if (!letter.endsWith('h') || letter.startsWith('h')) return null
  const base = letter.slice(0, -1)
  return base.length > 0 && isKnown(base) ? base : null
}

function builtFrom(letter) {
  if (letter.length > 1 && letter.startsWith('n') && !NOT_N_PLUS.includes(letter) && isKnown(letter.slice(1))) {
    const rest = letter.slice(1)
    const b = breathBase(rest)
    return b
      ? `${b} with a nasal "n" sound at the beginning and a breath after`
      : `${rest} with a nasal "n" sound at the beginning`
  }
  const b = breathBase(letter)
  return b ? `${b} with a breath after` : ''
}

// ── Hand-written explanations — 2026-11-22 (author, per letter: "hl sounds like 'voiceless
// l', there is a h breathing like, h … hm … hn … ml, there is a m kind of nasalized …
// pl, there is a p followed by l"). These win over the rules above and the hint.
const EXPLAIN = {
  hl: 'sounds like "voiceless l": an l with an h breath, like breathing out "h"',
  hm: 'sounds like "voiceless m": an m with an h breath, like breathing out "h"',
  hn: 'sounds like "voiceless n": an n with an h breath, like breathing out "h"',
  ml: 'an m, kind of nasalized, running into the l',
  pl: 'a p followed by l',
  // Second batch, same day (author: "ny - nasalized n … ts - sounds like 'ch' in english
  // but with a noticeable t precursor … tx … t coming before it … xy … with a x coming before").
  // EMPHASISED, same day (author: "for double consonants part 4, need to emphasis each
  // letter; a nasalized 'n' coming before the 'y', noticeable 't' etc"). **…** = bold
  // (renderBold in PracticeSteps.jsx renders it on the intro card and the say-it card).
  // Was: ny 'a nasalized n' · ts '… with a noticeable t before it' · tx '… with the t
  // coming first' · xy '… with the x coming first'
  ny: 'a nasalized **"n"** coming before the **"y"**',
  ts: 'sounds like "ch" in English, with a noticeable **"t"** before it',
  tx: 'sounds like "ts" in English, with a noticeable **"t"** coming first',
  xy: 'sounds like "sh-y", with the **"x"** coming first',
}

// ── The SHORT form, for the Reference tab's ~100px letter tiles — 2026-11-22 (author: "for
// the reference, include the descriptions I explained and place them into the reference
// for each word if it can fit"). The full sentences above don't fit a tile, so the tile
// gets the same idea condensed. The rule-based ones are built by the same rules, so a
// change to the rules reaches both. Exported as consonantNote(); LetterGrid shows it.
const EXPLAIN_SHORT = {
  hl: 'l with an h breath',
  hm: 'm with an h breath',
  hn: 'n with an h breath',
  ml: 'nasal m into l',
  pl: 'p, then l',
  ny: 'nasal "n" before "y"',
  ts: '"ch" with a "t" first',
  tx: '"ts" with a "t" first',
  xy: '"sh-y" with an "x" first',
}
function builtShort(letter) {
  if (letter.length > 1 && letter.startsWith('n') && !NOT_N_PLUS.includes(letter) && isKnown(letter.slice(1))) {
    const rest = letter.slice(1)
    const b = breathBase(rest)
    return b ? `nasal "n" + ${b} + breath` : `nasal "n" + ${rest}`
  }
  const b = breathBase(letter)
  return b ? `${b} + breath` : ''
}
/** The tile-sized description of a consonant for the Reference tab, or '' if it has none. */
export function consonantNote(letter) {
  return EXPLAIN_SHORT[letter] || builtShort(letter)
}

/** What the learner reads beside a letter: the author's explanation, else how it's built, else the hint. */
function hintFor(c) {
  return EXPLAIN[c.letter] || builtFrom(c.letter) || soundHint(c)
}

/** A fixed shuffle (same order every launch), so a lesson doesn't reshuffle between visits. */
// `export` added 2026-11-22: seededShuffle and distractors are reused by the vowel and tone
// lessons (src/data/vowelTonePractice.js). Same behaviour.
export function seededShuffle(list, seedText) {
  let seed = [...seedText].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7)
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/** How alike two letters look: shared characters, minus the length difference. */
function likeness(a, b) {
  const pool = [...b]
  let shared = 0
  for (const ch of a) {
    const k = pool.indexOf(ch)
    if (k !== -1) { shared++; pool.splice(k, 1) }
  }
  const contains = a.includes(b) || b.includes(a) ? 1 : 0
  return shared * 2 + contains - Math.abs(a.length - b.length)
}

/**
 * The 3 most look-alike letters from `known` (never the answer itself).
 * Ties (single letters share nothing, so ALL of them tie) go to letters from the
 * same part first, then a fixed per-letter shuffle, so every question doesn't end
 * up offering the same c, d, f.
 */
export function distractors(letter, known, sameParts = []) {
  const order = seededShuffle(known, `d-${letter}`)
  return known
    .filter((l) => l !== letter)
    .map((l) => ({ l, score: likeness(letter, l), same: sameParts.includes(l) ? 1 : 0, r: order.indexOf(l) }))
    .sort((x, y) => y.score - x.score || y.same - x.same || x.r - y.r)
    .slice(0, 3)
    .map((x) => x.l)
}

const speakStep = (c) => ({
  id: `say-${c.letter}`,
  type: 'speak',
  item: `cons-${c.letter}`,
  hmong: c.letter,
  english: hintFor(c) || 'Listen, then copy it.',
  audio: consAudio(c),
  reps: 1,
  revealEnglish: 'always',
})

const hearStep = (c, known, idPrefix = 'hear', sameParts = []) => ({
  id: `${idPrefix}-${c.letter}`,
  type: 'pick',
  item: `cons-${c.letter}`,
  promptLang: 'audio',
  heading: 'Which letter do you hear?',
  prompt: '',
  audio: consAudio(c),
  options: [c.letter, ...distractors(c.letter, known, sameParts)],
  answer: c.letter,
})

// ── The consonants introduction — 2026-11-22, PLACEHOLDER (author: "need an introduction …
// every word in Hmong is broken into three parts, consonant + vowel + tone … there are
// (total) altogether … explain why they're important … then vowels and tones but not so
// much, we will get to it later … use some material from the actual lessons, more
// condensed … use sentence examples, space everything out … Kuv => K u v … write it
// placeholder for now … then: we will introduce the first few singular consonants").
//
// Four short cards at the START of Single consonants Part 1, before that part's own card.
// Condensed from src/data/lessons/hmong-word-structure.js (the three slots, nplooj / ntxhais,
// "the last letter is the tone, not a sound") and lessons/singular-consonants.js
// (consonants only start a word). Every Hmong word here is already in the app; the only
// sentence is the author's Kuv nyob zoo. The counts come from reference.js, so they stay
// right if a letter is added.
const count = (id) => groupInfo[id]?.items.length || 0
const KUV_AUDIO = '/assets/audio/grammar/pronouns/hmong-pronouns-kuv.mp3'
const KUV_NYOB_ZOO_AUDIO = '/assets/audio/grammar/conversations/greetings-and-farewells/hmonggreetingsandfarewells-kuv-nyob-zoo.mp3'

const CONSONANTS_INTRO = [
  {
    id: 'intro-three-parts',
    type: 'concept',
    title: 'Consonants',
    body: [
      'Every word in Hmong is built from **three parts**:',
      { text: '**Consonant**  +  **Vowel**  +  **Tone**', list: true },
      'Take **Kuv** (I / me):',
      { text: '**K**  =  a single consonant', list: true },
      { text: '**u**  =  a vowel', list: true },
      { text: '**v**  =  the tone', list: true },
      'You say the three together to make one word. Each part is **equally important**: change any one of them and you get a different word.',
      // + 2026-11-22, the "explain everything" pass (PLACEHOLDER). From lessons/singular-consonants.js
      // and lessons/hmong-word-structure.js, condensed.
      'Hmong is written with the **Romanized Popular Alphabet (RPA)**: every sound is spelled with ordinary Roman letters, and the spelling is very regular.',
      'That\'s good news: once you know what each piece stands for, you can look at a new word and **work out how to say it**.',
    ],
    examples: [{ hmong: 'Kuv', english: 'K + u + v', audio: KUV_AUDIO }],
  },
  {
    id: 'intro-in-a-sentence',
    type: 'concept',
    title: 'In a sentence',
    body: [
      'Every word in a sentence breaks down the same way. **Kuv nyob zoo** (I am well):',
      { text: '**Kuv**  =  K + u + v', list: true },
      { text: '**nyob**  =  ny + o + b', list: true },
      { text: '**zoo**  =  z + oo + (no tone letter: the mid tone)', list: true },
      'Some consonants and vowels are written with **more than one letter**, but they still make **one sound**. Don\'t count letters; find the three parts:',
      { text: '**nplooj** (leaf)  =  npl + oo + j', list: true },
      { text: '**ntxhais** (girl)  =  ntxh + ai + s', list: true },
      // 2026-11-22 (author: "make sure in the very beginning introductions that we iterate that
      // some words may not even use consonants, and just use vowels + tones").
      '**Not every word has a consonant.** Some are just a **vowel + tone**:',
      { text: '**wb** (we two)  =  w + b', list: true },
      { text: '**ob** (two)  =  o + b', list: true },
      'And not every word has a tone letter. With none, it takes the **mid tone**, like **zoo** above.',
    ],
    examples: [{ hmong: 'Kuv nyob zoo', english: 'I am well', audio: KUV_NYOB_ZOO_AUDIO }],
  },
  {
    id: 'intro-the-consonants',
    type: 'concept',
    title: 'The consonants',
    body: [
      `There are **${consonants.length} consonants** altogether:`,
      { text: `**${count('single')}** single  (one letter: k, n, z)`, list: true },
      { text: `**${count('double')}** double  (two letters: ny, ts, ph)`, list: true },
      { text: `**${count('triple')}** triple  (three letters: ntx, nph)`, list: true },
      { text: `**${count('quadruple')}** quadruple  (four letters: ntxh, nplh)`, list: true },
      '**Why they matter:** a consonant starts almost every word, so nearly every word you say begins with one. Hmong has many consonant sounds English doesn\'t, and mixing two of them up turns one word into another.',
      'Get the consonants right and every sentence gets easier to hear and to say.',
      'Consonants only ever **start** a word. A letter at the end, like the **b** in **pob**, is the tone, not a sound.',
    ],
  },
  {
    id: 'intro-vowels-tones',
    type: 'concept',
    title: 'Vowels and tones',
    body: [
      '**Vowels** are the middle part: the sound the word is said on. The **u** in Kuv, the **oo** in zoo.',
      '**Tones** are the last letter. It is never said out loud; it tells you the **pitch**. In **pob** (ball) you don\'t say the "b".',
      'No tone letter at the end means the **mid tone**, like **zoo**.',
      'We\'ll learn vowels and tones properly **later**, after the consonants.',
    ],
  },
  // + 2026-11-22, the "explain everything" pass (PLACEHOLDER): what the consonant lessons
  // will actually ask, so nothing on the next screens is a surprise.
  {
    id: 'intro-how-it-works',
    type: 'concept',
    title: 'How these lessons work',
    body: [
      'The consonants come in **levels**: single, double, triple, quadruple. Each level is split into short **parts** of a few letters.',
      'Letters that **sound alike** are put in the same part on purpose, so you learn to tell them apart side by side.',
      '**Every part has three steps:**',
      { text: '**Meet** them: each letter with a play button and a short explanation.', list: true },
      { text: '**Say** them: hear the letter, record yourself, play it back. Any recording counts.', list: true },
      { text: '**Pick** them: hear a letter and choose it. The wrong answers are look-alikes you\'ve already met.', list: true },
      'Each level ends with a **★ build review**: hear a consonant, then build it from its letters.',
      'Get one wrong and it **comes back** later in the lesson, until you get it right. Replay any sound as often as you like.',
    ],
  },
]

// ── Build every part ────────────────────────────────────────────────────────
// `known` grows as the parts go by: a part's picks can use letters from this part
// and every earlier one, so the wrong options are always letters already taught.
const known = []
const lessonsByGroup = {}

for (const group of GROUP_ORDER) {
  const parts = PARTS[group]
  lessonsByGroup[group] = parts.map((part, pi) => {
    const items = part.letters.map((l) => byLetter[l]).filter(Boolean)
    known.push(...items.map((c) => c.letter))
    const info = groupInfo[group]
    const name = NAMES[group]
    const many = parts.length > 1
    const id = many ? `vp-cons-${group}-${pi + 1}` : `vp-cons-${group}`

    const first = group === 'single' && pi === 0 // the very first consonant lesson carries the intro
    const body = []
    if (pi === 0 && info) body.push(`**${info.title}**. ${info.blurb}`)
    if (pi === 0 && GROUP_INTRO[group]) body.push(...GROUP_INTRO[group]) // 2026-11-22
    if (first) {
      // 2026-11-22: after the intro, "we will introduce the first few singular consonants".
      body.push('Let\'s start with the **first few single consonants**.')
      // 2026-11-22 (author: "instead of this, we can warn and say …"). Was, from
      // lessons/singular-consonants.js ("Two surprises for English speakers"):
      // body.push('Watch out: **c** doesn\'t sound like the English c. It\'s closer to a "j".')
      body.push('**Watch out:** a lot of Hmong RPA spellings borrow English letters, but they can still be confusing.')
      body.push('Some, like **c**, don\'t sound the way "c" is pronounced in English.')
      body.push('Others, like **k**, are more obvious and sound like their English counterpart.')
    }
    if (part.note) body.push(part.note)
    // "In this part" — 2026-11-22, the "explain everything" pass (PLACEHOLDER). Was one line:
    // body.push('Hear each one and say it back. Then pick the one you hear.')
    body.push(`**In this part:** ${items.map((c) => `**${c.letter}**`).join(', ')}.`)
    body.push({ text: 'Tap each one below to hear it, and read how it\'s made.', list: true })
    body.push({ text: 'Then say each one back. Play your recording and compare it with the original.', list: true })
    body.push({ text: 'Then pick the one you hear. Listen for the small differences.', list: true })

    return {
      id,
      title: many ? `${name} · Part ${pi + 1}` : name,
      badge: many ? String(pi + 1) : 'All',
      blurb: first ? `Introduction, then ${items.map((c) => c.letter).join(', ')}` : items.map((c) => c.letter).join(', '),
      steps: [
        ...(first ? CONSONANTS_INTRO : []),
        {
          id: 'concept',
          type: 'concept',
          title: many ? `${name}, part ${pi + 1}` : name,
          body,
          examples: items.map((c) => ({ hmong: c.letter, english: hintFor(c), audio: consAudio(c) })),
        },
        ...items.map(speakStep),
        ...seededShuffle(items, id).map((c) => hearStep(c, [...known], 'hear', part.letters)),
      ],
    }
  })
}

// ── 8 · The checkpoint: EVERY consonant, in two parts ───────────────────────
// ⚠️ ENLARGED + SPLIT — 2026-11-22 (author: "increase the final consonant review, and split
// it into 2 parts … consonant review would include everything"). All 56 consonants, each
// asked ONCE, in course order, cut in half so each part is 28 questions:
//   Part 1  the 17 singles + the first 11 doubles
//   Part 2  the other 11 doubles + the 14 triples + the 3 quadruples
// Mixed inside each part. Wrong options come from the WHOLE alphabet, so nph is up against
// ph, np and nth. Part 1 keeps the old id ('vp-cons-review') so finished-lesson progress
// stays attached to it.
// Was (one lesson, 19 questions): every 4th single, every 4th double, every 3rd triple and
// all the quadruples:
//   const reviewPicks = GROUP_ORDER.flatMap((group) => {
//     const letters = PARTS[group].flatMap((p) => p.letters)
//     const every = { single: 4, double: 4, triple: 3, quadruple: 1 }[group]
//     return letters.filter((_, i) => i % every === 0)
//   }).map((l) => byLetter[l]).filter(Boolean)
const everyConsonant = GROUP_ORDER.flatMap((g) => PARTS[g].flatMap((p) => p.letters))
  .map((l) => byLetter[l])
  .filter(Boolean)
const half = Math.ceil(everyConsonant.length / 2)

function reviewLesson(id, partNo, items) {
  const groups = [...new Set(items.map((c) => NAMES[GROUP_ORDER[c.letter.length - 1]].split(' ')[0].toLowerCase()))]
  return {
    id,
    title: `Consonant review · Part ${partNo}`,
    badge: String(partNo),
    blurb: `Listening: ${items.length} questions, ${groups.join(', ')}.`,
    steps: [
      {
        id: 'concept',
        type: 'concept',
        title: `Consonant review, part ${partNo}`,
        body: [
          partNo === 1
            ? 'A checkpoint on **every consonant**, in two parts. This part: the singles and the first doubles.'
            : 'Part two: the rest of the doubles, then every triple and quadruple.',
          'Listen and pick the letter you hear. The wrong answers are look-alikes, so listen for the **breath after**, the **quiet h-** and the **nasal n-**.',
          // + 2026-11-22, the "explain everything" pass (PLACEHOLDER).
          `There are **${items.length} questions**, one for each consonant, mixed up. Unlike the parts, the wrong answers can come from **any** level now.`,
          'If two options sound the same to you, replay the sound and listen to the very **start** (is there a hum?) and the very **end** (is there a puff of air?).',
          partNo === 2 ? 'Finish this and you\'ve checked **every consonant in Hmong**.' : 'Part two covers the rest.',
        ],
      },
      ...seededShuffle(items, id).map((c) => hearStep(c, [...known], 'review')),
    ],
  }
}

export const lessonConsonantReview = reviewLesson('vp-cons-review', 1, everyConsonant.slice(0, half))
export const lessonConsonantReview2 = reviewLesson('vp-cons-review-2', 2, everyConsonant.slice(half))

// ── 8b · Final review: BUILD every consonant from scrambled letters ─────────
// 2026-11-22 (author: "add a final consonant review for comprehension which would include
// a scrambled comprehension for every single, double, triple, quad. for once"). Every
// consonant ONCE (56), in course order: hear it, then build it from its own letters,
// scrambled, plus ONE look-alike decoy letter. The decoy is the point: for ph the spare is
// n, so "np" is a wrong build on the table; for nph it's l ("npl"). For a single letter
// the decoy turns a one-chip gimme into "k or h?".
// Uses ComprehensionStep's LETTER MODE (`letters` + `decoys`, heading override). The
// Correct / Not quite sheet shows the consonant as the answer and skips the word list
// (FeedbackSheet: isSentenceStep is false for letter steps).
const DECOY_ORDER = ['n', 'h', 'l', 'y', 's', 'x']
const decoyFor = (letter) => DECOY_ORDER.find((d) => !letter.includes(d))

const buildStep = (c) => ({
  id: `build-${c.letter}`,
  type: 'comprehension',
  item: `cons-${c.letter}`,
  heading: 'Build the consonant from what you hear.',
  hmong: c.letter,
  letters: c.letter,
  decoys: [decoyFor(c.letter)].filter(Boolean),
  english: hintFor(c),
  audio: consAudio(c),
})

// ⚠️ ONE BUILD REVIEW PER LEVEL — 2026-11-22, later (author: "I asked for consonant review
// for each specific level, for example, single get their own consonant review with all
// consonants, etc"). Four lessons, each with EVERY consonant of its level once, in a fixed
// mixed order: Single (17), Double (22), Triple (14), Quadruple (3). They sit in the
// Consonant review section after the two listening parts.
// Was: ONE lesson, id 'vp-cons-build', "Final review · Build them", all 56 in course order:
//   export const lessonConsonantBuild = { id: 'vp-cons-build', title: 'Final review · Build them',
//     badge: '★', blurb: 'Hear each consonant, then build it from scrambled letters. All 56, once each.',
//     steps: [concept 'Build every consonant', ...everyConsonant.map(buildStep)] }
// ★: each one is the LAST lesson in its level's section, after the numbered parts (2026-11-22).
// Was S / D / T / Q, briefly, while all four sat together in Consonant review.
const BUILD_BADGE = { single: '★', double: '★', triple: '★', quadruple: '★' }
export const consonantBuildLessons = GROUP_ORDER.map((group) => {
  const items = PARTS[group].flatMap((p) => p.letters).map((l) => byLetter[l]).filter(Boolean)
  const name = NAMES[group] // "Single consonants"
  const id = `vp-cons-build-${group}`
  return {
    id,
    title: `Build review · ${name}`,
    badge: BUILD_BADGE[group],
    blurb: `Hear each one, then build it from scrambled letters. All ${items.length}, once each.`,
    steps: [
      {
        id: 'concept',
        type: 'concept',
        title: `Build every ${name.split(' ')[0].toLowerCase()} consonant`,
        // EXPANDED 2026-11-22, the "explain everything" pass (PLACEHOLDER). The first three
        // lines are the original; the rest explains how the build works and what to listen for.
        body: [
          `A check on all **${items.length} ${name.toLowerCase()}**, once each.`,
          'Listen, then put the letters in order. There is **one extra letter** that doesn\'t belong. Leave it out.',
          group === 'single'
            ? 'Each one is a single letter, so the question is: which of the two did you hear?'
            : 'Remember the patterns: an **n** in front is the nasal sound, an **h** after is the breath.',
          '**How it works:**',
          { text: 'Press play. Replay it as often as you need.', list: true },
          { text: 'Tap the letters in the order you hear them. Tap a placed letter to send it back.', list: true },
          { text: 'When the right number of letters is placed, press **Check**.', list: true },
          group === 'single'
            ? 'This is a **listening** test more than a spelling test: the extra letter is there so you have to really hear which one it is.'
            : 'The extra letter is a **trap** on purpose. For **ph** it\'s an **n**, so "np" is sitting right there. Listen for the breath after or the hum before.',
          `This review closes the ${name.toLowerCase()}. Anything you miss comes back until you get it.`,
        ],
      },
      ...seededShuffle(items, id).map(buildStep),
    ],
  }
})

// ── ★ FINAL CONSONANT REVIEW: everything — 2026-11-25 (author: "there needs to be a final
// consonants review that contains everything: single, double, triple, quad"). Every one of
// the 56 consonants ONCE, half as builds (from its letters + a look-alike decoy) and half as
// listen-and-pick (look-alikes from the WHOLE alphabet), which half is which mixed across the
// levels. `shuffle: true`: a new random order each visit (PracticeRunner), like the final
// tone check. It goes last in the Consonant review section.
const finalFormatOrder = seededShuffle(everyConsonant.map((c) => c.letter), 'vp-cons-final-format')
const buildHalf = new Set(finalFormatOrder.slice(0, Math.ceil(finalFormatOrder.length / 2)))
export const lessonConsonantFinal = {
  id: 'vp-cons-final',
  title: 'Final consonant review · Everything',
  badge: '★',
  blurb: `All ${everyConsonant.length} consonants, single to quadruple, in a new random order each time.`,
  shuffle: true,
  steps: [
    {
      id: 'concept',
      type: 'concept',
      title: 'Final consonant review',
      body: [
        `Every consonant in Hmong, **all ${everyConsonant.length}**, once each: single, double, triple and quadruple, all mixed together.`,
        'Half of them you\'ll **build** from their letters (one extra letter is a trap). The other half you\'ll **hear and pick** from look-alikes.',
        'The order is **different every time**, so listen to each one fresh:',
        { text: 'a **hum** at the start = an **n** in front', list: true },
        { text: 'a **puff of air** at the end = an **h** after', list: true },
        { text: 'a quiet, breathy start = the **h** in front (hl, hm, hn, hml, hny)', list: true },
        'Anything you miss comes back until you get it.',
      ],
    },
    ...everyConsonant.map((c) => (buildHalf.has(c.letter) ? { ...buildStep(c), id: `final-build-${c.letter}` } : hearStep(c, [...known], 'final'))),
  ],
}

// Each level's build review by group id, so vocabPractice.js can put it LAST in that level's
// own section (2026-11-22, author: "the consonant review for the specific consonant amounts
// will be within each consonant table, double review → in double as the final").
export const consonantBuildFor = Object.fromEntries(GROUP_ORDER.map((g, i) => [g, consonantBuildLessons[i]]))

export const singleConsonantLessons = lessonsByGroup.single
export const doubleConsonantLessons = lessonsByGroup.double
export const tripleConsonantLessons = lessonsByGroup.triple
export const quadConsonantLessons = lessonsByGroup.quadruple

// ── For the PRACTICE POOLS (2026-11-25) ─────────────────────────────────────
// The consonant pool's editor lists every consonant by level, and the pool lesson asks each
// chosen consonant as: say it ONCE, hear-and-pick it (look-alikes from the whole alphabet),
// build it from its letters (+ a look-alike decoy). Author: "add the recording voice too,
// but not so much, only record once for each … focus on the comprehension".
export const CONSONANT_LEVELS = GROUP_ORDER.map((g) => ({ id: g, letters: PARTS[g].flatMap((p) => p.letters) }))
export function consonantDrillSteps(letter) {
  const c = byLetter[letter]
  if (!c) return []
  return [
    speakStep(c),
    hearStep(c, [...known], 'hear'),
    buildStep(c),
  ]
}

// ── Development check: every consonant in reference.js is in exactly one part ──
if (typeof __DEV__ !== 'undefined' && __DEV__) {
  const placed = GROUP_ORDER.flatMap((g) => PARTS[g].flatMap((p) => p.letters))
  const missing = consonants.map((c) => c.letter).filter((l) => !placed.includes(l))
  const unknown = placed.filter((l) => !byLetter[l])
  const twice = placed.filter((l, i) => placed.indexOf(l) !== i)
  if (missing.length || unknown.length || twice.length) {
    console.warn('[consonantPractice] parts out of sync with reference.js', { missing, unknown, twice })
  }
}
