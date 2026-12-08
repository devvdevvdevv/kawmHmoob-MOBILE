// GUIDED FREESTYLE WRITING — the prompts (2026-12-06).
//
// Level 2 of the scaffolding in notes/2026-11-27-writing-vision.md: a prompt plus a word bank,
// and the learner TYPES their own sentence. Built by Claude at the author's request ("Write it
// for me now", releasing soon). The plan is learning/feature-logic/guided-freestyle-writing-guide.md.
//
// ⚠️ EVERY MODEL ANSWER IS ALREADY-REVIEWED HMONG. No new Hmong was written for this file:
//   · each one is a sentence the app already teaches outside the AI-draft pool (the builder's
//     allSentenceExercises() skips source: 'ai'), or the example the author gave in a ruling;
//   · `from` records where it came from, so the author can check it in one place.
// The English prompts are Claude drafts (author: rewrite freely).
//
// SHAPE
//   id            stable, never change once shipped (self-checks may be saved under it later)
//   prompt        what the learner is asked to say, in English
//   wordBank      tappable words to help. HELP ONLY: nothing checks that they were used
//                 (author's choice 2026-12-05)
//   modelAnswers  one or more right ways to say it. Shown as "One way to say it", never "the answer"
//   concepts      which prompt-scoped grammar checks run (src/lib/writingCheck.js → SCOPED_RULES)
//   from          where the model answer comes from
//
// TO ADD A PROMPT: copy one, give it a new id, write the Hmong yourself, and pick its concepts
// from SCOPED_RULES ('age', 'nyob', 'went', 'cant', 'not-yet', 'pointer'), or [] for none.

export const WRITING_PROMPTS = [
  {
    id: 'write-age',
    prompt: 'Say that you are twenty years old.',
    wordBank: ['kuv', 'muaj', 'neesnkaum', 'xyoo'],
    modelAnswers: ['Kuv muaj neesnkaum xyoo.'],
    concepts: ['age'],
    from: 'yog-to-be set; ruling 2026-09-13 (an age always takes muaj)',
  },
  {
    id: 'write-name',
    prompt: 'Say that your name is Chai.',
    wordBank: ['kuv', 'lub', 'npe', 'hu ua', 'Chai'],
    modelAnswers: ['Kuv lub npe hu ua Chai.'],
    concepts: [],
    from: 'answering set',
  },
  {
    id: 'write-at-home',
    prompt: 'Say that you are at home.',
    wordBank: ['kuv', 'nyob', 'hauv', 'tsev'],
    modelAnswers: ['Kuv nyob hauv tsev.'],
    concepts: ['nyob'],
    from: 'sentence-structure set',
  },
  {
    id: 'write-three-people',
    prompt: 'Say that there are three people in the house.',
    wordBank: ['muaj', 'peb', 'leej', 'neeg', 'nyob', 'hauv', 'lub', 'tsev'],
    modelAnswers: ['Muaj peb leej neeg nyob hauv lub tsev.'],
    concepts: ['nyob'],
    from: 'ruling 2026-09-28 (a being somewhere takes nyob), the author’s example',
  },
  {
    id: 'write-went-yesterday',
    prompt: 'Say that yesterday you went.',
    wordBank: ['naghmo', 'kuv', 'tau', 'mus'],
    modelAnswers: ['Naghmo kuv tau mus.'],
    concepts: ['went'],
    from: 'sentence-structure set; ruling 2026-09-28 ("went" takes tau)',
  },
  {
    id: 'write-he-went-home',
    prompt: 'Say that he went home.',
    wordBank: ['nws', 'tau', 'mus', 'tsev'],
    modelAnswers: ['Nws tau mus tsev.'],
    concepts: ['went'],
    from: 'tau-examples set',
  },
  {
    id: 'write-cant-go',
    prompt: 'Say that you can’t go.',
    wordBank: ['kuv', 'mus', 'tsis', 'tau'],
    modelAnswers: ['Kuv mus tsis tau.'],
    concepts: ['cant'],
    from: 'tau-examples set; ruling 2026-09-26 (can’t = verb + tsis tau)',
  },
  {
    id: 'write-not-gone-yet',
    prompt: 'Say that you haven’t gone yet.',
    wordBank: ['kuv', 'tsis', 'tau', 'mus'],
    modelAnswers: ['Kuv tsis tau mus.'],
    concepts: ['not-yet'],
    from: 'tau-examples set; ruling 2026-09-26 (tsis tau + verb = not yet)',
  },
  {
    id: 'write-very-good',
    prompt: 'Say that he or she is very good.',
    wordBank: ['nws', 'zoo', 'heev'],
    modelAnswers: ['Nws zoo heev.'],
    concepts: [],
    from: 'intensifiers set; ruling 2026-09-28 (no yog before a describing word)',
  },
  {
    id: 'write-big-dog',
    prompt: 'Say that this dog is very big.',
    wordBank: ['tus', 'aub', 'no', 'loj', 'heev'],
    modelAnswers: ['Tus aub no loj heev.'],
    concepts: ['pointer'],
    from: 'the author’s build-by-grammar sentence (2026-11-26)',
  },
]
