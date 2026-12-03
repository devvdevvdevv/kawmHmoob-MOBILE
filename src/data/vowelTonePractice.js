// VOWEL + TONE LESSONS for Vocab Practice — 2026-11-22. Blocks 9–11 of the author's
// Foundations order (the table is at the top of src/data/consonantPractice.js).
//
// The plan, agreed with the author ("vowels no tones by themselves first to introduce
// them, then the tones … use Emily's recordings"):
//    9  Vowels, no tones     Single vowels (2 parts + ★ build review)
//                            Double vowels (2 parts + ★ build review)
//   10  Tones, on ONE vowel  three groups by how easy they are to tell apart, each quizzed
//                            against every tone learned so far, then ★ all eight scrambled.
//                            The tone SHAPES are the same on every vowel, so they're learned
//                            once, on `a`, instead of 13 × 8 times.
//   11  Tones on every vowel now freely mixed: "which tone?" on the other vowels, and build
//                            the syllable from chips (a + u + b → aub), then ★ a mixed review.
//   (Combined reading with consonants + yog are still to come.)
//
// ⚠️ EMILY'S VOICE THROUGHOUT (author: "use emily's recordings"). VOWEL_TONE_AUDIO_FEMALE
// has all 104 syllables (13 vowels × 8 tones; a bare vowel IS its mid-tone syllable, so
// `a` is her no-tone recording). The male set is the fallback only if a key is ever missing.
// ⚠️ Three MALE clips are flagged in vowelToneAudio.js as maybe the wrong tone (aum, ias,
// um). Emily's versions of those are used here, so the flag doesn't bite, but check hers by
// ear too before release.
//
// ⚠️ NO NEW HMONG. Vowels, their "sounds like" hints, the tone names and example words come
// from src/data/reference.js; the intro wording is condensed from lessons/vowels.js,
// lessons/tones.js and the consonants intro. Every syllable here (ab, aub…) is a vowel +
// tone recording, not a claimed word.

import { vowels, tones, TONE_AUDIO_NOTICE } from './reference.js'
import { VOWEL_TONE_AUDIO, VOWEL_TONE_AUDIO_FEMALE } from './vowelToneAudio.js'
import { seededShuffle, distractors } from './consonantPractice.js'

const vowelByLetter = Object.fromEntries(vowels.map((v) => [v.letter, v]))
const toneByMarker = Object.fromEntries(tones.map((t) => [t.marker, t]))

/** Emily's recording of a vowel + tone ('' = mid, no tone letter), male as a fallback. */
const syllableAudio = (vowel, marker = '') =>
  VOWEL_TONE_AUDIO_FEMALE[vowel + marker] || VOWEL_TONE_AUDIO[vowel + marker] || ''

const soundHint = (v) => (v.sound ? `sounds like "${v.sound}"` : '')

// ═══════════════════════════════════════════════════════════════════════════
// 9 · VOWELS, NO TONES
// ═══════════════════════════════════════════════════════════════════════════
// Grouped so the look-alikes sit together (a / ai / au / aw; o / oo; e / ee).
const VOWEL_PARTS = {
  single: [
    { letters: ['a', 'e', 'i'] },
    { letters: ['o', 'u', 'w'], note: '**w** is a vowel English doesn\'t write with its own letter: close to "uh" (a schwa).' },
  ],
  double: [
    { letters: ['ai', 'au', 'aw'], note: 'All three start from **a** and move: **ai** toward "i", **au** toward "u", **aw** toward "uh".' },
    { letters: ['ee', 'ia', 'oo', 'ua'], note: '**ee** and **oo** end with an "ng" sound. **ia** and **ua** glide from one vowel into "a".' },
  ],
}
const VOWEL_NAMES = { single: 'Single vowels', double: 'Double vowels' }

const VOWELS_INTRO = {
  id: 'intro-vowels',
  type: 'concept',
  title: 'Vowels',
  body: [
    'Vowels are the **middle part** of every word: consonant + **vowel** + tone.',
    { text: '**Kuv**  =  K + **u** + v', list: true },
    { text: '**nplooj**  =  npl + **oo** + j', list: true },
    'Getting them right matters: the vowel is what **carries the tone\'s pitch**, so a vowel said wrong makes the tone hard to hear too.',
    'There are **single vowels** (a, e, i, o, u, w) and **double vowels** (ai, au, aw, ee, ia, oo, ua). Two letters, but still **one sound**.',
    'In these lessons every vowel is said **with no tone letter**, which is the mid tone. The tones come next.',
    // + 2026-11-22, the "explain everything" pass (PLACEHOLDER). Rewrite freely.
    '**What to listen for:** some Hmong vowels sound close to English ones (**i** is like "ee", **u** like "oo"). Others have no English letter of their own, like **w**, so take those slowly.',
    'Vowels that sound alike are **grouped together**, so you hear the difference side by side: **a** next to **ai**, **au**, **aw**; **o** next to **oo**.',
    '**Every part has three steps:**',
    { text: '**Meet** them: each vowel with a play button and a "sounds like" hint.', list: true },
    { text: '**Say** them: record yourself and play it back. Any recording counts.', list: true },
    { text: '**Pick** them: hear a vowel and choose it from look-alikes.', list: true },
    'Each group ends with a **★ build review**. Anything you miss comes back until you get it right.',
  ],
}

const vowelSpeak = (v) => ({
  id: `say-${v.letter}`,
  type: 'speak',
  item: `vowel-${v.letter}`,
  hmong: v.letter,
  english: soundHint(v) || 'Listen, then copy it.',
  audio: syllableAudio(v.letter),
  reps: 1,
  revealEnglish: 'always',
})

const vowelHear = (v, known, idPrefix = 'hear', sameParts = []) => ({
  id: `${idPrefix}-${v.letter}`,
  type: 'pick',
  item: `vowel-${v.letter}`,
  promptLang: 'audio',
  heading: 'Which vowel do you hear?',
  prompt: '',
  audio: syllableAudio(v.letter),
  options: [v.letter, ...distractors(v.letter, known, sameParts)],
  answer: v.letter,
})

// Build-review decoy for a vowel: the first vowel letter it doesn't contain, so "a" gets an
// "i" (ai is a trap) and "ai" gets a "u" (au is a trap).
const VOWEL_DECOYS = ['i', 'u', 'a', 'o', 'e', 'w']
const vowelDecoy = (letter) => VOWEL_DECOYS.find((d) => !letter.includes(d))

