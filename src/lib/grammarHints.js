import { tagOf } from './partsOfSpeech.js'

// WHY THE ANSWER WAS WRONG — the two word-order rules an English speaker breaks
// first, detected from what the learner actually built.
//
// A hint fires only when BOTH are true:
//   1. the answer puts word A before word B, and
//   2. the learner put B before A.
//
// That second condition is what keeps this honest. It isn't "you used an
// adjective, here's the adjective rule" — it's "you moved this specific
// adjective in front of this specific noun, which is the English order". The
// answer itself is the ground truth, so the hint can't contradict the sentence.
//
// Rules are checked in order; the first match wins. One hint at a time — a wall
// of grammar after a wrong answer is how people stop reading grammar.

const RULES = [
  {
    id: 'classifier-before-noun',
    before: 'classifier',
    after: 'noun',
    title: 'Classifiers come before the noun',
    // Filled with the learner's own words by `describe` below.
    body: (a, b) =>
      `A classifier introduces its noun, so it sits in FRONT of it: “${a} ${b}”, never “${b} ${a}”. ` +
      `Hmong marks almost every counted noun this way — the classifier tells you what KIND of thing is coming ` +
      `(tus for people and animals, lub for round or bulky objects, daim for flat ones).`,
    lessonHref: '/learn/grammar/foundations-noun-classifiers',
    lessonLabel: 'Noun classifiers lesson',
  },
  {
    id: 'adjective-after-noun',
    before: 'noun',
    after: 'adjective',
    title: 'Describing words come after the noun',
    body: (a, b) =>
      `English puts the describing word first — “${b} ${a}”. Hmong puts it LAST: “${a} ${b}”, ` +
      `literally “${a}, ${b}”. The noun is named first, then described. ` +
      `The same order holds for a whole string of them, so the describing words pile up at the END of the phrase.`,
    lessonHref: '/learn/grammar/grammar-adjectives',
    lessonLabel: 'Adjectives lesson',
  },

  // ── COMMENTED OUT 2026-12-02 (author: "finish grammar hints") ────────────────────────────────
  // These three could never fire, and the first would have said the wrong thing if it had:
  //   · RULES compare word TYPES from tagOf (partsOfSpeech.js), and tagOf only knows three:
  //     'classifier', 'noun', 'adjective'. It has no 'verb', and returns null (never '') for
  //     anything else, so before: '' / after: 'verb' matched nothing.
  //   · Can't vs not yet is now its own word rule, tsisTauHint below (ruling 2026-09-26), which
  //     looks at the actual words tsis / tau / the verb instead of types.
  //   · The two {} were placeholders. They didn't crash only because undefined !== null.
  // The rules that filled these slots are WORD rules (they need specific words, not types):
  // pointerHint and intensifierHint, below tsisTauHint. TO RESTORE: uncomment.
  //
  // {
  //   id: 'tsis-tau-cant',
  //   before: '',
  //   after: 'verb',
  //   title: 'Describing inability, that come after the verb',
  //   body: (a, b) =>
  //     `In English, when we want to say that we can't do a specific verb, we put the "can't" word first before the noun — “${b} ${a}”. Hmong, however puts it LAST: “${a} ${b}”, ` +
  //     `literally “${a}, ${b}”. The verb is named first, then the inability is described after. ` +
  //     `The same order holds for a whole string of them, so the describing words pile up at the END of the phrase.`,
  //   lessonHref: '/learn/grammar/tsis-negation',
  //   lessonLabel: 'Tsis negation lesson',
  // },
  // {},
  // {},
]

// Index of the first chip whose text matches, or -1. First occurrence is fine:
// the pairs we compare are a tagged word and a DIFFERENT tagged word, so a
// repeated token can't make the two indices collide.
function positionIn(list, text) {
  return list.findIndex((c) => c.text.toLowerCase() === text.toLowerCase())
}

// ── WORD RULES — 2026-12-01 (author: "implement the rules for can't, or other relevant ones") ──
// The two RULES above work on word TYPES (classifier, noun, adjective). These work on specific
// WORDS, from the author's rulings: can't vs not yet (2026-09-26), no yog before an adjective
// (2026-09-28), and the trick-word drills (2026-11-26). Same honesty rule as above: a hint fires
// only when the learner's build actually does the wrong thing, checked against the answer.
// Checked BEFORE the type rules: they're more specific, so they explain the mistake better.
// The English is a draft for the author to rewrite; the Hmong examples are the author's.

