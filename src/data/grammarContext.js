// GRAMMAR IN CONTEXT — one card per path unit, under the unit's intro. 2026-11-27.
//
// Author: "yes please build those entries." Each card shows the unit's grammar the way it
// goes WRONG, using the author's own rulings (memory + notes, 2026-09 → 2026-10):
//   pattern   the word order as a formula
//   examples  1–3 sentences (hmong / english, optional audio)
//   mistake   { wrong, right, why } — the ✗ / ✓ pair. It also becomes ONE "Which is right?"
//             question in the unit's quiz (see grammarQuizItems below / quizzes.js).
//   boundary  when NOT to use it
//
// ⚠️ NO NEW HMONG. Every Hmong line here is a sentence the author ruled on or already wrote
// elsewhere in the app (sources in the comment on each entry). The ENGLISH explanations
// (`why`, `boundary`, `pattern`) are PLACEHOLDERS drafted by Claude for the author to rewrite,
// same as the Foundations intros. `placeholder: true` marks the card with the usual badge.
//
// To add a card: add an entry keyed by the unit id (src/data/path.js). No code changes.
// A unit with no entry looks exactly as it did before.

export const GRAMMAR_CONTEXT = {
  // Ruling 2026-09-28 (memory: hmong-no-yog-before-adjective). "NOT NOT NOT."
  'u-yog': {
    placeholder: true,
    pattern: 'noun  +  yog  +  noun',
    examples: [{ hmong: 'Nws yog ib tug neeg zoo.', english: 'He / she is a good person.' }],
    mistake: {
      wrong: 'Nws yog zoo heev.',
      right: 'Nws zoo heev.',
      why: 'Yog only links to a noun. A describing word (zoo, loj, siab…) is already the verb, so it needs no yog.',
    },
    boundary: 'Not before a describing word on its own. With a noun it’s fine: yog ib tug neeg zoo.',
  },

  // Ruling 2026-09-28 (memory: hmong-muaj-nyob-hauv).
  'u-nyob': {
    placeholder: true,
    pattern: 'person or animal  +  nyob  +  hauv  +  place',
    examples: [{ hmong: 'Muaj peb leej neeg nyob hauv lub tsev.', english: 'There are three people in the house.' }],
    mistake: {
      wrong: 'Muaj peb leej neeg hauv lub tsev.',
      right: 'Muaj peb leej neeg nyob hauv lub tsev.',
      why: 'When a person or animal is somewhere, nyob carries the “being there”. English has no word in that slot, so it’s easy to drop.',
    },
    boundary: 'Owning something is a different pattern and takes no nyob: Kuv muaj ob tus nus muag hauv kuv tsev neeg.',
  },

  // Ruling 2026-09-13, spelling 2026-09-27 (memory: hmong-age-takes-muaj). Example sentences
  // are the app's own (vocabulary / speak lessons).
  'u-muaj': {
    placeholder: true,
    pattern: 'person  +  muaj  +  number  +  xyoo',
    examples: [
      { hmong: 'Koj muaj pes tsawg xyoo?', english: 'How old are you?' },
      { hmong: 'Kuv muaj neesnkaum xyoo.', english: 'I am twenty years old.' },
    ],
    mistake: {
      wrong: 'Kuv neesnkaum xyoo.',
      right: 'Kuv muaj neesnkaum xyoo.',
      why: 'An age is something you “have”: muaj is required. The trap is a list or a name tag, where English drops the verb (“Chai, 20”).',
    },
    boundary: 'Always muaj for an age, even in a short list.',
  },

  // Ruling 2026-09-26 + 2026-09-29 (memory: hmong-tsis-before-verb). Sentences from the
  // author's Tau lesson.
  'u-tau': {
    placeholder: true,
    pattern: 'verb  +  tsis tau  =  can’t        tsis tau  +  verb  =  haven’t yet',
    examples: [
      { hmong: 'Kuv mus tsis tau.', english: 'I can’t go.' },
      { hmong: 'Kuv tsis tau mus.', english: 'I haven’t gone (yet).' },
    ],
    mistake: {
      wrong: 'Kuv tsis tau mus.  (meaning “I can’t go”)',
      right: 'Kuv mus tsis tau.',
      // Both are real Hmong (the ✗ one means "I haven't gone"), so the quiz asks for a meaning.
      quizPrompt: 'Which means “I can’t go”?',
      why: 'Where tsis tau sits changes the meaning. After the verb it means can’t; before the verb it means not yet.',
    },
    boundary: 'Tsis tau. on its own is a reply: “not yet”, usually to a puas tau question.',
  },

  // Same ruling, the word-order side of it.
  'u-negation': {
    placeholder: true,
    pattern: 'tsis  +  verb        verb  +  tsis tau  (can’t)',
    examples: [{ hmong: 'Kuv mus tsis tau.', english: 'I can’t go.' }],
    mistake: {
      wrong: 'Kuv tsis mus tau.',
      right: 'Kuv mus tsis tau.',
      why: 'For “can’t”, tsis tau goes together after the verb. Splitting it around the verb (tsis + verb + tau) isn’t the construction.',
    },
    boundary: 'Plain “not” is tsis before the verb. “Can’t” is the one that moves.',
  },

  // Ruling 2026-09-28 (memory: hmong-went-takes-tau). The no-marker example is the author's.
  'u-tense': {
    placeholder: true,
    pattern: 'time word  +  person  +  tau  +  mus',
    examples: [
      { hmong: 'Naghmo kuv tau mus.', english: 'Yesterday I went.' },
      { hmong: 'Naghmo, kuv noj mov ntawm tsev.', english: 'Yesterday, I ate at home.' },
    ],
    mistake: {
      wrong: 'Naghmo kuv mus.',
      right: 'Naghmo kuv tau mus.',
      why: 'For a finished “went”, tau marks that it happened. The time word alone isn’t enough here.',
    },
    boundary: 'Some past sentences need no marker (the noj mov one above). “Went” takes tau.',
  },

  // Ruling 2026-09-14 (memory: hmong-places-take-classifiers). The phrase is from the author's
  // Zong Vang story.
  'u-location': {
    placeholder: true,
    pattern: 'Lub Nroog  +  city        Xeev  +  state',
    examples: [{ hmong: 'nyob hauv Lub Nroog Green Bay, Xeev Wisconsin', english: 'in (the city of) Green Bay, Wisconsin' }],
    mistake: {
      wrong: 'nyob hauv Green Bay, Wisconsin',
      right: 'nyob hauv Lub Nroog Green Bay, Xeev Wisconsin',
      why: 'A named place takes its classifier, a city Lub Nroog and a state Xeev (a road txoj kev). English has nothing in that slot.',
    },
    boundary: 'Not inside an institution’s name: a police department or court already carries its own classifier.',
  },
}

// Yesterday & Tomorrow teaches naghmo, so it carries the "went takes tau" card too.
GRAMMAR_CONTEXT['u-day-frames'] = GRAMMAR_CONTEXT['u-tense']

export const grammarContextFor = (unitId) => GRAMMAR_CONTEXT[unitId] || null

// The ✗ / ✓ pair as quiz items for the unit's quiz (`path-<unitId>`). `fixedOptions` tells
// QuizEngine to offer exactly these two (shuffled) instead of drawing distractors, and
// orientDataset leaves the item alone (flipping it would make no sense).
export function grammarQuizItems(unitId) {
  const c = grammarContextFor(unitId)
  if (!c?.mistake) return []
  const clean = (s) => s.replace(/\s*\(.*\)\s*$/, '').trim() // drop "(meaning …)" notes
  return [{
    id: `grammar-${unitId}`,
    prompt: c.mistake.quizPrompt || 'Which is right?',
    answer: c.mistake.right,
    fixedOptions: [c.mistake.right, clean(c.mistake.wrong)],
    why: c.mistake.why,
  }]
}
