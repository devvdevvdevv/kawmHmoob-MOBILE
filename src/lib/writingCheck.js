import { parseSyllable } from './typingDrill.js'
import { tagOf } from './partsOfSpeech.js'
import { norm } from './grammarHints.js'

// GUIDED FREESTYLE — checking a sentence the learner TYPED (2026-12-06).
//
// Written by Claude at the author's request ("Write it for me now", releasing soon). The plan,
// in build-it-yourself form, is learning/feature-logic/guided-freestyle-writing-guide.md: read
// it alongside this file. Two pure functions, no React, so both can be tested in Node:
//
//   checkSpelling(text)          → one entry per word: is it a possible Hmong syllable?
//   checkGrammar(text, prompt)   → the settled rulings, checked on THEIR sentence
//
// THE BIG DIFFERENCE FROM grammarHints.js: the builder compares against an answer, so a hint
// can't contradict the sentence. Here there is NO answer key. So:
//   · ALWAYS-ON rules only flag patterns that are wrong in ANY sentence (yog + describing word…).
//   · "Something is MISSING" rules only run when the prompt is about that thing
//     (prompt.concepts), because a missing word only means something when you know what the
//     sentence was meant to say: "ob xyoo dhau los" (two years ago) is fine without muaj.
//   · When unsure, say nothing. A wrong warning is worse than a missed one.
//
// Issue ids match grammarHints.js where the mistake is the same, so the saved struggle log
// counts the builder and writing together.

// ── Spelling ─────────────────────────────────────────────────────────────────────────────────

// Can this word be split into two possible syllables? Joined compounds (neesnkaum, phoojywg,
// naghmo: ruling 2026-10-20) are two syllables written as one word, so parseSyllable alone
// rejects them. Tries every split point; the first that gives two syllables wins.
function isTwoSyllables(word) {
  for (let k = 1; k < word.length; k++) {
    if (parseSyllable(word.slice(0, k)) && parseSyllable(word.slice(k))) return true
  }
  return false
}

/**
 * Is each typed word a POSSIBLE Hmong syllable?
 *
 * ⚠️ "Possible" is not "real". zos typed for zoo passes, because zos is a possible syllable.
 * Telling real words from possible ones needs the HMN-LEX-01 annotations (every isWord in
 * src/datasets/hmongSyllables.json is still null). The screen says "possible" for this reason.
 *
 * @returns {Array<{ word: string, ok: boolean, reason: string }>}
 *   reason: 'syllable' | 'compound' | 'number' | 'name' | 'not-a-syllable'
 */
export function checkSpelling(text) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean)
  const out = []
  words.forEach((raw, i) => {
    // Letters and digits only, for checking. `raw` (with its capital and punctuation) is kept
    // for display, so the learner sees exactly what they typed.
    const clean = raw.replace(/[^\p{L}\p{N}]/gu, '')
    if (!clean) return // a lone comma or full stop: not a word

    if (/^\p{N}+$/u.test(clean)) {
      out.push({ word: raw, ok: true, reason: 'number' }) // "20": not RPA, not a mistake
    } else if (parseSyllable(clean)) {
      out.push({ word: raw, ok: true, reason: 'syllable' })
    } else if (isTwoSyllables(clean.toLowerCase())) {
      out.push({ word: raw, ok: true, reason: 'compound' })
    } else if (i > 0 && /^\p{Lu}/u.test(clean)) {
      // A capitalised word mid-sentence that isn't a syllable is almost always a name
      // (Webster, Minnesota). Checked LAST, so a capitalised real syllable still counts as one.
      out.push({ word: raw, ok: true, reason: 'name' })
    } else {
      out.push({ word: raw, ok: false, reason: 'not-a-syllable' })
    }
  })
  return out
}

// ── Grammar ──────────────────────────────────────────────────────────────────────────────────

// Lesson links, the same ones grammarHints.js uses.
const LESSON = {
  muaj: { href: '/learn/grammar/grammar-muaj', label: 'Muaj lesson' },
  nyob: { href: '/learn/grammar/grammar-nyob', label: 'Nyob lesson' },
  tau: { href: '/learn/grammar/grammar-tau', label: 'Tau lesson' },
  yog: { href: '/learn/grammar/foundations-yog-to-be', label: 'Yog lesson' },
  pointers: { href: '/learn/grammar/foundations-pronouns-demonstratives', label: 'This & that lesson' },
  adjectives: { href: '/learn/grammar/grammar-adjectives', label: 'Adjectives lesson' },
  tsis: { href: '/learn/grammar/grammar-tsis-negation', label: 'Tsis negation lesson' },
}