// Lowercase + strip punctuation, so “Yog, or lawm. still count as the bare word.
export const norm = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\s]/gu, '').trim()

// Subject pronouns. "Kuv tsis tau mus" — a pronoun BEFORE tsis tau means it's "not yet", not
// "can't". (tagOf has no verbs, so the verb can't be looked up; the pronoun can.)
const PRONOUNS = new Set(['kuv', 'koj', 'nws', 'peb', 'nej', 'lawv', 'wb', 'neb', 'nkawd'])

// Each trick word: what it means, and the lesson behind it. Glosses for the direction and pointer
// words are the app's own drill blurbs ("Going away, coming here, coming back." / "This, that,
// and that over there.").
const TRICK_WORDS = {
  'hu ua': { gloss: 'is called — for a name', example: 'Kuv lub npe hu ua …', href: '/learn/grammar/grammar-hu-ua', label: 'Hu ua lesson' },
  yog: { gloss: 'links to a noun — one thing IS another thing', example: 'Nws yog ib tug neeg zoo.', href: '/learn/grammar/foundations-yog-to-be', label: 'Yog lesson' },
  muaj: { gloss: 'to have / there is — and an age is always muaj … xyoo', example: 'Kuv muaj neesnkaum xyoo.', href: '/learn/grammar/grammar-muaj', label: 'Muaj lesson' },
  nyob: { gloss: 'to be somewhere — a person or animal in a place takes nyob', example: 'Muaj peb leej neeg nyob hauv lub tsev.', href: '/learn/grammar/grammar-nyob', label: 'Nyob lesson' },
  mus: { gloss: 'go (away from here)', href: '/words/sentences/gp-direction', label: 'Coming & going drill' },
  tuaj: { gloss: 'come (here)', href: '/words/sentences/gp-direction', label: 'Coming & going drill' },
  los: { gloss: 'come back', href: '/words/sentences/gp-direction', label: 'Coming & going drill' },
  no: { gloss: 'this', href: '/learn/grammar/foundations-pronouns-demonstratives', label: 'This & that lesson' },
  ntawd: { gloss: 'that', href: '/learn/grammar/foundations-pronouns-demonstratives', label: 'This & that lesson' },
  ko: { gloss: 'that (over there)', href: '/learn/grammar/foundations-pronouns-demonstratives', label: 'This & that lesson' },
}
// The words that get mixed up with each other (the trick drills' families).
const FAMILIES = [['muaj', 'yog', 'hu ua', 'nyob'], ['mus', 'tuaj', 'los'], ['no', 'ntawd', 'ko'], ['nqa', 'coj']]

// RULE: CAN'T vs NOT YET. verb + tsis tau = can't (Kuv mus tsis tau); tsis tau + verb = not yet
// (Kuv tsis tau mus); tsis + verb + tau is not the construction. Ruling 2026-09-26.
function tsisTauHint(built, ans) {
  const k = ans.findIndex((w, i) => w === 'tsis' && ans[i + 1] === 'tau')
  if (k < 0) return null
  const before = ans[k - 1]
  const after = ans[k + 2]
  const at = (w) => built.indexOf(w)
  const tsis = at('tsis')
  const tau = built.indexOf('tau', tsis + 1)
  if (tsis < 0 || tau < 0) return null

  // The answer says CAN'T: a verb (not a pronoun, not "tiamsis") right before tsis tau.
  if (before && !PRONOUNS.has(before) && before !== 'tiamsis' && before !== 'puas') {
    const verb = at(before)
    if (verb < 0 || verb < tsis) return null // the verb is where it should be
    const notYet = tau === tsis + 1 // they built "tsis tau + verb"
    return {
      id: notYet ? 'tsis-tau-means-not-yet' : 'tsis-verb-tau',
      title: notYet ? 'Before the verb, tsis tau means “not yet”' : 'For “can’t”, tsis tau goes after the verb',
      body: notYet
        ? `Where tsis tau sits changes the meaning. “${before} tsis tau” (after the verb) = can’t ${before}. ` +
          `“tsis tau ${before}” (before the verb) = haven’t ${before} yet. Kuv mus tsis tau = I can’t go; Kuv tsis tau mus = I haven’t gone.`
        : `For “can’t”, keep tsis tau together after the verb: “${before} tsis tau”. Splitting it around the verb ` +
          `(tsis ${before} tau) isn’t the construction. Kuv mus tsis tau = I can’t go.`,
      lessonHref: '/learn/grammar/grammar-tau',
      lessonLabel: 'Tau lesson',
      words: ['tsis', 'tau', before],
    }
  }

  // The answer says NOT YET: tsis tau, then the verb.
  if (after) {
    const verb = at(after)
    if (verb < 0 || verb > tsis) return null
    return {
      id: 'tsis-tau-means-cant',
      title: 'After the verb, tsis tau means “can’t”',
      body:
        `This sentence says “not yet”: tsis tau goes BEFORE the verb — “tsis tau ${after}”. ` +
        `Putting it after (“${after} tsis tau”) would mean can’t ${after}. Kuv tsis tau mus = I haven’t gone; Kuv mus tsis tau = I can’t go.`,
      lessonHref: '/learn/grammar/grammar-tau',
      lessonLabel: 'Tau lesson',
      words: ['tsis', 'tau', after],
    }
  }
  return null
}