const knownVowels = []
const vowelLessons = {}
for (const group of ['single', 'double']) {
  const parts = VOWEL_PARTS[group]
  const name = VOWEL_NAMES[group]
  const lessons = parts.map((part, pi) => {
    const items = part.letters.map((l) => vowelByLetter[l]).filter(Boolean)
    knownVowels.push(...items.map((v) => v.letter))
    const id = `vp-vowel-${group}-${pi + 1}`
    const first = group === 'single' && pi === 0
    const body = []
    if (pi === 0) body.push(group === 'single' ? '**Single vowels | Cov Tab.** One letter, one sound.' : '**Double vowels | Cov Txooj.** Two letters, one sound.')
    // + 2026-11-22, the "explain everything" pass (PLACEHOLDER): the double-vowel opener.
    if (pi === 0 && group === 'double') {
      body.push('A double vowel is written with two letters but said as **one smooth sound**. Don\'t say the two letters separately: **ai** is one sound, not "a" then "i".')
      body.push('Many of them **move**: the sound starts in one place and slides to another. Listen for where it starts and where it ends.')
    }
    if (part.note) body.push(part.note)
    // "In this part" (2026-11-22). Was: body.push('Hear each one and say it back. Then pick the one you hear.')
    body.push(`**In this part:** ${items.map((v) => `**${v.letter}**`).join(', ')}.`)
    body.push({ text: 'Tap each one below to hear it.', list: true })
    body.push({ text: 'Then say each one back, and play your recording to compare.', list: true })
    body.push({ text: 'Then pick the one you hear.', list: true })
    return {
      id,
      title: `${name} · Part ${pi + 1}`,
      badge: String(pi + 1),
      blurb: first ? `Introduction, then ${part.letters.join(', ')}` : part.letters.join(', '),
      steps: [
        ...(first ? [VOWELS_INTRO] : []),
        {
          id: 'concept',
          type: 'concept',
          title: `${name}, part ${pi + 1}`,
          body,
          examples: items.map((v) => ({ hmong: v.letter, english: soundHint(v), audio: syllableAudio(v.letter) })),
        },
        ...items.map(vowelSpeak),
        ...seededShuffle(items, id).map((v) => vowelHear(v, [...knownVowels], 'hear', part.letters)),
      ],
    }
  })

  // ★ build review: every vowel of this group once, from its scrambled letters + a decoy.
  const all = parts.flatMap((p) => p.letters).map((l) => vowelByLetter[l]).filter(Boolean)
  const buildId = `vp-vowel-build-${group}`
  lessons.push({
    id: buildId,
    title: `Build review · ${name}`,
    badge: '★',
    blurb: `Hear each one, then build it. All ${all.length}, once each.`,
    steps: [
      {
        id: 'concept',
        type: 'concept',
        title: `Build every ${group} vowel`,
        // EXPANDED 2026-11-22, the "explain everything" pass (PLACEHOLDER).
        body: [
          `A check on all **${all.length} ${name.toLowerCase()}**, once each.`,
          group === 'single'
            ? 'Each is one letter, so the question is: which of the two did you hear?'
            : 'Listen, then put the letters in order. There is **one extra letter** that doesn\'t belong. Leave it out.',
          '**How it works:** press play (replay as often as you like), tap the letters in the order you hear them, then press **Check**. Tap a placed letter to send it back.',
          group === 'single'
            ? 'The extra letter is a look-alike vowel, so listen to the whole sound before you tap.'
            : 'The extra letter is a trap on purpose: for **ai** it\'s a **u**, so "au" is right there. Listen to where the sound **ends**.',
          'Anything you miss comes back until you get it.',
        ],
      },
      ...seededShuffle(all, buildId).map((v) => ({
        id: `build-${v.letter}`,
        type: 'comprehension',
        item: `vowel-${v.letter}`,
        heading: 'Build the vowel from what you hear.',
        hmong: v.letter,
        letters: v.letter,
        decoys: [vowelDecoy(v.letter)].filter(Boolean),
        english: soundHint(v),
        audio: syllableAudio(v.letter),
      })),
    ],
  })
  vowelLessons[group] = lessons
}

export const singleVowelLessons = vowelLessons.single
export const doubleVowelLessons = vowelLessons.double

// ═══════════════════════════════════════════════════════════════════════════
// 10 · TONES, ON ONE VOWEL
// ═══════════════════════════════════════════════════════════════════════════
// Every tone is heard on `a`. A tone only sounds like anything NEXT TO another tone, so each
// group has 2–3, and each group's picks include every tone learned so far.
const ANCHOR = 'a'
// ⚠️ REGROUPED — 2026-11-23 (author: "for the tones it should be a, ab, aj, ag — gonna add
// a to this because ag is mid-tone based — then a, am, as, ad", then for the missing v:
// "remove no tone, and replace it with av"). Two parts of four:
//   Part 1  a, ab, aj, ag   the mid tone (no letter) as the reference, the two HIGH tones,
//                           and g, which falls from the middle (so it's heard next to a)
//   Part 2  av, am, as, ad  the rising and the low tones
// Was three parts: ['', 'b', 's'] level · ['v', 'j'] moving · ['m', 'g', 'd'] tricky.
const TONE_PARTS = [
  { markers: ['', 'b', 'j', 'g'], title: 'Mid, high and g', note: '**a** has no tone letter: that\'s the **mid** tone, your reference point. **b** sits high and stays flat. **j** starts high and falls. **g** starts from the middle like **a**, then falls with a **breathy** voice.' },
  { markers: ['v', 'm', 's', 'd'], title: 'Rising and low', note: '**v** rises. **d** starts low, then rises. **s** sits low and stays flat. **m** starts low and falls.' },
]

/** How a tone is shown on an option: the syllable and the tone's name. */
// ── The Hmong name goes with every tone — 2026-11-22 (author: "for every tone, still refer
// to them by their Hmong name too, for example, b high tone is still Cim Siab"). The Cim
// name is reference.js `example2` (Cim Siab, Cim Ntuj, Cim Kuv, Cim Ua, Cim Mus, Cim Neeg,
// Cim Niam, Cim Tod). `toneName(m)` = "High · Cim Siab", used everywhere a tone is named.
const cimOf = (marker) => toneByMarker[marker]?.example2 || ''
const toneName = (marker) => {
  const t = toneByMarker[marker]
  if (!t) return ''
  return cimOf(marker) ? `${t.name} · ${cimOf(marker)}` : t.name
}

// Was: `${vowel + marker}  (high)`; now `ab  (high, Cim Siab)`.
const toneLabel = (vowel, marker) => {
  const t = toneByMarker[marker]
  const cim = cimOf(marker)
  return `${vowel + marker}  (${(t?.name || '').toLowerCase()}${marker ? '' : ', no letter'}${cim ? `, ${cim}` : ''})`
}
const toneLine = (marker) => {
  const t = toneByMarker[marker]
  if (!t) return ''
  // reference.js marks an unconfirmed example with "?" (d: 'pod (?)'), so those are left out.
  const example = t.example && !t.example.includes('?') ? `. Example: ${t.example}` : ''
  // + **Cim …** (2026-11-22). Was: `${t.name} (**b**). Example: …`
  const cim = cimOf(marker) ? `, **${cimOf(marker)}**` : ''
  return `${t.name}${marker ? ` (**${marker}**)` : ' (no letter)'}${cim}${example}`
}