const issue = (id, title, body, lesson, words) => ({
  id, title, body, lessonHref: lesson.href, lessonLabel: lesson.label, words,
})

// Subject pronouns, as in grammarHints.js: a pronoun right before "tsis tau" means the verb
// comes AFTER it (not yet); a verb before it means can't.
const PRONOUNS = new Set(['kuv', 'koj', 'nws', 'peb', 'nej', 'lawv', 'wb', 'neb', 'nkawd'])

// ── A. ALWAYS ON: wrong in any sentence ──
// Each takes the normalised words `w` and returns an issue or null.
const ALWAYS_RULES = [
  // yog + a describing word. Ruling 2026-09-28: Nws zoo heev ✓, Nws yog zoo heev ✗.
  (w) => {
    const i = w.findIndex((x, k) => x === 'yog' && tagOf(w[k + 1]) === 'adjective')
    if (i < 0) return null
    return issue('no-yog-before-adjective', 'No yog before a describing word',
      `A describing word like “${w[i + 1]}” already works as the verb, so it doesn’t take yog. ` +
      `Nws zoo heev ✓, not Nws yog zoo heev. Yog links to a NOUN: Nws yog ib tug neeg zoo.`,
      LESSON.yog, ['yog', w[i + 1]])
  },
  // txhob tsis → always tsis txhob (the animals-tiger fix, TODO.md).
  (w) => {
    const i = w.findIndex((x, k) => x === 'txhob' && w[k + 1] === 'tsis')
    if (i < 0) return null
    return issue('tsis-txhob-order', 'It’s always tsis txhob',
      `“Don’t” is tsis txhob, in that order, never txhob tsis. Tsis txhob mus ntawd = don’t go there.`,
      LESSON.tsis, ['txhob', 'tsis'])
  },
  // tsis + verb + tau. Ruling 2026-09-26: INCORRECT. Same id as the builder's version.
  (w) => {
    const i = w.findIndex((x, k) => x === 'tsis' && w[k + 1] && w[k + 1] !== 'tau' && w[k + 2] === 'tau')
    if (i < 0) return null
    const verb = w[i + 1]
    return issue('tsis-verb-tau', 'Keep tsis tau together',
      `“tsis ${verb} tau” splits tsis tau around the verb, and that isn’t the construction. ` +
      `For can’t: “${verb} tsis tau” (Kuv mus tsis tau = I can’t go). For not yet: “tsis tau ${verb}” (Kuv tsis tau mus = I haven’t gone).`,
      LESSON.tau, ['tsis', verb, 'tau'])
  },
  // heev / kawg BEFORE a describing word ("heev zoo"). English says "very" first; Hmong after.
  (w) => {
    const i = w.findIndex((x, k) => (x === 'heev' || x === 'kawg') && tagOf(w[k + 1]) === 'adjective')
    if (i < 0) return null
    return issue('intensifier-after-word', `${w[i]} comes after the word it makes stronger`,
      `English says “very” first. Hmong says the word, then how much: “${w[i + 1]} ${w[i]}”, ` +
      `not “${w[i]} ${w[i + 1]}”. Nws zoo heev = he/she is very good.`,
      LESSON.adjectives, [w[i], w[i + 1]])
  },
]