// Index of the first placed chip whose text is this word (punctuation and case ignored), or -1.
// Like positionIn above, but through `norm`, so “no.” at the end of a sentence still counts as no.
function chipAt(placed, word) {
  return placed.findIndex((c) => norm(c.text) === norm(word))
}

// RULE: POINTERS COME AFTER THE NOUN — 2026-12-02 (author: "finish grammar hints").
// English says "THIS dog"; Hmong says "tus aub NO" (this dog). The rule is the app's own drill
// blurb (gp-pointers: "No, ntawd, ko: this, that, that over there, after the noun"), and the
// example is the author's sentence from the build-by-grammar request (2026-11-26).
//
// How it decides, same honesty rule as everything here:
//   1. find a pointer in the ANSWER (no / ntawd / ko),
//   2. find the noun it points at: the nearest word BEFORE it in the answer that tagOf calls a
//      noun ("tus aub dub no" → aub, skipping the describing word dub),
//   3. fire only if the learner put the pointer IN FRONT of that noun.
// `no` inside hnub no / nim no / hmo no is "today / now / tonight", not "this", so it's skipped
// (the same compounds sentenceBuilder.js keeps out of the pointer drill).
const POINTERS = new Set(['no', 'ntawd', 'ko'])
const NOT_A_POINTER_AFTER = new Set(['hnub', 'nim', 'hmo'])

function pointerHint(placed, tokens) {
  for (let k = 0; k < tokens.length; k++) {
    const word = norm(tokens[k])
    if (!POINTERS.has(word)) continue
    if (NOT_A_POINTER_AFTER.has(norm(tokens[k - 1]))) continue

    // Walk backwards from the pointer to the nearest noun.
    let n = k - 1
    while (n >= 0 && tagOf(norm(tokens[n])) !== 'noun') n--
    if (n < 0) continue // no tagged noun before it: say nothing rather than guess

    const posPointer = chipAt(placed, tokens[k])
    const posNoun = chipAt(placed, tokens[n])
    if (posPointer === -1 || posNoun === -1) continue
    if (posPointer < posNoun) {
      const noun = norm(tokens[n])
      return {
        id: 'pointer-after-noun',
        title: 'This and that come after the noun',
        body:
          `English puts “this” or “that” first. Hmong names the thing first, then points at it: ` +
          `“${noun} ${word}”, not “${word} ${noun}”. Tus aub no loj heev = this dog is very big.`,
        lessonHref: TRICK_WORDS.no.href,
        lessonLabel: TRICK_WORDS.no.label,
        words: [tokens[k], tokens[n]],
      }
    }
  }
  return null
}