const TONES_INTRO = {
  id: 'intro-tones',
  type: 'concept',
  title: 'Tones | Cov Cim',
  body: [
    'Hmong is a **tonal language**. The same consonant and vowel said at a different pitch is a **completely different word**:',
    { text: '**pob** (ball)  ·  **poj** (female)  ·  **pom** (see)', list: true },
    'The tone is the **last letter**, and it is **never said out loud**. In **pob** you don\'t say a "b"; the "b" tells you the pitch is high.',
    'There are **eight tones**. Seven are written with a final letter (b, j, v, s, g, m, d) and one, the **mid tone**, has no letter at all.',
    // 2026-11-22 (author: "still refer to them by their Hmong name too … b high tone is still Cim Siab").
    `Each tone also has a **Hmong name**, its **Cim**: **b** (high) is **${cimOf('b')}**, **j** (high-falling) is **${cimOf('j')}**. You'll see both names together.`,
    'The tone shapes are the same on every vowel, so you\'ll learn them all on one vowel first: **a**.',
    // + 2026-11-22, the "explain everything" pass (PLACEHOLDER). Rewrite freely.
    '**Why it\'s hard:** English uses pitch for feeling (a question goes up at the end). Hmong uses pitch for **meaning**, so the same "up" can turn one word into another.',
    '**How to listen:** for each tone, ask three things:',
    { text: 'Is it **high**, **middle** or **low**?', list: true },
    { text: 'Does it stay **flat**, go **up**, or go **down**?', list: true },
    { text: 'Is the voice **breathy**?', list: true },
    'Humming along helps: you feel the pitch move even when you can\'t name it yet.',
    // Updated for the two-part regroup (2026-11-23). Was: '**The plan:** three short parts, easiest
    // first (flat tones, then moving tones, then the tricky ones). …'
    '**The plan:** two parts of four tones. Part 1: the mid tone, the two high tones and **g**. Part 2: the rising and the low tones. After each part, a lesson on the pairs that sound most alike, then a **★ review** puts all eight together.',
    `⚠️ ${TONE_AUDIO_NOTICE}`,
  ],
}

const knownTones = []
export const toneLessons = TONE_PARTS.map((part, pi) => {
  knownTones.push(...part.markers)
  const id = `vp-tone-${pi + 1}`
  const options = (marker) => {
    // The answer + up to 3 other tones already learned, in a fixed per-question order.
    const others = seededShuffle(knownTones.filter((m) => m !== marker), `${id}-${marker}`).slice(0, 3)
    return [marker, ...others].map((m) => toneLabel(ANCHOR, m))
  }
  return {
    id,
    title: `Tones · Part ${pi + 1}: ${part.title}`,
    badge: String(pi + 1),
    blurb: part.markers.map((m) => ANCHOR + m).join(', '),
    steps: [
      ...(pi === 0 ? [TONES_INTRO] : []),
      {
        id: 'concept',
        type: 'concept',
        title: part.title,
        // EXPANDED 2026-11-22, the "explain everything" pass (PLACEHOLDER). Was:
        // [part.note, ...tone lines, 'Hear each one, say it, then pick the tone you hear.']
        body: [
          part.note,
          ...part.markers.map((m) => ({ text: toneLine(m), list: true })),
          'Play them below **one after another**. Hearing them side by side is how the difference becomes clear.',
          // Updated for the regroup (2026-11-23). Was (pi 0): 'Start here because flat tones
          // are the easiest to tell apart: only the **height** changes.'
          pi === 0
            ? 'Use plain **a** as your reference: every other tone is higher, lower, rising or falling compared to it.'
            : `The questions also mix in the ${knownTones.length - part.markers.length} tones you already know, so you keep telling them all apart.`,
          '**In this part:** hear each tone, say it and play yourself back, then pick the tone you hear. Each new tone comes up **twice**.',
        ],
        examples: part.markers.map((m) => ({ hmong: ANCHOR + m, english: toneName(m), audio: syllableAudio(ANCHOR, m) })),
      },
      ...part.markers.map((m) => ({
        id: `say-${ANCHOR}${m}`,
        type: 'speak',
        item: `tone-${m || 'mid'}`,
        hmong: ANCHOR + m,
        english: `${toneName(m)}`, // + Cim name (2026-11-22). Was: '<name> tone'
        audio: syllableAudio(ANCHOR, m),
        reps: 1,
        revealEnglish: 'always',
      })),
      // Each tone of this part asked TWICE (once early, once late), so a new contrast gets
      // practice, plus the earlier tones once each from Part 2 on.
      ...seededShuffle([...part.markers, ...part.markers, ...knownTones.filter((m) => !part.markers.includes(m))], id)
        .map((m, i) => ({
          id: `hear-${ANCHOR}${m}-${i}`,
          type: 'pick',
          item: `tone-${m || 'mid'}`,
          promptLang: 'audio',
          heading: 'Which tone do you hear?',
          prompt: '',
          audio: syllableAudio(ANCHOR, m),
          options: options(m),
          answer: toneLabel(ANCHOR, m),
        })),
    ],
  }
})

// ★ All eight, scrambled, on `a` (each twice).
const ALL_MARKERS = TONE_PARTS.flatMap((p) => p.markers)
toneLessons.push({
  id: 'vp-tone-review',
  title: 'Tone review · All eight',
  badge: '★',
  blurb: 'Every tone, mixed. Each one twice.',
  steps: [
    {
      id: 'concept',
      type: 'concept',
      title: 'All eight tones',
      // EXPANDED 2026-11-22, the "explain everything" pass (PLACEHOLDER). The first two lines are the original.
      body: [
        'Every tone you\'ve learned, **mixed together**, each one twice.',
        'Listen for the shape: **flat**, **rising**, **falling**, or **breathy**.',
        'Before you start, play all eight below **in order**, top to bottom. It\'s the best warm-up there is.',
        '**Easy to mix up:** **j** and **m** both fall (j starts high, m stays low). **v** and **d** both rise (d dips first). **g** falls too, with a breathy voice.',
        'Finish this and you know every tone in Hmong. Next, the same tones on every other vowel.',
      ],
      examples: ALL_MARKERS.map((m) => ({ hmong: ANCHOR + m, english: toneName(m), audio: syllableAudio(ANCHOR, m) })),
    },
    ...seededShuffle([...ALL_MARKERS, ...ALL_MARKERS], 'vp-tone-review').map((m, i) => ({
      id: `review-${ANCHOR}${m}-${i}`,
      type: 'pick',
      item: `tone-${m || 'mid'}`,
      promptLang: 'audio',
      heading: 'Which tone do you hear?',
      prompt: '',
      audio: syllableAudio(ANCHOR, m),
      options: [m, ...seededShuffle(ALL_MARKERS.filter((x) => x !== m), `rv-${m}-${i}`).slice(0, 3)].map((x) => toneLabel(ANCHOR, x)),
      answer: toneLabel(ANCHOR, m),
    })),
  ],
})

// ═══════════════════════════════════════════════════════════════════════════
// 10b · THE TRICKY PAIRS: Parts 1.5, 2.5, 3.5 + All eight, part 2
// ═══════════════════════════════════════════════════════════════════════════
// 2026-11-23 (author: "for tones we need tones 1.5, 2.5, 3.5, all eight pt 2. We need an
// emphasis on helping users with the differentiation between common tones which may trick
// users. These tones sound super similar: b and j, mid and low, v and d. We can add g, but
// the main emphasis will help with iterating that the user can identify the differences
// between those; try to make the lessons long.")
//
// Each pair lesson sits right after the part where its SECOND tone is learned:
//   1.5  mid vs s (low)          both learned in Part 1
//   2.5  b vs j                  b from Part 1, j from Part 2
//   3.5  v vs d  (+ g vs m)      v from Part 2, d / g / m from Part 3
//   ★2   all eight, part 2       after the review; the confusable PARTNER is always an option
//
// A pair lesson, ~35–45 steps (long, as asked):
//   1. the difference, in words, with ONE thing to listen for
//   2. the pair side by side on four vowels (8 playable rows)
//   3. say both
//   4. "this one or that one?" — TWO options only, the pair, on all 13 vowels, both tones
//      (26 questions); the core of the lesson
//   5. syllable builds every few questions, where the decoy is the PARTNER tone, so the
//      side-by-side compare in the sheet plays exactly the confusing pair
//   6. a halfway reminder card
// English only; the tone names, Cim names and recordings come from reference.js and Emily's
// vowel + tone set. PLACEHOLDER wording for the author.