// ── B. ONLY WHEN THE PROMPT IS ABOUT IT (prompt.concepts) ──
// These notice what's MISSING or swapped for one specific pattern.
const SCOPED_RULES = {
  // An age takes muaj: xyoo with no muaj in the 4 words before it. Ruling 2026-09-13.
  age: (w) => {
    const y = w.indexOf('xyoo')
    if (y < 0) return null // no xyoo at all: they wrote something else, so say nothing
    if (w.slice(Math.max(0, y - 4), y).includes('muaj')) return null
    return issue('age-takes-muaj', 'An age always takes muaj',
      `In Hmong you HAVE an age: muaj + the number + xyoo. English drops the verb (“I’m 20”), ` +
      `but Hmong can’t. Kuv muaj neesnkaum xyoo = I am twenty.`,
      LESSON.muaj, ['muaj', 'xyoo'])
  },

  // Someone in a place takes nyob, right before hauv. Ruling 2026-09-28.
  nyob: (w) => {
    const h = w.indexOf('hauv')
    if (h < 0 || w[h - 1] === 'nyob') return null
    return issue('being-takes-nyob', 'Someone in a place takes nyob',
      `When a person or animal is somewhere, nyob carries the “being there”, right before hauv: ` +
      `“nyob hauv”. Muaj peb leej neeg nyob hauv lub tsev = there are three people in the house.`,
      LESSON.nyob, ['nyob', 'hauv'])
  },

  // "Went" takes tau, right before mus. Ruling 2026-09-28; "mus tau" wording is the author's
  // (2026-12-04): about being ABLE to, close to "can", depending on context.
  went: (w) => {
    const m = w.indexOf('mus')
    if (m < 0 || w[m - 1] === 'tau') return null
    if (w[m + 1] === 'tau') {
      return issue('tau-after-verb-is-ability', 'For “went”, tau goes before mus',
        `Where tau sits changes the meaning. “tau mus” (before the verb) = went. ` +
        `“mus tau” (after the verb) is about being ABLE to go, close to “can go”, depending on the context.`,
        LESSON.tau, ['tau', 'mus'])
    }
    return issue('went-takes-tau', '“Went” takes tau',
      `For a finished “went”, put tau right before mus: “tau mus”. Naghmo kuv tau mus = yesterday I went.`,
      LESSON.tau, ['tau', 'mus'])
  },

  // CAN'T was asked for, but they wrote tsis tau + verb (= not yet). Ruling 2026-09-26.
  cant: (w) => {
    const k = w.findIndex((x, i) => x === 'tsis' && w[i + 1] === 'tau')
    if (k < 0 || !w[k + 2]) return null // nothing after tsis tau: fine for can't
    return issue('tsis-tau-means-not-yet', 'Before the verb, tsis tau means “not yet”',
      `For “can’t”, tsis tau goes AFTER the verb: “${w[k + 2]} tsis tau”. ` +
      `“tsis tau ${w[k + 2]}” means haven’t ${w[k + 2]} yet. Kuv mus tsis tau = I can’t go.`,
      LESSON.tau, ['tsis', 'tau', w[k + 2]])
  },

  // NOT YET was asked for, but they wrote verb + tsis tau (= can't). Ruling 2026-09-26.
  'not-yet': (w) => {
    const k = w.findIndex((x, i) => x === 'tsis' && w[i + 1] === 'tau')
    if (k < 1 || PRONOUNS.has(w[k - 1])) return null // pronoun before it: the verb is after, fine
    return issue('tsis-tau-means-cant', 'After the verb, tsis tau means “can’t”',
      `For “not yet”, tsis tau goes BEFORE the verb: “tsis tau ${w[k - 1]}”. ` +
      `“${w[k - 1]} tsis tau” means can’t ${w[k - 1]}. Kuv tsis tau mus = I haven’t gone.`,
      LESSON.tau, ['tsis', 'tau', w[k - 1]])
  },

  // This / that after the noun: "no aub" is the English order. Only on prompts about pointers,
  // because ntawd also starts sentences ("then…") and could sit before a noun legitimately.
  // no in hnub no / nim no / hmo no is "today / now / tonight", skipped (as in grammarHints.js).
  pointer: (w) => {
    const POINTERS = ['no', 'ntawd', 'ko']
    const i = w.findIndex((x, k) =>
      POINTERS.includes(x) && !['hnub', 'nim', 'hmo'].includes(w[k - 1]) && tagOf(w[k + 1]) === 'noun')
    if (i < 0) return null
    return issue('pointer-after-noun', 'This and that come after the noun',
      `English puts “this” or “that” first. Hmong names the thing first, then points at it: ` +
      `“${w[i + 1]} ${w[i]}”, not “${w[i]} ${w[i + 1]}”. Tus aub no loj heev = this dog is very big.`,
      LESSON.pointers, [w[i], w[i + 1]])
  },
}

/**
 * The settled rulings, checked on the learner's own sentence.
 * @param {string} text  what they typed
 * @param {{ concepts?: string[] }} prompt  the prompt they answered (for the scoped rules)
 * @returns {Array<{ id, title, body, lessonHref, lessonLabel, words }>}  empty = nothing found
 *   (which is NOT the same as correct: the screen says "no problems found", never "correct")
 */
export function checkGrammar(text, prompt) {
  // norm: lowercase, punctuation off. Split again in case a word bank chip was two words (hu ua).
  const w = String(text || '').split(/\s+/).flatMap((x) => norm(x).split(/\s+/)).filter(Boolean)
  const scoped = (prompt?.concepts || []).map((c) => SCOPED_RULES[c]).filter(Boolean)
  const issues = [...scoped, ...ALWAYS_RULES].map((rule) => rule(w)).filter(Boolean)
  // One entry per id: two rules can describe the same mistake (heev before an adjective on a
  // prompt that also checks something else). Keep the first.
  return issues.filter((x, i) => issues.findIndex((y) => y.id === x.id) === i)
}