// RULE: "VERY" COMES AFTER THE WORD IT MAKES STRONGER — 2026-12-02.
// English says "VERY big"; Hmong says "loj HEEV". The rule is the app's own drill blurb
// (gp-describing: "Describing words after the noun, and how much: loj heev, zoo kawg"); examples
// are the author's (Tus aub no loj heev; Nws zoo heev, ruling 2026-09-28).
// Only heev and kawg: gp-describing also lists tshaj / dua, but those are "more / most" and
// work differently, so they're left out rather than explained wrong.
// Fires when the answer has an intensifier right after a word, and the learner put the
// intensifier in front of that word. No tag check on that word: heev follows whatever it
// strengthens (a describing word, or a verb like nyiam), so the claim holds either way.
const INTENSIFIERS = new Set(['heev', 'kawg'])

function intensifierHint(placed, tokens) {
  for (let k = 1; k < tokens.length; k++) {
    const word = norm(tokens[k])
    if (!INTENSIFIERS.has(word)) continue

    const posVery = chipAt(placed, tokens[k])
    const posWord = chipAt(placed, tokens[k - 1])
    if (posVery === -1 || posWord === -1) continue
    if (posVery < posWord) {
      const strong = norm(tokens[k - 1])
      return {
        id: 'intensifier-after-word',
        title: `${word} comes after the word it makes stronger`,
        body:
          `English says “very” first. Hmong says the word, then how much: “${strong} ${word}”, ` +
          `not “${word} ${strong}”. Nws zoo heev = he/she is very good.`,
        lessonHref: '/learn/grammar/grammar-adjectives',
        lessonLabel: 'Adjectives lesson',
        words: [tokens[k], tokens[k - 1]],
      }
    }
  }
  return null
}

// ── MISSING-WORD RULES — 2026-12-04 (author: "more grammar hints", "write them for me") ──────────
// Four settled rulings that had no hint yet. These are the first rules that notice a word that's
// MISSING, not just one in the wrong place. That works because Check is always enabled
// (2026-11-25): a learner can press Check with chips still in the tray, so the word they skipped
// simply isn't in `built`.
//
// All four use `built` / `ans` (normalised single words, the same lists tsisTauHint gets), and
// follow the same honesty rule as everything above:
//   1. the ANSWER must contain the pattern, so the sentence itself proves the rule applies here;
//   2. the learner's build must break it.
// When the answer is ambiguous (the key word appears twice), they say nothing rather than guess.

// How many times `word` appears in a list. Used to skip sentences where a key word repeats
// ("…hauv… nyob hauv…"), because then we can't tell which one the learner moved.
const countOf = (list, word) => list.filter((w) => w === word).length

// RULE: AN AGE TAKES MUAJ (ruling 2026-09-13: "for age, always remember").
// Answer: Kuv muaj neesnkaum xyoo.  Wrong build: Kuv neesnkaum xyoo  (English has no verb there).
// The age is muaj + number + xyoo, and a number can be a few words (kaum plaub, neesnkaum ib),
// so "muaj within 4 words before xyoo" marks an age. xyoo without muaj (xyoo 2020, ob xyoo dhau
// los) is a year or a time span, never matched.
function muajAgeHint(built, ans) {
  if (countOf(ans, 'xyoo') !== 1) return null
  const y = ans.indexOf('xyoo')
  const m = ans.lastIndexOf('muaj', y)
  if (m < 0 || y - m > 4) return null // the answer has no "muaj … xyoo": not an age sentence

  const by = built.indexOf('xyoo')
  if (by < 0) return null // they haven't placed xyoo yet: nothing to judge
  // Is there a muaj in the 4 words before THEIR xyoo? Then the age is built right.
  if (built.slice(Math.max(0, by - 4), by).includes('muaj')) return null

  return {
    id: 'age-takes-muaj',
    title: 'An age always takes muaj',
    body:
      `In Hmong you HAVE an age: muaj + the number + xyoo. English drops the verb (“I’m 20”), ` +
      `but Hmong can’t. Kuv muaj neesnkaum xyoo = I am twenty (literally “I have twenty years”).`,
    lessonHref: TRICK_WORDS.muaj.href,
    lessonLabel: TRICK_WORDS.muaj.label,
    words: ['muaj', 'xyoo'],
  }
}