const PARTNER = { b: 'j', j: 'b', '': 's', s: '', v: 'd', d: 'v', g: 'm', m: 'g' }
const ALL_VOWEL_LETTERS = vowels.map((v) => v.letter)

/** "this one or that one?" — two options, the pair. */
function pairPick(v, m, id) {
  const options = seededShuffle([m, PARTNER[m]], `${id}-opts`).map((x) => toneLabel(v, x))
  return {
    id,
    type: 'pick',
    item: `tone-${m || 'mid'}`,
    promptLang: 'audio',
    heading: 'Which tone do you hear?',
    prompt: '',
    audio: syllableAudio(v, m),
    options,
    answer: toneLabel(v, m),
  }
}

/** Build the syllable; the decoy letter is the PARTNER tone, so the compare plays the pair. */
function pairBuild(v, m, id) {
  const partner = PARTNER[m]
  // A mid-tone partner has no letter to offer as a decoy, so a second near tone stands in
  // (b for low, being the other flat tone); the compare still plays the real partner.
  const decoy = partner || (m === 's' ? 'b' : 'j')
  const side = (x) => ({ text: v + x, tone: toneName(x), audio: syllableAudio(v, x) })
  return {
    compare: { answer: side(m), trap: side(partner) },
    id,
    type: 'comprehension',
    item: `syl-${v}${m}`,
    heading: 'Build the syllable from what you hear.',
    hmong: v + m,
    letters: v + m,
    decoys: [decoy],
    english: `${v} + ${toneName(m)}`,
    audio: syllableAudio(v, m),
  }
}

/** Say one syllable (a speak step), for the vowel blocks in the .5 lessons. */
function speakSyl(v, m, id) {
  return { id, type: 'speak', item: `syl-${v}${m}`, hmong: v + m, english: toneName(m), audio: syllableAudio(v, m), reps: 1, revealEnglish: 'always' }
}

/**
 * One VOWEL BLOCK of a pair lesson — 2026-11-23 (author: "for the .5 tones, have the speak
 * step too at the beginning and at the end of a letter, so start a with speak, end a with
 * speak, but put the speaks in between at the relevant areas"):
 *   say v + (one tone) → the questions on v → say v + (the other tone)
 * Which tone opens alternates block to block, so it's never always the same one first.
 */
function vowelBlock2(v, [x, y], blockIndex, prefix, rounds = 1) {
  const [first, second] = blockIndex % 2 === 0 ? [x, y] : [y, x]
  const questions = Array.from({ length: rounds }, (_, r) => seededShuffle([x, y], `${prefix}-${v}-${r}`))
    .flat()
    .map((m, k) => pairPick(v, m, `${prefix}-${v}${m}-${k}`))
  return [
    speakSyl(v, first, `${prefix}-say-${v}${first}-start`),
    ...questions,
    speakSyl(v, second, `${prefix}-say-${v}${second}-end`),
  ]
}

function pairLesson({ id, badge, title, pair, explain, halfway, extra }) {
  const [x, y] = pair
  // ⚠️ REGROUPED BY VOWEL — 2026-11-23 (see vowelBlock2). Each of the 13 vowels gets a block:
  // say it in one tone, the two questions on it (both tones), say it in the other tone.
  // Builds go in after every second block; the halfway card after the 6th.
  // Was: the 26 questions shuffled across all vowels, with ONE pair of speak steps (ax, ay)
  // at the very start of the lesson:
  //   const picks = seededShuffle(ALL_VOWEL_LETTERS.flatMap((v) => [[v, x], [v, y]]), id).map(…pairPick…)
  //   … pick ×4, build, pick ×4, build …
  const builds = ['o', 'ee', 'u', 'ai', 'i', 'ua'].map((v, i) => {
    const m = i % 2 === 0 ? x : y
    return pairBuild(v, m, `build-${v}${m}`)
  })
  const body = []
  let b = 0
  ALL_VOWEL_LETTERS.forEach((v, vi) => {
    body.push(...vowelBlock2(v, pair, vi, 'pair'))
    if (vi % 2 === 1 && b < builds.length) body.push(builds[b++])
    if (vi === 5) {
      body.push({ id: 'halfway', type: 'concept', title: 'Halfway: a reminder', body: halfway, examples: ['a', 'o'].flatMap((w) => [x, y].map((m) => ({ hmong: w + m, english: toneName(m), audio: syllableAudio(w, m) }))) })
    }
  })
  while (b < builds.length) body.push(builds[b++])

  // The optional second pair (g vs m in 3.5): a short block at the end, also by vowel
  // (say → two rounds of questions → say), 2026-11-23.
  // Was: 12 shuffled questions on a, e, o, u, au, ia, then two builds.
  const extraSteps = extra
    ? [
        { id: 'concept-extra', type: 'concept', title: extra.title, body: extra.explain, examples: ['a', 'o', 'u'].flatMap((v) => extra.pair.map((m) => ({ hmong: v + m, english: toneName(m), audio: syllableAudio(v, m) }))) },
        ...['a', 'o', 'u'].flatMap((v, vi) => vowelBlock2(v, extra.pair, vi, 'extra', 2)),
        pairBuild('w', extra.pair[0], `build-w${extra.pair[0]}`),
        pairBuild('aw', extra.pair[1], `build-aw${extra.pair[1]}`),
      ]
    : []

  return {
    id,
    title,
    badge,
    blurb: `${toneName(x) || x} vs ${toneName(y) || y}: telling them apart`,
    steps: [
      {
        id: 'concept',
        type: 'concept',
        title: `${toneName(x)}  vs  ${toneName(y)}`,
        body: [
          ...explain,
          '**This whole lesson is about one difference.** Most questions give you just these two, so every answer is a real choice.',
          'Play the pairs below **one after the other**, top to bottom, before you start.',
        ],
        examples: ['a', 'e', 'o', 'ua'].flatMap((v) => [x, y].map((m) => ({ hmong: v + m, english: toneName(m), audio: syllableAudio(v, m) }))),
      },
      // The two opening speak steps moved INTO the vowel blocks (2026-11-23). Was:
      // { id: `say-a${x}`, type: 'speak', … hmong: 'a' + x … },
      // { id: `say-a${y}`, type: 'speak', … hmong: 'a' + y … },
      ...body,
      ...extraSteps,
    ],
  }
}

// ⚠️ 1.5 AND 2.5 SWAPPED — 2026-11-23, with the two-part regroup: b and j are both in Part 1
// now, so b vs j is 1.5; s arrives in Part 2, so mid vs s is 2.5. Ids follow the POSITION
// (vp-tone-1-5 = after Part 1). Was: 1.5 = mid vs s, 2.5 = b vs j.
const lessonTone25 = pairLesson({
  id: 'vp-tone-2-5',
  badge: '2.5',
  title: 'Tones · Part 2.5: Mid vs Low',
  pair: ['', 's'],
  explain: [
    `**Mid** (no letter, **${cimOf('')}**) and **low** (**s**, **${cimOf('s')}**) are easy to mix up because **both stay flat**. Neither goes up or down.`,
    '**The one difference is height.** Mid sits in the **middle** of your voice, where you\'d normally talk. Low sits **lower**, near the bottom of your voice.',
    '**Listen for:** does the voice sit at its normal level (mid), or does it feel like it **dropped a step** (low)?',
    'Spelling helps too: **a** with no letter is mid; **as** is low.',
  ],
  halfway: [
    'Still both flat. Mid = your normal speaking level. Low (**s**) = a step **below** it.',
    'If you\'re unsure, hum the sound: low feels deeper in your chest.',
  ],
})

