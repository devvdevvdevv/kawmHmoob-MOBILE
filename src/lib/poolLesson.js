// Turn one practice pool into a lesson — 2026-11-25. Used by app/practice/pool-run.jsx.
//
// Author: "for the practice pool add the recording voice too, but not so much, only record
// once for each, that's it; focus on the comprehension and understanding."
//
// Per pooled item, its steps, ALL tagged with the entry's own `item` (so graduating works:
// an item leaves the pool when none of its questions was missed on the first try):
//   cons-<l>      say once → hear and pick it → build it from its letters
//   vowel-<v>     say once → hear and pick it → build it
//   tone-<m>      say once (on a) → name it on o, u, ee (look-alike always offered) → build it on i
//   syl-<v><m>    say once → name its tone → build it
//   anything else (words, pronouns, sentences, from lessons): say it once if it has audio
//                 and Hmong, then the exact step it was missed on
// After one intro card, the items come in a new random order each run (each item's steps
// kept together, say-it first).

import { consonantDrillSteps } from '../data/consonantPractice.js'
import { vowelDrillSteps, toneDrillSteps, syllableDrillSteps, splitVowelTone } from '../data/vowelTonePractice.js'

export const POOL_TITLE = {
  consonants: 'Consonant pool',
  vowels: 'Vowel and tone pool',
  words: 'Words from your lessons',
}

function stepsForEntry(e) {
  const [prefix, ...rest] = String(e.item).split('-')
  const key = rest.join('-')
  if (prefix === 'cons') return consonantDrillSteps(key)
  if (prefix === 'vowel') return vowelDrillSteps(key)
  if (prefix === 'tone') return toneDrillSteps(key === 'mid' ? '' : key)
  if (prefix === 'syl') {
    const vt = splitVowelTone(key)
    if (vt) return syllableDrillSteps(vt.vowel, vt.marker)
  }
  // Words / pronouns / sentences (and anything the generators don't know): the saved step.
  if (!e.step) return []
  const s = e.step
  const say = s.audio && s.hmong && s.type !== 'speak'
    ? [{ id: 'say', type: 'speak', item: e.item, hmong: s.hmong, english: s.english || '', audio: s.audio, reps: 1, revealEnglish: 'always' }]
    : []
  return [...say, s]
}

export function buildPoolLesson(kind, entries) {
  // Each item stays a BLOCK (say it once, then its questions), and the ORDER OF THE BLOCKS is
  // random each run. (The runner's `shuffle` would scatter a say-it step away from its item.)
  const blocks = entries.map((e, i) =>
    stepsForEntry(e).map((s) => ({ ...s, id: `p${i}-${s.id}`, item: e.item }))
  )
  for (let k = blocks.length - 1; k > 0; k--) {
    const j = Math.floor(Math.random() * (k + 1))
    ;[blocks[k], blocks[j]] = [blocks[j], blocks[k]]
  }
  const steps = blocks.flat()
  const n = entries.length
  return {
    id: `practice-pool-${kind}`,
    title: POOL_TITLE[kind] || 'Practice pool',
    steps: [
      {
        id: 'concept',
        type: 'concept',
        title: POOL_TITLE[kind] || 'Practice pool',
        body: [
          `**${n}** item${n === 1 ? '' : 's'} from your pool, mixed together.`,
          'Each one: **say it once**, then **listen** and **build** it. The listening is the point.',
          'Get all of an item\'s questions right on the **first try** and it leaves your pool. Anything you miss stays for next time.',
        ],
      },
      ...steps,
    ],
  }
}