// RULE: A PERSON OR ANIMAL IN A PLACE TAKES NYOB (ruling 2026-09-28).
// Answer: Muaj peb leej neeg nyob hauv lub tsev.  Wrong build: … neeg hauv lub tsev (no nyob).
// Fires only when the ANSWER has "nyob hauv", so the open question about THINGS (food, rooms;
// not yet ruled) never comes up: if the sentence has no nyob, there's nothing to say.
function nyobHint(built, ans) {
  if (countOf(ans, 'hauv') !== 1) return null
  const h = ans.indexOf('hauv')
  if (ans[h - 1] !== 'nyob') return null // this sentence's hauv doesn't take nyob

  const bh = built.indexOf('hauv')
  if (bh < 0) return null
  if (built[bh - 1] === 'nyob') return null // built right

  return {
    id: 'being-takes-nyob',
    title: 'Someone in a place takes nyob',
    body:
      `When a person or animal is somewhere, nyob carries the “being there”, right before hauv: ` +
      `“nyob hauv”. English “in the house” has no verb, so it’s easy to drop. ` +
      `Muaj peb leej neeg nyob hauv lub tsev = there are three people in the house.`,
    lessonHref: TRICK_WORDS.nyob.href,
    lessonLabel: TRICK_WORDS.nyob.label,
    words: ['nyob', 'hauv'],
  }
}

// RULE: "WENT" TAKES TAU (ruling 2026-09-28: "since it's 'went'").
// Answer: Naghmo kuv tau mus.  Wrong builds: Naghmo kuv mus (no tau) · Naghmo kuv mus tau.
// Not every "tau mus" is "went": "yuav tau mus" = have to go, "tsis tau mus" = haven't gone
// (tsisTauHint's job). So it also checks the ENGLISH says went / gone.
// Author 2026-12-04 on "mus tau": "more like the ability to do something rather than a direct
// 'can', but yes kind of … depending on the context". The body says it that way.
function tauWentHint(built, ans, english) {
  if (!/\b(went|gone)\b/i.test(english || '')) return null
  if (countOf(ans, 'tau') !== 1 || countOf(ans, 'mus') !== 1) return null
  const t = ans.indexOf('tau')
  if (ans[t + 1] !== 'mus' || ans[t - 1] === 'tsis' || ans[t - 1] === 'yuav') return null

  const bm = built.indexOf('mus')
  if (bm < 0) return null
  const bt = built.indexOf('tau')
  if (bt === bm - 1) return null // "tau mus": built right

  const after = bt > bm // they built "mus tau"
  return {
    id: after ? 'tau-after-verb-is-ability' : 'went-takes-tau',
    title: after ? 'For “went”, tau goes before mus' : '“Went” takes tau',
    body: after
      ? `Where tau sits changes the meaning. “tau mus” (before the verb) = went. ` +
        `“mus tau” (after the verb) is about being ABLE to go — close to “can go”, depending on the context. ` +
        `Naghmo kuv tau mus = yesterday I went.`
      : `For a finished “went”, put tau right before mus: “tau mus”. ` +
        `Naghmo kuv tau mus = yesterday I went.`,
    lessonHref: '/learn/grammar/grammar-tau',
    lessonLabel: 'Tau lesson',
    words: ['tau', 'mus'],
  }
}

// RULE: A ROAD TAKES TXOJ KEV (ruling 2026-09-14: "txoj kev Webster Avenue").
// Answer: … txoj kev Webster Avenue.  Wrong builds: no txoj · kev txoj.
// Skipped when kev appears twice (taug kev … txoj kev), since then we can't tell which kev
// the learner moved. If the tokenizer makes "txoj kev" ONE chip, it can't be split, so this
// just never fires there.
function txojKevHint(built, ans) {
  if (countOf(ans, 'kev') !== 1) return null
  const k = ans.indexOf('kev')
  if (ans[k - 1] !== 'txoj') return null

  const bk = built.indexOf('kev')
  if (bk < 0) return null
  if (built[bk - 1] === 'txoj') return null // built right

  return {
    id: 'road-takes-txoj',
    title: 'A road takes txoj',
    body:
      `Kev (road, way) has its own classifier, txoj, and it goes in FRONT: “txoj kev”. ` +
      `A named street keeps it too: txoj kev Webster Avenue. English has nothing in that slot, so it’s easy to drop.`,
    lessonHref: '/learn/grammar/foundations-noun-classifiers',
    lessonLabel: 'Noun classifiers lesson',
    words: ['txoj', 'kev'],
  }
}