const lessonTone15 = pairLesson({
  id: 'vp-tone-1-5',
  badge: '1.5',
  title: 'Tones · Part 1.5: b vs j',
  pair: ['b', 'j'],
  explain: [
    `**b** (high, **${cimOf('b')}**) and **j** (high-falling, **${cimOf('j')}**) are easy to mix up because **both start high**.`,
    '**The one difference is what happens next.** **b** stays up there, **flat** and high. **j** starts high and then **falls**.',
    '**Listen to the end of the sound:** does it **hold** (b) or **drop** (j)?',
  ],
  halfway: [
    'Both start high. **b** holds, **j** drops.',
    'Listen to the **last** part of the sound, not the first.',
  ],
})

const lessonTone35 = pairLesson({
  id: 'vp-tone-3-5',
  badge: '3.5',
  title: 'Tones · Part 3.5: v vs d',
  pair: ['v', 'd'],
  explain: [
    `**v** (rising, **${cimOf('v')}**) and **d** (low-rising, **${cimOf('d')}**) are easy to mix up because **both go up**.`,
    '**The one difference is where they start.** **v** rises from the **middle** of your voice. **d** starts **low**, lower than v, and rises from there.',
    '**Listen to the start of the sound:** does it begin at your normal level (v), or down low (d)?',
  ],
  halfway: [
    'Both rise. **v** starts in the middle; **d** starts **low**.',
    'Listen to the **first** part of the sound.',
  ],
  extra: {
    title: 'Bonus: g vs m',
    pair: ['g', 'm'],
    explain: [
      `One more pair that both **fall**: **g** (**${cimOf('g')}**, mid-falling with air) and **m** (**${cimOf('m')}**, low-falling).`,
      '**g** has a **breathy** voice, as if air is escaping while you say it. **m** is low and falling, with a normal voice.',
      '**Listen for the breath:** breathy = g.',
    ],
  },
})

// ★ All eight, part 2 — long and mixed, with every question's confusable PARTNER in the options.
const FOCUS = [['b', 'j'], ['', 's'], ['v', 'd'], ['g', 'm']]
const REVIEW2_VOWELS = ['a', 'e', 'i', 'o', 'u', 'w', 'ai', 'au', 'aw', 'ee', 'ia', 'oo', 'ua']
const review2Picks = seededShuffle(
  FOCUS.flatMap(([x, y], fi) => [0, 1, 2, 3].flatMap((k) => {
    const v = REVIEW2_VOWELS[(fi * 3 + k * 2) % REVIEW2_VOWELS.length]
    return [[v, x], [v, y]]
  })),
  'vp-tone-review-2'
).map(([v, m], i) => {
  const partner = PARTNER[m]
  const others = seededShuffle(ALL_MARKERS.filter((t) => t !== m && t !== partner), `r2-${v}${m}-${i}`).slice(0, 2)
  return {
    id: `review2-${v}${m}-${i}`,
    type: 'pick',
    item: `tone-${m || 'mid'}`,
    promptLang: 'audio',
    heading: 'Which tone do you hear?',
    prompt: '',
    audio: syllableAudio(v, m),
    options: seededShuffle([m, partner, ...others], `r2o-${v}${m}-${i}`).map((t) => toneLabel(v, t)),
    answer: toneLabel(v, m),
  }
})
const review2Builds = ALL_MARKERS.map((m, i) => pairBuild(REVIEW2_VOWELS[(i * 5 + 1) % REVIEW2_VOWELS.length], m, `review2-build-${m || 'mid'}`))
const review2Steps = []
review2Picks.forEach((p, i) => {
  review2Steps.push(p)
  if (i % 4 === 3 && review2Builds.length) review2Steps.push(review2Builds.shift())
})
review2Steps.push(...review2Builds)

const lessonToneReview2 = {
  id: 'vp-tone-review-2',
  title: 'Tone review · All eight, part 2',
  badge: '★2',
  blurb: 'All eight again, with the tricky pairs always side by side.',
  steps: [
    {
      id: 'concept',
      type: 'concept',
      title: 'All eight, part 2: the tricky pairs',
      body: [
        'All eight tones again, on every kind of vowel, but this time **every question includes its look-alike**:',
        { text: `**b** vs **j** (${cimOf('b')} / ${cimOf('j')}): both start high. b holds, j drops.`, list: true },
        { text: `**mid** vs **s** (${cimOf('')} / ${cimOf('s')}): both flat. s sits lower.`, list: true },
        { text: `**v** vs **d** (${cimOf('v')} / ${cimOf('d')}): both rise. d starts lower.`, list: true },
        { text: `**g** vs **m** (${cimOf('g')} / ${cimOf('m')}): both fall. g is breathy.`, list: true },
        'Every few questions you\'ll build a syllable, and afterwards hear it **next to its look-alike**.',
        'It\'s a long one. Take it slowly, and replay as much as you need.',
      ],
      examples: FOCUS.flatMap((p) => p.map((m) => ({ hmong: 'a' + m, english: toneName(m), audio: syllableAudio('a', m) }))),
    },
    ...review2Steps,
  ],
}

// Final order: each pair lesson right after the part that completes its pair.
// Was: [Part 1, Part 2, Part 3, ★ review]
{
  // Two parts since 2026-11-23: Part 1 → 1.5 (b vs j) → Part 2 → 2.5 (mid vs s) → 3.5 (v vs d,
  // + g vs m) → ★ → ★2. Was: [p1, p2, p3, review] → p1, 1.5, p2, 2.5, p3, 3.5, review, ★2
  const [p1, p2, review] = toneLessons
  toneLessons.length = 0
  toneLessons.push(p1, lessonTone15, p2, lessonTone25, lessonTone35, review, lessonToneReview2)
}

// ═══════════════════════════════════════════════════════════════════════════
// 11 · TONES ON EVERY VOWEL
// ═══════════════════════════════════════════════════════════════════════════
// The shapes are known now, so vowels and tones mix freely. Each vowel (except the anchor
// `a`, done above) is heard in two different tones, chosen in a fixed rotation so all eight
// tones keep coming up. Then build the syllable from chips (vowel letters + tone letter + a
// decoy TONE letter, so the question is really "which tone?").
const TONE_LETTERS = ['b', 'j', 'v', 's', 'g', 'm', 'd']

// `compare` — 2026-11-22 (author: "if someone builds ud instead of uv, they get it incorrect,
// the incorrect modal shows side by side so the user can hear the differences between ud
// and uv, determined by the vowel provided in the challenge; the same logic would apply if
// they got it correct"). The two syllables the chips can make on THIS vowel: the answer
// (vowel + its tone) and the trap (vowel + the decoy tone). FeedbackSheet plays them side
// by side: wrong → the answer next to what they built; right → the answer next to the trap.
// The look-alike tone for the confusable pairs — 2026-11-23 (author, on word building, then
// "same logic for tones on every vowel too": b ↔ j, v ↔ d always offered; s, g and mid not).
const LOOKALIKE_TONE = { b: 'j', j: 'b', v: 'd', d: 'v' }