// RULE: A TRICK WORD WAS PICKED (the decoy chips in To be / Coming & going / This & that).
function trickWordHint(placed, built, ans) {
  const decoy = placed.find((c) => String(c.id || '').includes('-decoy-'))
  if (!decoy) return null
  const chosen = norm(decoy.text)

  // Special case first: yog in front of a describing word. Ruling 2026-09-28.
  if (chosen === 'yog') {
    const i = placed.indexOf(decoy)
    const next = placed[i + 1]
    if (next && tagOf(norm(next.text)) === 'adjective') {
      return {
        id: 'no-yog-before-adjective',
        title: 'No yog before a describing word',
        body:
          `A describing word like “${norm(next.text)}” already works as the verb, so it doesn’t take yog. ` +
          `Nws zoo heev ✓, not Nws yog zoo heev. Yog links to a NOUN: Nws yog ib tug neeg zoo.`,
        lessonHref: TRICK_WORDS.yog.href,
        lessonLabel: TRICK_WORDS.yog.label,
        words: ['yog', norm(next.text)],
      }
    }
  }

  // Which word of the same family did the sentence need?
  const family = FAMILIES.find((f) => f.includes(chosen))
  if (!family) return null
  const joined = ` ${ans.join(' ')} `
  const builtJoined = ` ${built.join(' ')} `
  const needed =
    family.find((w) => joined.includes(` ${w} `) && !builtJoined.includes(` ${w} `)) ||
    family.find((w) => joined.includes(` ${w} `))
  const need = TRICK_WORDS[needed]
  const pick = TRICK_WORDS[chosen]
  if (!need || !pick) return null
  return {
    id: `trick-${chosen}-for-${needed}`,
    title: `This sentence needs ${needed}, not ${chosen}`,
    body:
      `${needed} = ${need.gloss}${need.example ? ` (${need.example})` : ''}. ` +
      `${chosen} = ${pick.gloss}.`,
    lessonHref: need.href,
    lessonLabel: need.label,
    words: [chosen],
  }
}

export function grammarHint(placed, exercise) {
  if (!placed?.length || !exercise?.tokens?.length) return null
  const tokens = exercise.tokens

  // The word rules first (2026-12-01). `built` / `ans` are the normalised words, split so a
  // two-word chip ("hu ua") lines up with the answer's two tokens.
  const built = placed.flatMap((c) => norm(c.text).split(/\s+/)).filter(Boolean)
  const ans = tokens.flatMap((t) => norm(t).split(/\s+/)).filter(Boolean)
  // `||` tries each rule in turn and keeps the first that returns a hint (one hint at a time).
  // + pointerHint, intensifierHint 2026-12-02. They take the raw chips/tokens (not built/ans)
  // because they compare whole chips, the same way the type rules below do.
  // Was: trickWordHint(placed, built, ans) || tsisTauHint(built, ans)
  // + the four missing-word rules 2026-12-04, right after tsisTauHint so "tsis tau mus" is still
  // explained as can't / not yet, never as "went".
  const wordHint =
    trickWordHint(placed, built, ans) ||
    tsisTauHint(built, ans) ||
    muajAgeHint(built, ans) ||
    nyobHint(built, ans) ||
    tauWentHint(built, ans, exercise.english) ||
    txojKevHint(built, ans) ||
    pointerHint(placed, tokens) ||
    intensifierHint(placed, tokens)
  if (wordHint) return wordHint

  for (const rule of RULES) {
    for (let i = 0; i < tokens.length; i++) {
      if (tagOf(tokens[i]) !== rule.before) continue

      for (let j = i + 1; j < tokens.length; j++) {
        if (tagOf(tokens[j]) !== rule.after) continue

        // The answer says tokens[i] then tokens[j]. What did they build?
        const posA = positionIn(placed, tokens[i])
        const posB = positionIn(placed, tokens[j])
        if (posA === -1 || posB === -1) continue
        if (posB < posA) {
          return {
            id: rule.id,
            title: rule.title,
            body: rule.body(tokens[i], tokens[j]),
            lessonHref: rule.lessonHref,
            lessonLabel: rule.lessonLabel,
            words: [tokens[i], tokens[j]],
          }
        }
      }
    }
  }
  return null
}