function syllableBuild(vowel, marker, id) {
  // b / j / v / d: the decoy IS the look-alike, so the compare cards play exactly that pair
  // (2026-11-23). Otherwise a random other tone letter, as before.
  // Was: const decoy = seededShuffle(TONE_LETTERS.filter((t) => t !== marker), `${id}-decoy`)[0]
  const decoy = LOOKALIKE_TONE[marker] || seededShuffle(TONE_LETTERS.filter((t) => t !== marker), `${id}-decoy`)[0]
  const side = (m) => ({ text: vowel + m, tone: toneName(m), audio: syllableAudio(vowel, m) })
  return {
    compare: { answer: side(marker), trap: side(decoy) },
    id,
    type: 'comprehension',
    item: `syl-${vowel}${marker}`,
    heading: 'Build the syllable from what you hear.',
    hmong: vowel + marker,
    letters: vowel + marker,
    decoys: [decoy],
    english: `${vowel} + ${toneName(marker)}`,
    audio: syllableAudio(vowel, marker),
  }
}

// ⚠️ FOUR LONGER PARTS — 2026-11-22, later (author: "make tones on every vowel a bit longer
// with more content, and make it so that there is four of them for the user to complete").
// All 13 vowels, grouped by sound (see EVERY_VOWEL_PARTS). EACH VOWEL gets its own block:
//   1. a card with the vowel in ALL EIGHT tones, every one playable (the listening content)
//   2. say one of its syllables
//   3. four "which tone?" picks, four DIFFERENT tones (a rotation, so all eight come up)
//   4. two syllable builds, with the side-by-side compare in the sheet
//   5. "which syllable do you hear?": the TONE stays, the VOWEL changes (ub / ob / ib…),
//      so the vowels learned in block 9 get checked while the ears are tuned to pitch
// ≈ 28 steps per part. The parts are cut by count (3 vowels each), not single/double,
// because there are 5 singles and 7 doubles left.
// Was: two parts (all 5 singles; all 7 doubles), two picks + one build per vowel, ~16–22 steps:
//   everyVowelLesson('vp-tone-vowels-1', 1, 'Single vowels', ['e','i','o','u','w'], 0)
//   everyVowelLesson('vp-tone-vowels-2', 2, 'Double vowels', ['ai','au','aw','ee','ia','oo','ua'], 3)
// (ids vp-tone-vowels-1 and -2 are reused for the new Parts 1 and 2.)
// + 'a' (2026-11-22): it's back in Part 1 (see below), so it's in the rotation too.
// Was: ['e','i','o','u','w','ai','au','aw','ee','ia','oo','ua'] (all but the anchor a)
const OTHER_VOWELS = ['a', 'e', 'i', 'o', 'u', 'w', 'ai', 'au', 'aw', 'ee', 'ia', 'oo', 'ua']
// Regrouped 2026-11-22, twice, by the author:
//   1. "make it so that ai is not with the single vowels; do ai au aw, then ee ua oo ia"
//   2. "move o into u, w, because o sounds similar to u and w, and put a back into e, i,
//      because a sounds similar" — the parts group vowels that SOUND alike, so they get
//      told apart side by side (the same reason the consonant parts are grouped by sound).
// Singles and doubles never share a part. `a` was left out at first (it's the vowel the
// Tones block teaches on); it's in Part 1 now.
// Was (first): [e,i,o] · [u,w,ai] · [au,aw,ee] · [ia,oo,ua]
// Was (second): [e,i,o] · [u,w] · [ai,au,aw] · [ee,ua,oo,ia]
const EVERY_VOWEL_PARTS = [
  ['a', 'e', 'i'],
  ['o', 'u', 'w'],
  ['ai', 'au', 'aw'],
  ['ee', 'ua', 'oo', 'ia'],
]

function tonePick(v, m, id, seed) {
  return {
    id,
    type: 'pick',
    item: `tone-${m || 'mid'}`,
    promptLang: 'audio',
    heading: 'Which tone do you hear?',
    prompt: '',
    audio: syllableAudio(v, m),
    // + the look-alike for b / j / v / d (2026-11-23). Was: [m, ...3 random others]
    options: (() => {
      const look = LOOKALIKE_TONE[m]
      const rest = seededShuffle(ALL_MARKERS.filter((x) => x !== m && x !== look), seed).slice(0, look ? 2 : 3)
      return seededShuffle([m, ...(look ? [look] : []), ...rest], `${seed}-order`).map((x) => toneLabel(v, x))
    })(),
    answer: toneLabel(v, m),
  }
}

function vowelBlock(v, k, lessonId) {
  // k = the vowel's place in OTHER_VOWELS, so the tone rotation differs vowel to vowel.
  const offset = (k * 3) % 8
  const pickTones = [0, 2, 4, 6].map((j) => ALL_MARKERS[(offset + j) % 8]) // 4 different tones
  const sayTone = ALL_MARKERS[(offset + 1) % 8]
  const buildTones = [TONE_LETTERS[(k * 2) % 7], TONE_LETTERS[(k * 2 + 3) % 7]]
  const sameToneMarker = ALL_MARKERS[(offset + 3) % 8]
  const otherVowels = distractors(v, OTHER_VOWELS) // was OTHER_VOWELS.concat('a'); a is in the list now

  const picks = pickTones.map((m, j) => tonePick(v, m, `hear-${v}${m}`, `${lessonId}-${v}${m}-${j}`))
  const builds = buildTones.map((m) => syllableBuild(v, m, `build-${v}${m}`))
  const whichVowel = {
    id: `vowel-${v}${sameToneMarker}`,
    type: 'pick',
    item: `vowel-${v}`,
    promptLang: 'audio',
    heading: 'Which syllable do you hear?',
    prompt: '',
    audio: syllableAudio(v, sameToneMarker),
    options: [v, ...otherVowels].map((x) => x + sameToneMarker),
    answer: v + sameToneMarker,
  }
  return [
    {
      id: `concept-${v}`,
      type: 'concept',
      title: `${v} in all eight tones`,
      body: [
        `Here is **${v}** with every tone. Play them in order and listen to the **pitch** move while the vowel stays the same.`,
        // + 2026-11-22, the "explain everything" pass (PLACEHOLDER).
        `Same shapes as on **a**: if you can hear the tone on **a**, you can hear it on **${v}**. Only the vowel underneath changed.`,
        'Next: say one, pick the tones you hear, build two syllables, then one "which vowel?" check.',
      ],
      examples: ALL_MARKERS.map((m) => ({ hmong: v + m, english: toneName(m), audio: syllableAudio(v, m) })),
    },
    {
      id: `say-${v}${sayTone}`,
      type: 'speak',
      item: `syl-${v}${sayTone}`,
      hmong: v + sayTone,
      english: `${v}, ${toneName(sayTone)}`,
      audio: syllableAudio(v, sayTone),
      reps: 1,
      revealEnglish: 'always',
    },
    // pick, pick, build, pick, pick, build, then the same-tone vowel check
    picks[0], picks[1], builds[0], picks[2], picks[3], builds[1], whichVowel,
  ]
}

function everyVowelLesson(id, partNo, vowelList) {
  return {
    id,
    title: `Tones on every vowel · Part ${partNo}`,
    badge: String(partNo),
    blurb: `${vowelList.join(', ')} in all eight tones`,
    steps: [
      {
        id: 'concept',
        type: 'concept',
        title: `Tones on ${vowelList.join(', ')}`,
        body: [
          'The same eight tones, now on **other vowels**. The tone shapes don\'t change, only the vowel under them.',
          'For each vowel you\'ll hear it in all eight tones, say one, pick the tones you hear, and **build** syllables: the vowel, then the tone letter. One extra tone letter doesn\'t belong.',
          'Then one more check: the **tone stays the same** and the **vowel changes**. Which one did you hear?',
          // + 2026-11-22, the "explain everything" pass (PLACEHOLDER).
          `The vowels in this part (${vowelList.map((v) => `**${v}**`).join(', ')}) sound **alike**, so they're practised together. Listen to the tone **and** the vowel.`,
          '**Building a syllable:** the vowel letters first, then the tone letter at the end. After each build you\'ll hear your syllable **side by side** with the other one, so you can compare.',
        ],
      },
      ...vowelList.flatMap((v) => vowelBlock(v, OTHER_VOWELS.indexOf(v), id)),
    ],
  }
}

export const everyVowelToneLessons = EVERY_VOWEL_PARTS.map((vs, i) => everyVowelLesson(`vp-tone-vowels-${i + 1}`, i + 1, vs))

// ── Tones on every vowel · Parts 1.5, 2.5, 3.5: the tricky pairs on THESE vowels ──
// 2026-11-23 (author: "tones on every vowel part 1.5, 2.5, 3.5, with same logic, basically
// same but with more emphasis like how it is for regular tones 1.5, 2.5, 3.5"). Each sits
// after its part and drills the confusable pairs on that part's vowels:
//   1.5 → a, e, i    2.5 → o, u, w    3.5 → ai, au, aw    (Part 4 has none: not asked)
// All tones are known by now, so each lesson covers ALL THREE main pairs (b/j, mid/s, v/d),
// one block each, then a short g/m block:
//   block = a reminder card (the pair on each vowel, playable) → 12 two-option questions
//           (each vowel, both tones, twice, in a mixed order) with 2 builds whose decoy is
//           the partner (so the compare cards play the pair)
// ≈ 50 steps. Uses pairPick / pairBuild / PARTNER from the regular pair lessons above.
const PAIR_CUE = {
  b: `**b** vs **j** (${cimOf('b')} / ${cimOf('j')}): both start high. b **holds**, j **drops**. Listen to the end.`,
  '': `**mid** vs **s** (${cimOf('')} / ${cimOf('s')}): both flat. s sits a step **lower**. Listen to the height.`,
  v: `**v** vs **d** (${cimOf('v')} / ${cimOf('d')}): both rise. d **starts lower**. Listen to the start.`,
  g: `**g** vs **m** (${cimOf('g')} / ${cimOf('m')}): both fall. g is **breathy**. Listen for the breath.`,
}
const MAIN_PAIRS = [['b', 'j'], ['', 's'], ['v', 'd']]

function vowelPairLesson(id, badge, vowelList) {
  const blocks = MAIN_PAIRS.map(([x, y], pi) => {
    // ⚠️ BY VOWEL — 2026-11-23 (the speak-at-the-start-and-end-of-each-letter request; see
    // vowelBlock2): for each vowel, say it in one tone → 4 questions on it (both tones, twice)
    // → say it in the other tone; a build after the first and the last vowel.
    // Was: 12 questions shuffled across the vowels, no speak steps.
    const vowelRuns = vowelList.map((v, vi) => vowelBlock2(v, [x, y], vi + pi, `p${pi}`, 2))
    const builds = [
      pairBuild(vowelList[pi % vowelList.length], x, `build${pi}-${vowelList[pi % vowelList.length]}${x}`),
      pairBuild(vowelList[(pi + 1) % vowelList.length], y, `build${pi}-${vowelList[(pi + 1) % vowelList.length]}${y}`),
    ]
    return [
      {
        id: `card-${pi}`,
        type: 'concept',
        title: `${toneName(x)}  vs  ${toneName(y)}`,
        body: [PAIR_CUE[x], `Play each pair below, one vowel at a time: ${vowelList.map((v) => `**${v + x}** / **${v + y}**`).join(', ')}.`],
        examples: vowelList.flatMap((v) => [x, y].map((m) => ({ hmong: v + m, english: toneName(m), audio: syllableAudio(v, m) }))),
      },
      ...vowelRuns[0], builds[0], ...vowelRuns.slice(1).flat(), builds[1],
    ]
  })
  // g vs m by vowel too: say → the two questions → say (2026-11-23).
  // Was: seededShuffle(vowelList × [g, m]).map(pairPick) — 6 shuffled questions, no speaking.
  const gm = vowelList.flatMap((v, vi) => vowelBlock2(v, ['g', 'm'], vi, 'gm'))
  return {
    id,
    title: `Tones on every vowel · Part ${badge}: tricky pairs on ${vowelList.join(', ')}`,
    badge,
    blurb: `b vs j, mid vs s, v vs d (and g vs m) on ${vowelList.join(', ')}`,
    steps: [
      {
        id: 'concept',
        type: 'concept',
        title: `Tricky pairs on ${vowelList.join(', ')}`,
        body: [
          `You know all eight tones. Now the pairs that sound **most alike**, on the vowels you just practised: ${vowelList.map((v) => `**${v}**`).join(', ')}.`,
          { text: PAIR_CUE.b, list: true },
          { text: PAIR_CUE[''], list: true },
          { text: PAIR_CUE.v, list: true },
          'Each pair gets its own block: a reminder you can play, then **two-choice** questions on every vowel, twice, and two builds where the extra letter is the look-alike.',
          'A short **g vs m** block closes the lesson. It\'s long on purpose; replay as much as you need.',
        ],
      },
      ...blocks.flat(),
      {
        id: 'card-gm',
        type: 'concept',
        title: `${toneName('g')}  vs  ${toneName('m')}`,
        body: [PAIR_CUE.g],
        examples: vowelList.flatMap((v) => ['g', 'm'].map((m) => ({ hmong: v + m, english: toneName(m), audio: syllableAudio(v, m) }))),
      },
      ...gm,
    ],
  }
}

// Final order: Part 1 → 1.5 → Part 2 → 2.5 → Part 3 → 3.5 → Part 4 (→ ★ review, pushed below).
// Was: Parts 1–4 back to back.
{
  const [v1, v2, v3, v4] = everyVowelToneLessons
  everyVowelToneLessons.length = 0
  everyVowelToneLessons.push(
    v1, vowelPairLesson('vp-tone-vowels-1-5', '1.5', EVERY_VOWEL_PARTS[0]),
    v2, vowelPairLesson('vp-tone-vowels-2-5', '2.5', EVERY_VOWEL_PARTS[1]),
    v3, vowelPairLesson('vp-tone-vowels-3-5', '3.5', EVERY_VOWEL_PARTS[2]),
    // + 4.5 — 2026-11-25 (author: "we need to additionally add a 4.5 for the tone differences
    // ee, ua, oo, and ia"). Same lesson shape as 1.5–3.5, on Part 4's vowels.
    v4, vowelPairLesson('vp-tone-vowels-4-5', '4.5', EVERY_VOWEL_PARTS[3]),
  )
}

// ★ Mixed review: every vowel once, each in a fixed-rotation tone, built from letters.
const ALL_VOWELS = [...VOWEL_PARTS.single, ...VOWEL_PARTS.double].flatMap((p) => p.letters)
everyVowelToneLessons.push({
  id: 'vp-tone-vowels-review',
  title: 'Build review · Vowels + tones',
  badge: '★',
  blurb: `All ${ALL_VOWELS.length} vowels, each with a tone. Build every syllable.`,
  steps: [
    {
      id: 'concept',
      type: 'concept',
      title: 'Vowels and tones together',
      body: [
        `Every vowel, once each (**${ALL_VOWELS.length}**), each carrying a tone.`,
        'Listen, then build it: the **vowel**, then the **tone letter**. Leave out the extra letter.',
        // + 2026-11-22, the "explain everything" pass (PLACEHOLDER).
        'The extra letter is always a **different tone**, so each question is really two: which vowel, and which tone?',
        'After each one you\'ll hear the answer next to the other tone, side by side. This is the last step before vowels and tones meet the consonants.',
      ],
    },
    ...seededShuffle(ALL_VOWELS, 'vp-tone-vowels-review').map((v, i) =>
      syllableBuild(v, TONE_LETTERS[(i * 5) % TONE_LETTERS.length], `review-${v}`)
    ),
  ],
})

// ★★ FINAL: TONE DIFFERENCES, EVERYTHING, RANDOM — 2026-11-25 (author: "we need one more for
// the tone differences, a final one, that's comprehension based, another one that is
// randomized and uses everything so learners would have to use their unexpected knowledge").
//   POOL: every vowel (13) × every tone (8), in TWO formats = 208 questions:
//     • build it from letters (hear → build; the decoy is the PARTNER tone, so the compare
//       cards play the confusable pair), and
//     • "which tone?" with 4 options that always include the partner.
//   EACH VISIT: the runner draws a random 40 and shuffles them (lesson.shuffle + sample, see
//   PracticeRunner), so no two runs are the same and nothing can be memorised by position.
const finalPick = (v, m, id) => {
  const partner = PARTNER[m]
  const others = seededShuffle(ALL_MARKERS.filter((t) => t !== m && t !== partner), `${id}-o`).slice(0, 2)
  return {
    id,
    type: 'pick',
    item: `tone-${m || 'mid'}`,
    promptLang: 'audio',
    heading: 'Which tone do you hear?',
    prompt: '',
    audio: syllableAudio(v, m),
    options: seededShuffle([m, partner, ...others], `${id}-order`).map((t) => toneLabel(v, t)),
    answer: toneLabel(v, m),
  }
}
everyVowelToneLessons.push({
  id: 'vp-tone-final',
  title: 'Final tone check · Everything, mixed',
  badge: '★★',
  blurb: 'Every vowel, every tone, in a new random order each time. Build it or name the tone.',
  shuffle: true,
  sample: 40,
  steps: [
    {
      id: 'concept',
      type: 'concept',
      title: 'Final tone check',
      body: [
        'The last tone check, and it\'s **different every time**: 40 questions drawn at random from **every vowel in every tone**.',
        'Some ask you to **build** the syllable from what you hear; some ask **which tone** it is. The look-alike tone is always there to trick you:',
        { text: PAIR_CUE.b, list: true },
        { text: PAIR_CUE[''], list: true },
        { text: PAIR_CUE.v, list: true },
        { text: PAIR_CUE.g, list: true },
        'You can\'t guess what\'s next, so listen to every one. Come back anytime for a new set.',
      ],
    },
    ...ALL_VOWEL_LETTERS.flatMap((v) => ALL_MARKERS.flatMap((m) => [
      pairBuild(v, m, `final-build-${v}${m || 'mid'}`),
      finalPick(v, m, `final-pick-${v}${m || 'mid'}`),
    ])),
  ],
})

// ── For the PRACTICE POOLS (2026-11-25) ─────────────────────────────────────
// The vowel-and-tone pool's editor sections (academic names, the author: "write it better,
// more academic") and the questions for each chosen item. Every item gets ONE speak step,
// then comprehension (author: "only record once for each … focus on the comprehension").
export const VOWEL_SETS = [
  { id: 'simple', title: 'Simple vowels (monophthongs)', letters: ['a', 'e', 'i', 'o', 'u', 'w'] },
  { id: 'diphthong', title: 'Diphthongs', letters: ['ai', 'au', 'aw', 'ia', 'ua'] },
  { id: 'nasal', title: 'Nasalised vowels', letters: ['ee', 'oo'] },
]
export const TONE_LIST = ALL_MARKERS.map((m) => ({ marker: m, item: `tone-${m || 'mid'}`, letter: m || '—', label: toneName(m) }))

/** A vowel: say it once → hear it and pick it → build it. */
export function vowelDrillSteps(letter) {
  const v = vowelByLetter[letter]
  if (!v) return []
  return [
    vowelSpeak(v),
    vowelHear(v, ALL_VOWEL_LETTERS, 'hear'),
    {
      id: `build-${letter}`,
      type: 'comprehension',
      item: `vowel-${letter}`,
      heading: 'Build the vowel from what you hear.',
      hmong: letter,
      letters: letter,
      decoys: [vowelDecoy(letter)].filter(Boolean),
      english: soundHint(v),
      audio: syllableAudio(letter),
    },
  ]
}

/** A tone: say it once (on a) → name it on three other vowels (partner always offered) → build it. */
export function toneDrillSteps(marker) {
  return [
    speakSyl('a', marker, `say-a${marker || 'mid'}`),
    ...['o', 'u', 'ee'].map((v) => finalPick(v, marker, `tone-${v}${marker || 'mid'}`)),
    pairBuild('i', marker, `build-i${marker || 'mid'}`),
  ]
}

/** One syllable (e.g. ag, added from a lesson): say it once → name its tone → build it. */
export function syllableDrillSteps(vowel, marker) {
  return [
    speakSyl(vowel, marker, `say-${vowel}${marker || 'mid'}`),
    finalPick(vowel, marker, `tone-${vowel}${marker || 'mid'}`),
    pairBuild(vowel, marker, `build-${vowel}${marker || 'mid'}`),
  ]
}

/** 'ag' → { vowel: 'a', marker: 'g' } (longest vowel first), or null. */
export function splitVowelTone(syllable) {
  const s = String(syllable)
  const vowel = [...ALL_VOWEL_LETTERS].sort((a, b) => b.length - a.length).find((v) => s.startsWith(v))
  if (!vowel) return null
  const marker = s.slice(vowel.length)
  return ALL_MARKERS.includes(marker) ? { vowel, marker } : null
}

// ── Development check: every syllable used here has a recording ─────────────
if (typeof __DEV__ !== 'undefined' && __DEV__) {
  const all = [...singleVowelLessons, ...doubleVowelLessons, ...toneLessons, ...everyVowelToneLessons]
  const silent = all.flatMap((l) => l.steps.filter((s) => (s.type === 'speak' || s.type === 'pick' || s.type === 'comprehension') && !s.audio).map((s) => `${l.id}:${s.id}`))
  if (silent.length) console.warn('[vowelTonePractice] steps with no audio', silent)
}
