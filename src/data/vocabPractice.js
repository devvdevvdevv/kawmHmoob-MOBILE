// VOCAB PRACTICE — the Vocabulary Speak module's content. Added 2026-11-19.
//
// Replaces the Speak tab's old "Drills" (archived, not deleted — see
// app/(tabs)/speak.jsx). Plan: notes/2026-11-19-content-implementation-plan.md §4.4–4.5.
// How it all fits together: notes/2026-11-19-vocab-practice-skeleton.md.
//
// ── The shape: four levels, like a Duolingo path ────────────────────────────
//
//   TOPIC     "Pronouns"                    a card on the Speak tab
//    └ SECTION "First person"               a heading on the topic screen
//       └ LESSON "Kuv"                      one sitting, 3–5 minutes
//          └ STEP  { type: 'speak', … }     one exercise on screen
//
// This file is ONLY data. The screens read it; nothing here imports React.
// Adding a lesson = adding an object here. No new screen, no new route.
//
// ── Step types ──────────────────────────────────────────────────────────────
// Every step has `id` (unique inside its lesson) and `type`. Most also have
// `item`: the PROGRESS KEY for the word or sentence it tests, e.g. 'pron-kuv'.
// Two steps that test the same thing share an `item`, so mistakes add up per
// WORD, not per screen. That is what lets the app say "you keep missing Koj".
//
//   concept  — read-only card.  { title, body: [lines], examples: [{ hmong, english, audio }] }
//   speak    — hear → say → hear again.  { item, hmong, english, audio, reps, revealEnglish }
//                reps           how many takes before the self-check appears (default 1)
//                revealEnglish  'always' | 'after' (hidden until the learner has a take)
//   pick     — multiple choice.  { item, prompt, promptLang, audio, options, answer }
//                promptLang     'hmong' (shows + plays the Hmong) | 'english'
//                answer         must be one of `options`, spelled identically
//   build    — 🚧 STUB, yours to build. Word-bank sentence from what you heard.
//                { item, direction, hmong, english, audio }
//                direction      'hmong-hmong' | 'hmong-english' | 'english-hmong'
//   match    — 🚧 STUB, yours to build. Tap pairs.  { pairs: [{ hmong, english }] }
//
// A step type the runner does not know renders a loud dashed placeholder, so a
// typo in `type` shows up on screen instead of silently vanishing.
//
// ⚠️ THE HMONG BELOW IS THE AUTHOR'S, verbatim from the plan. Do not "fix" it.
// The English for the three sentences was written by Claude: confirm it
// (marked `// confirm`).
//
// ⚠️ AUDIO: '' means no recording yet. The step still works (the play button
// greys out). Needed recordings are listed in the skeleton note.

import {
  singleConsonantLessons,
  doubleConsonantLessons,
  tripleConsonantLessons,
  quadConsonantLessons,
  lessonConsonantReview,
  lessonConsonantReview2, // 2026-11-22: the review split in two, every consonant
  lessonConsonantFinal, // 2026-11-25: ★ final review, all 56 mixed, random order each visit
  consonantBuildFor, // 2026-11-22: each level's build review, placed LAST in its own section
  // Was: lessonConsonantBuild (one lesson, all 56), then consonantBuildLessons (all four in
  // Consonant review), both replaced the same day.
} from './consonantPractice.js' // 2026-11-22, the consonant blocks of the author's order
import {
  singleVowelLessons,
  doubleVowelLessons,
  toneLessons,
  everyVowelToneLessons,
} from './vowelTonePractice.js' // 2026-11-22, blocks 9–11 (vowels → tones → tones on every vowel), Emily's voice
import { wordBuildLessons } from './wordBuildPractice.js' // 2026-11-22, the final block: build real words

const PRON_AUDIO = '/assets/audio/grammar/pronouns/hmong-pronouns-'

// ── Reused option lists for the pick steps ──────────────────────────────────
// From the plan, §4.5 "Vocabulary mini-quizzes". "Him / her / them" and "Mine"
// are the plan's own distractors.
const ENGLISH_OPTIONS = ['I / me', 'You (singular)', 'Him / her / them', 'Mine']
const HMONG_OPTIONS = ['Kuv', 'Koj', 'Lawv', 'Nws']

// ── The topic-level introduction ────────────────────────────────────────────
// The first card the learner ever sees in this module. Shared by all three
// lessons so a learner who starts at Koj still gets it.
const PRONOUNS_CONCEPT = {
  id: 'concept-pronouns',
  type: 'concept',
  title: 'Pronouns',
  body: [
    'Hmong pronouns are one of the most important things you need to learn.',
    'Start with the three singular ones: one person each. Kuv is me, Koj is you, Nws is him or her.',
    'They never change form. Kuv is "I", "me" and "my" all at once.',
  ],
  examples: [
    { hmong: 'Kuv', english: 'I / me', audio: `${PRON_AUDIO}kuv.mp3` },
    { hmong: 'Koj', english: 'you (one person)', audio: `${PRON_AUDIO}koj.mp3` },
    { hmong: 'Nws', english: 'he / she', audio: `${PRON_AUDIO}nws.mp3` },
  ],
}

// ── Lesson A · Kuv ──────────────────────────────────────────────────────────
const lessonKuv = {
  id: 'vp-pron-kuv',
  title: 'Kuv',
  blurb: 'I, me, my. The word you will say most.',
  steps: [
    PRONOUNS_CONCEPT,
    {
      id: 'speak-kuv',
      type: 'speak',
      item: 'pron-kuv',
      hmong: 'Kuv',
      english: 'I / me',
      audio: `${PRON_AUDIO}kuv.mp3`,
      reps: 2, // the plan: speak → hear again → repeat the cycle
      revealEnglish: 'always',
    },
    // The "spice" between speaking steps: a quick, certain right/wrong.
    {
      id: 'pick-kuv-en',
      type: 'pick',
      item: 'pron-kuv',
      prompt: 'Kuv',
      promptLang: 'hmong',
      audio: `${PRON_AUDIO}kuv.mp3`,
      options: ENGLISH_OPTIONS,
      answer: 'I / me',
    },
    {
      id: 'speak-kuv-nyob-zoo',
      type: 'speak',
      item: 'sent-kuv-nyob-zoo',
      hmong: 'Kuv nyob zoo',
      english: 'I am well', // confirm
      audio: '/assets/audio/grammar/conversations/greetings-and-farewells/hmonggreetingsandfarewells-kuv-nyob-zoo.mp3',
      reps: 2,
      revealEnglish: 'after', // the plan: no English until they've said it
    },
    {
      id: 'build-kuv-nyob-zoo',
      type: 'build',
      item: 'sent-kuv-nyob-zoo',
      direction: 'hmong-hmong',
      hmong: 'Kuv nyob zoo',
      english: 'I am well', // confirm
      audio: '/assets/audio/grammar/conversations/greetings-and-farewells/hmonggreetingsandfarewells-kuv-nyob-zoo.mp3',
    },
    {
      id: 'comp-kuv-nyob-zoo',
      type: 'comprehension',
      item: 'sent-kuv-nyob-zoo',
      // prompt: 'I am well',
      // promptLang: 'english',
      hmong: 'Kuv nyob zoo',
      english: 'I am well', // confirm. Shown after Check (2026-11-22), same as this sentence's speak step
      audio: '/assets/audio/grammar/conversations/greetings-and-farewells/hmonggreetingsandfarewells-kuv-nyob-zoo.mp3',



    }
  ],
}

// ── Lesson B · Koj ──────────────────────────────────────────────────────────
const lessonKoj = {
  id: 'vp-pron-koj',
  title: 'Koj',
  blurb: 'You, one person.',
  steps: [
    PRONOUNS_CONCEPT,
    {
      id: 'speak-koj',
      type: 'speak',
      item: 'pron-koj',
      hmong: 'Koj',
      english: 'you (one person)',
      audio: `${PRON_AUDIO}koj.mp3`,
      reps: 2,
      revealEnglish: 'always',
    },
    // The plan's own example: "Koj" → pick the English.
    {
      id: 'pick-koj-en',
      type: 'pick',
      item: 'pron-koj',
      prompt: 'Koj',
      promptLang: 'hmong',
      audio: `${PRON_AUDIO}koj.mp3`,
      options: ENGLISH_OPTIONS,
      answer: 'You (singular)',
    },
    {
      id: 'speak-koj-nyob-licas',
      type: 'speak',
      item: 'sent-koj-nyob-licas',
      hmong: 'Koj nyob licas?',
      english: 'How are you?', // confirm
      audio: '', // not recorded yet
      reps: 2,
      revealEnglish: 'after',
    },
    {
      id: 'build-koj-nyob-licas-hm',
      type: 'build',
      item: 'sent-koj-nyob-licas',
      direction: 'hmong-hmong',
      hmong: 'Koj nyob licas?',
      english: 'How are you?', // confirm
      audio: '',
    },
    {
      id: 'build-koj-nyob-licas-en',
      type: 'build',
      item: 'sent-koj-nyob-licas',
      direction: 'hmong-english',
      hmong: 'Koj nyob licas?',
      english: 'How are you?', // confirm
      audio: '',
    },
    // The plan's mirror quiz: "You" → pick the Hmong.
    {
      id: 'pick-koj-hm',
      type: 'pick',
      item: 'pron-koj',
      prompt: 'You (singular)',
      promptLang: 'english',
      options: HMONG_OPTIONS,
      answer: 'Koj',
    },
  ],
}

// ── Lesson C · Nws ──────────────────────────────────────────────────────────
const lessonNws = {
  id: 'vp-pron-nws',
  title: 'Nws',
  blurb: 'He or she. One word, no gender.',
  steps: [
    PRONOUNS_CONCEPT,
    {
      id: 'speak-nws',
      type: 'speak',
      item: 'pron-nws',
      hmong: 'Nws',
      english: 'he / she',
      audio: `${PRON_AUDIO}nws.mp3`,
      reps: 2,
      revealEnglish: 'always',
    },
    {
      id: 'pick-nws-en',
      type: 'pick',
      item: 'pron-nws',
      prompt: 'Nws',
      promptLang: 'hmong',
      audio: `${PRON_AUDIO}nws.mp3`,
      options: ENGLISH_OPTIONS,
      answer: 'Him / her / them',
    },
    {
      id: 'speak-nws-lom-zem',
      type: 'speak',
      item: 'sent-nws-lom-zem',
      hmong: 'Nws yog ib tus neeg lom zem.',
      english: 'He / she is a fun person.', // confirm
      audio: '', // not recorded yet
      reps: 2,
      revealEnglish: 'after',
    },
    {
      id: 'build-nws-lom-zem-hm',
      type: 'build',
      item: 'sent-nws-lom-zem',
      direction: 'hmong-hmong',
      hmong: 'Nws yog ib tus neeg lom zem.',
      english: 'He / she is a fun person.', // confirm
      audio: '',
    },
    {
      id: 'build-nws-lom-zem-en',
      type: 'build',
      item: 'sent-nws-lom-zem',
      direction: 'english-hmong',
      hmong: 'Nws yog ib tus neeg lom zem.',
      english: 'He / she is a fun person.', // confirm
      audio: '',
    },
    {
      id: 'pick-nws-hm',
      type: 'pick',
      item: 'pron-nws',
      prompt: 'He / she',
      promptLang: 'english',
      options: HMONG_OPTIONS,
      answer: 'Nws',
    },
    // The review at the end of all three: match English to Hmong.
    {
      id: 'match-singular',
      type: 'match',
      pairs: [
        { hmong: 'Kuv', english: 'I / me' },
        { hmong: 'Koj', english: 'you' },
        { hmong: 'Nws', english: 'he / she' },
      ],
    },
    // The plan's closing line. PARKED, not live: the 2026-10-20 compounds
    // ruling joins "phoojywg", and the plan writes "phooj ywg". The author
    // decides the spelling, then uncomment this.
    // {
    //   id: 'speak-phooj-ywg',
    //   type: 'speak',
    //   item: 'sent-phooj-ywg',
    //   hmong: 'Kuv, koj, thiab nws yog phooj ywg!',
    //   english: 'You, he/she and I are friends!',
    //   audio: '',
    //   reps: 1,
    //   revealEnglish: 'after',
    // },
  ],
}

// ── ⚠️ COMBINED LESSON · Kuv + Koj + Nws — 2026-11-22 ───────────────────────
// Author: "combine the path for Kuv, Koj, and Nws, rename is first person pronouns,
// we combine everything together. put in placeholder info, so it comes off as
// complete for now, but I will fix it later, sentences etc, reuse the sentence from
// prior examples."
//
// ONE lesson now, built from the three lessons' own steps (stepOf picks them by id,
// so each step still lives in one place above). Lessons Kuv / Koj / Nws stay defined
// above, unused, so nothing is lost.
//
// ⚠️ PLACEHOLDERS (marked PLACEHOLDER below), so every speak step has a recording and
// the lesson counts as READY for learners (lessonIsReady):
//   • Koj sentence: "Koj puas nyob zoo?" (How are you?), the greetings recording,
//     instead of the author's "Koj nyob licas?" (not recorded yet).
//   • Nws sentence: "Nws yog" (he / she is), the yog-unit recording, instead of the
//     author's "Nws yog ib tus neeg lom zem." (not recorded yet).
// TO PUT THE AUTHOR'S SENTENCES BACK: record them, then swap the two PLACEHOLDER steps
// for stepOf(lessonKoj, 'speak-koj-nyob-licas') and stepOf(lessonNws, 'speak-nws-lom-zem').
const stepOf = (lesson, id) => lesson.steps.find((s) => s.id === id)

// The two placeholder sentences (reused recordings, see the ⚠️ above). Defined once,
// because each is used twice: said (speak) and rebuilt from hearing (comprehension).
const KOJ_SENTENCE = {
  // ⚠️ NOW THE REAL LINE — 2026-11-26 (author: "replace 'How are you' all instances with Koj
  // nyob licas, instead of Koj puas nyob zoo"; "change the text, re-record later"). The audio is
  // BLANK until "Koj nyob licas" is recorded: the old clip says the old phrase. While it's blank,
  // the speak step on it hides the Kuv, Koj, Nws lesson from learners (lessonIsReady).
  // Was: hmong 'Koj puas nyob zoo?' (a placeholder for this line), audio
  //   '/assets/audio/grammar/conversations/greetings-and-farewells/hmonggreetingsandfarewells-koj-puas-nyob-zoo.mp3'
  hmong: 'Koj nyob licas?',
  english: 'How are you?',
  audio: '',
}
const NWS_SENTENCE = {
  // PLACEHOLDER for "Nws yog ib tus neeg lom zem."
  hmong: 'Nws yog',
  english: 'He / she is',
  audio: '/assets/audio/grammar/yog-to-be/hmong-yog-to-be-nws-yog.mp3',
}

// The recorded koj sentences (2026-11-22), each becoming a comprehension step. Hmong and
// English VERBATIM from the file that owns the recording; don't "fix" them here, fix them
// there and copy across. Audio paths are the same strings those files use.
const KOJ_RECORDED = [
  { slug: 'koj-yog', hmong: 'Koj yog', english: 'you are', audio: '/assets/audio/grammar/yog-to-be/hmong-yog-to-be-koj-yog.mp3' }, // speak.js
  { slug: 'koj-nyob-zoo', hmong: 'Koj nyob zoo', english: 'You are well / hello to you', audio: '/assets/audio/lessons/greetings/koj-nyob-zoo.mp3' }, // speakLessons.js
  { slug: 'zoo-siab-ntsib-koj', hmong: 'Zoo siab ntsib koj', english: 'Nice to meet you', audio: '/assets/audio/lessons/greetings/zoo-siab-ntsib-koj.mp3' }, // speakLessons.js
  { slug: 'pom-koj-sai-sai-no', hmong: 'Pom koj sai sai no', english: 'See you soon', audio: '/assets/audio/lessons/farewells/pom-koj-sai-sai-no.mp3' }, // speakLessons.js
  { slug: 'koj-xav-tau-pes-tsawg', hmong: 'Koj xav tau pes tsawg?', english: 'How many do you want?', audio: '/assets/audio/vocabulary/money/hmong-how-much/how-much-koj-xav-tau-pestsawg.mp3' }, // lessons/how-much.js
  { slug: 'koj-puas-muaj-luv-nqi', hmong: 'Koj puas muaj luv nqi?', english: 'Do you have a discount?', audio: '/assets/audio/lessons/price-too-much/koj-puas-muaj-luv-nqi.mp3' }, // speakLessons.js
  { slug: 'koj-puas-ua-pheej-yig-dua-tau', hmong: 'Koj puas ua pheej yig dua tau?', english: 'Could you make it cheaper?', audio: '/assets/audio/lessons/price-too-much/koj-puas-ua-pheej-yig-dua-tau.mp3' }, // speakLessons.js
  { slug: 'koj-puas-txais-tshev', hmong: 'Koj puas txais tshev los yog nyiaj nawb?', english: 'Do you accept check or cash?', audio: '/assets/audio/lessons/price-numbers/koj-puas-txais-tshev-los-yog-nyiaj-nawb.mp3' }, // speakLessons.js
  { slug: 'yog-koj-txo-nqi-kuv-yuav', hmong: 'Yog koj txo nqi, kuv yuav.', english: 'If you lower the price, I will buy it.', audio: '/assets/audio/lessons/price-too-much/yog-koj-txo-nqi-kuv-yuav.mp3' }, // speakLessons.js
]
const comprehensionOf = (s) => ({
  id: `comp-${s.slug}`,
  type: 'comprehension',
  item: `sent-${s.slug}`,
  hmong: s.hmong,
  english: s.english,
  audio: s.audio,
})
// Hear the Hmong, build the English (TranslateStep). Same `item` as the sentence's other
// steps, so misses add up per sentence. `glosses` (optional) overrides a word's meaning.
const translateOf = (s) => ({
  id: `translate-${s.slug}`,
  type: 'build',
  direction: 'hmong-english',
  item: `sent-${s.slug}`,
  hmong: s.hmong,
  english: s.english,
  audio: s.audio,
})

// ── The lesson's introduction — 2026-11-22 (author: "make the introduction block
// which briefly explains everything"). Replaces PRONOUNS_CONCEPT as this lesson's first
// card: what pronouns are, the three words, and what the lesson will ask you to do.
// ⚠️ ENGLISH ONLY, apart from the three words themselves: no new Hmong a fluent
// speaker hasn't checked (the standing rule). PRONOUNS_CONCEPT stays for the old lessons.
const SINGULAR_INTRO = {
  id: 'concept-singular',
  type: 'concept',
  title: 'Kuv, Koj, Nws',
  // Rewritten 2026-11-22 (author: "space this out and bold it … Hmong has three for one
  // person: Kuv is I or me. Koj is you. Nws is he, she, they - the same word for a man or
  // a woman."). The author's wording, each pronoun on its own spaced line, Hmong in bold
  // (**…**, see renderBold in PracticeSteps.jsx).
  // Was line 2: 'Hmong has three for one person. Kuv is I or me. Koj is you. Nws is he or
  // she, the same word for a man or a woman.'
  // EXPANDED 2026-11-22 (author: "use the definition from the original pronoun lesson to
  // expand, these are first person lessons etc"). The added lines are the AUTHOR'S words
  // from src/data/lessons/pronouns.js (the intro "How Hmong pronouns work"): who is
  // speaking / spoken to / talked about, first / second / third person, and the two- and
  // three-or-more pronouns this series builds toward. Copy changes there, copy here.
  body: [
    'In Hmong, pronouns are used to indicate who is speaking, who is being spoken to, or who is being talked about.',
    'They are also used to identify how many people are involved. This lesson starts with one person.',
    '**Hmong has three for one person:**',
    { list: true, text: '**Kuv** is I or me. First person: the person speaking.' },
    { list: true, text: '**Koj** is you. Second person: the one person being spoken to.' },
    { list: true, text: '**Nws** is he, she, they - the same word for a man or a woman. Third person: one person or thing being talked about.' },
    'They never change form: **Kuv** is "I", "me" and "my" all at once.',
    'Later lessons add the pronouns for exactly two people (**wb**, **neb**, **nkawd**) and for three or more (**peb**, **nej**, **lawv**).',
    // + 2026-11-22, the "explain everything" pass (PLACEHOLDER). The author's lines above are untouched.
    '**Why start here:** you\'ll use these three in almost every sentence. They\'re also the first words in the sentences that follow, like **Kuv nyob zoo**.',
    // Was: '… then hear short sentences and build them from word chips. Get one wrong and it comes back at the end.'
    'In this lesson you will hear each word and say it, pick what it means, then hear short sentences and build them from word chips, in Hmong and in English. Tap any Hmong word to see what it means. Get one wrong and it comes back until you get it.',
  ],
  // Was (the spaced version, earlier the same day): line 1 'Pronouns are the short words
  // that stand in for a person: I, you, he, she. You will use them in almost every Hmong
  // sentence.', then the three list lines without the person labels, then the last two.
  examples: [
    { hmong: 'Kuv', english: 'I / me / my', audio: `${PRON_AUDIO}kuv.mp3` },
    { hmong: 'Koj', english: 'you (one person)', audio: `${PRON_AUDIO}koj.mp3` },
    // Was 'he / she'; matches the author's "he, she, they" (2026-11-22).
    { hmong: 'Nws', english: 'he / she / they', audio: `${PRON_AUDIO}nws.mp3` },
  ],
}

// ⚠️ LONGER AND MIXED — 2026-11-22 (author: "make the pronouns vocab a bit longer, add
// comprehension checker for koj, and nws, and mix everything up"). The three words are
// INTERLEAVED now (not all of Kuv, then all of Koj…), so every check has to be read,
// not guessed from what the last screen was about. New steps: comprehension for Koj
// and Nws, and an English → Hmong check for Kuv. 16 steps for learners (+2 admin stubs).
// ── Word meanings IN CONTEXT — 2026-11-22 (author: "nyob, in this context, for 'kuv nyob
// zoo' it needs to have correct context, nyob in this context means state of feeling").
// The dictionary's nyob is "to be located; to live; to stay", which is wrong for a
// greeting. Any step whose sentence has "nyob zoo" gets `glosses.nyob`, which the
// tap-a-word bubble (TranslateStep) and "Words in this sentence" (both sentence steps) show
// instead of the dictionary's sense. The dictionary entry itself is unchanged.
const NYOB_FEELING = 'to be (a state of feeling): how you are'
function withContextGlosses(step) {
  if (!step?.hmong || !/\bnyob zoo\b/i.test(step.hmong)) return step
  return { ...step, glosses: { ...(step.glosses || {}), nyob: NYOB_FEELING } }
}

const lessonSingular = {
  id: 'vp-pron-singular',
  title: 'Kuv, Koj, Nws',
  blurb: 'I, you, and he or she. The three words you will say most.',
  steps: [
    SINGULAR_INTRO,
    // Meet the words, mixed.
    stepOf(lessonKuv, 'speak-kuv'),
    stepOf(lessonKoj, 'speak-koj'),
    stepOf(lessonKuv, 'pick-kuv-en'),
    stepOf(lessonNws, 'speak-nws'),
    stepOf(lessonKoj, 'pick-koj-en'),
    stepOf(lessonNws, 'pick-nws-en'),
    // Sentences: said, then rebuilt from hearing, with word checks in between.
    stepOf(lessonKuv, 'speak-kuv-nyob-zoo'),
    stepOf(lessonKuv, 'comp-kuv-nyob-zoo'),
    stepOf(lessonKoj, 'pick-koj-hm'),
    {
      id: 'speak-koj-puas-nyob-zoo',
      type: 'speak',
      item: 'sent-koj-puas-nyob-zoo',
      ...KOJ_SENTENCE,
      reps: 2,
      revealEnglish: 'after',
    },
    stepOf(lessonNws, 'pick-nws-hm'),
    {
      // NEW: hear the Koj sentence, build it from chips.
      id: 'comp-koj-puas-nyob-zoo',
      type: 'comprehension',
      item: 'sent-koj-puas-nyob-zoo',
      hmong: KOJ_SENTENCE.hmong,
      english: KOJ_SENTENCE.english, // shown after Check (2026-11-22)
      audio: KOJ_SENTENCE.audio,
    },
    {
      id: 'speak-nws-yog',
      type: 'speak',
      item: 'sent-nws-yog',
      ...NWS_SENTENCE,
      reps: 2,
      revealEnglish: 'after',
    },
    {
      // NEW: the mirror check for Kuv (English → Hmong), like Koj's and Nws's.
      id: 'pick-kuv-hm',
      type: 'pick',
      item: 'pron-kuv',
      prompt: 'I / me',
      promptLang: 'english',
      options: HMONG_OPTIONS,
      answer: 'Kuv',
    },
    {
      // NEW: hear the Nws sentence, build it from chips.
      id: 'comp-nws-yog',
      type: 'comprehension',
      item: 'sent-nws-yog',
      hmong: NWS_SENTENCE.hmong,
      english: NWS_SENTENCE.english, // shown after Check (2026-11-22)
      audio: NWS_SENTENCE.audio,
    },
    // ── Every other RECORDED sentence with koj or nws, as hear-and-build checks —
    // 2026-11-22 (author: "add comprehension for any sentences recorded that have nws,
    // or koj, like how we did with Kuv nyob zoo"). Wording copied verbatim from the data
    // that owns each recording (speak.js, speakLessons.js, lessons/how-much.js). NWS:
    // "Nws yog" (above) is the only recorded nws sentence; the rest have audio: ''.
    // Interleaved with the closing checks so they don't arrive as one block.
    ...KOJ_RECORDED.slice(0, 3).map(comprehensionOf),
    {
      // PLACEHOLDER match (2026-11-22): the pairs this lesson taught, words + short sentences.
      id: 'match-singular-review',
      type: 'match',
      pairs: [
        { hmong: 'Kuv', english: 'I / me' },
        { hmong: 'Koj', english: 'you' },
        { hmong: 'Nws', english: 'he / she' },
        { hmong: 'Koj yog', english: 'you are' },
        { hmong: 'Nws yog', english: 'he / she is' },
      ],
    },
    // ── HEAR THE HMONG, BUILD THE ENGLISH — 2026-11-22 (author: "hear the Hmong rebuild
    // in english … tapping on sentence gives brief definition of single word, for
    // example, tapping on kuv = me / i"). `build` + direction 'hmong-english' renders
    // TranslateStep. Recorded sentences whose English makes clean chips (no slashes);
    // English copied from the owning data. Interleaved with the remaining koj checks.
    translateOf({ slug: 'kuv-nyob-zoo', hmong: 'Kuv nyob zoo', english: 'I am well', audio: '/assets/audio/grammar/conversations/greetings-and-farewells/hmonggreetingsandfarewells-kuv-nyob-zoo.mp3' }), // english: confirm (see lessonKuv)
    KOJ_RECORDED[3] && comprehensionOf(KOJ_RECORDED[3]),
    translateOf({ slug: 'koj-puas-nyob-zoo', ...KOJ_SENTENCE }),
    KOJ_RECORDED[4] && comprehensionOf(KOJ_RECORDED[4]),
    translateOf(KOJ_RECORDED[2]), // Zoo siab ntsib koj / Nice to meet you
    ...KOJ_RECORDED.slice(5, 7).map(comprehensionOf),
    translateOf(KOJ_RECORDED[3]), // Pom koj sai sai no / See you soon
    KOJ_RECORDED[7] && comprehensionOf(KOJ_RECORDED[7]),
    translateOf(KOJ_RECORDED[5]), // Koj puas muaj luv nqi? / Do you have a discount?
    KOJ_RECORDED[8] && comprehensionOf(KOJ_RECORDED[8]),
    // Was (before the translate steps went in): ...KOJ_RECORDED.slice(3).map(comprehensionOf),
    // Still unbuilt (admins only until it exists): the sentence build.
    stepOf(lessonKuv, 'build-kuv-nyob-zoo'),
    // Was: stepOf(lessonNws, 'match-singular'), the 3-pair stub. Replaced by the 5-pair
    // match above, now that match is a real step type.
  ].filter(Boolean) // a renamed id upstream drops a step instead of crashing
    .map(withContextGlosses), // nyob = state of feeling in "nyob zoo" sentences (2026-11-22)
}
// Was (first combined order, 2026-11-22): PRONOUNS_CONCEPT, then Kuv speak+pick, Koj
// speak+pick, Nws speak+pick, the three sentences in order, Koj/Nws English→Hmong, stubs.

// ── DUAL + PLURAL PRONOUNS — 2026-11-22 (author: "add in the lessons for second, and third
// person pronouns", confirmed as the Dual and Plural blocks of the course order).
//
// ⚠️ WORD-LEVEL ONLY, ON PURPOSE. No recorded SENTENCE in the app uses wb, neb, nkawd, peb,
// nej or lawv (the vocabulary example sentences are mostly `source: 'ai'` and none has
// audio), and no new unverified Hmong goes in. So: intro → hear + say → meaning checks both
// ways → a match. Add sentence steps (comprehensionOf / translateOf) once some are recorded.
//
// ⚠️ NKAWD HAS NO RECORDING (vocabulary.js audioFile: null). It gets NO speak step: a speak
// step without audio makes lessonIsReady() false and hides the whole lesson from learners.
// It is still taught in the intro and the pick / match checks (they need no audio).
// When nkawd.mp3 exists: add `NKAWD_AUDIO` below and a speakPron('nkawd', …) step.
//
// The intro wording is the AUTHOR'S, from src/data/lessons/pronouns.js ("How Hmong pronouns
// work": the nine pronouns, their notes, and "Understanding the difference"). The English
// glosses are that lesson's too.
const speakPron = (word, english, audio) => ({
  id: `speak-${word}`,
  type: 'speak',
  item: `pron-${word}`,
  hmong: word[0].toUpperCase() + word.slice(1),
  english,
  audio,
  reps: 2,
  revealEnglish: 'always',
})
const pickMeaning = (word, english, options, audio = '') => ({
  id: `pick-${word}-en`,
  type: 'pick',
  item: `pron-${word}`,
  prompt: word[0].toUpperCase() + word.slice(1),
  promptLang: 'hmong',
  audio,
  options,
  answer: english,
})
const pickHmong = (word, english, options) => ({
  id: `pick-${word}-hm`,
  type: 'pick',
  item: `pron-${word}`,
  prompt: english,
  promptLang: 'english',
  options,
  answer: word[0].toUpperCase() + word.slice(1),
})

const DUAL_EN = ['we two, us two', 'you two', 'they two, the two of them', 'we, us (three or more)']
const lessonDual = {
  id: 'vp-pron-dual',
  title: 'Wb, Neb, Nkawd',
  blurb: 'We two, you two, they two. Pronouns for exactly two people.',
  steps: [
    {
      id: 'concept-dual',
      type: 'concept',
      title: 'Exactly two people',
      body: [
        'In English, we use "we" whether we are talking about two people or a group of two or more people in general.',
        'In Hmong, you need to pay attention to how many people are included.',
        '**Hmong has three for exactly two people:**',
        { list: true, text: '**Wb** is we two, us two. First person: the speaker and exactly one other person.' },
        { list: true, text: '**Neb** is you two. Second person: the two people being spoken to.' },
        { list: true, text: '**Nkawd** is they two, the two of them. Third person: two people being talked about.' },
        '**Wb** and **neb** both refer to EXACTLY two people, but **wb** includes the speaker, while **neb** refers to the two people being spoken to.',
        // + 2026-11-22, the "explain everything" pass (PLACEHOLDER). The author's lines above are untouched.
        '**How to choose:** ask two questions. **How many?** Exactly two. **Who\'s included?** Me and one other (**wb**), the two I\'m talking to (**neb**), or two other people (**nkawd**).',
        'English has no words like these, so the trap is reaching for the one-person word out of habit. "We" for two people is **wb**, not **kuv**.',
        // Was: 'In this lesson you will hear each word and say it, then pick what it means. Get one wrong and it comes back at the end.'
        'In this lesson you will hear each word and say it, then pick what it means, then match them with the one-person words. Get one wrong and it comes back until you get it.',
      ],
      examples: [
        { hmong: 'Wb', english: 'we two, us two', audio: `${PRON_AUDIO}wb.mp3` },
        { hmong: 'Neb', english: 'you two', audio: `${PRON_AUDIO}neb.mp3` },
        { hmong: 'Nkawd', english: 'they two, the two of them', audio: '' }, // not recorded yet
      ],
    },
    speakPron('wb', 'we two, us two', `${PRON_AUDIO}wb.mp3`),
    pickMeaning('wb', 'we two, us two', DUAL_EN, `${PRON_AUDIO}wb.mp3`),
    speakPron('neb', 'you two', `${PRON_AUDIO}neb.mp3`),
    pickMeaning('nkawd', 'they two, the two of them', DUAL_EN),
    pickMeaning('neb', 'you two', DUAL_EN, `${PRON_AUDIO}neb.mp3`),
    // English → Hmong, each against its one-person and three-or-more partners.
    pickHmong('neb', 'you two', ['Koj', 'Neb', 'Nej', 'Wb']),
    pickHmong('wb', 'we two, us two', ['Kuv', 'Wb', 'Peb', 'Neb']),
    pickHmong('nkawd', 'they two, the two of them', ['Nws', 'Nkawd', 'Lawv', 'Neb']),
    {
      id: 'match-dual',
      type: 'match',
      pairs: [
        { hmong: 'Kuv', english: 'I / me' },
        { hmong: 'Wb', english: 'we two' },
        { hmong: 'Koj', english: 'you' },
        { hmong: 'Neb', english: 'you two' },
        { hmong: 'Nws', english: 'he / she' },
        { hmong: 'Nkawd', english: 'they two' },
      ],
    },
  ],
}

const PLURAL_EN = ['we, us', 'you all', 'they, them', 'we two, us two']
const lessonPlural = {
  id: 'vp-pron-plural',
  title: 'Peb, Nej, Lawv',
  blurb: 'We, you all, they. Pronouns for three or more people.',
  steps: [
    {
      id: 'concept-plural',
      type: 'concept',
      title: 'Three or more',
      body: [
        '**Hmong has three for three or more people:**',
        { list: true, text: '**Peb** is we, us. First person: three or more people, including the speaker.' },
        { list: true, text: '**Nej** is you all. Second person: three or more people being spoken to.' },
        { list: true, text: '**Lawv** is they, them. Third person: three or more people being talked about.' },
        'That completes all nine. The easiest way to learn them is to think about who is speaking, who they are speaking to, and who they are talking about:',
        { list: true, text: '**First person:** Kuv (one), Wb (two), Peb (three or more)' },
        { list: true, text: '**Second person:** Koj (one), Neb (two), Nej (three or more)' },
        { list: true, text: '**Third person:** Nws (one), Nkawd (two), Lawv (three or more)' },
        'Remember that the number of people matters, but so does their role in the conversation.',
        // + 2026-11-22, the "explain everything" pass (PLACEHOLDER). The author's lines above are untouched.
        '**Two questions pick the word every time:** who is it (me / you / them), and how many (one, two, three or more)? Find the row, then the column.',
        'In this lesson you will hear each word and say it, pick what it means both ways, then match the two-person words against the three-or-more words. Anything you miss comes back until you get it.',
      ],
      examples: [
        { hmong: 'Peb', english: 'we, us', audio: `${PRON_AUDIO}peb.mp3` },
        { hmong: 'Nej', english: 'you all', audio: `${PRON_AUDIO}nej.mp3` },
        { hmong: 'Lawv', english: 'they, them', audio: `${PRON_AUDIO}lawv.mp3` },
      ],
    },
    speakPron('peb', 'we, us', `${PRON_AUDIO}peb.mp3`),
    pickMeaning('peb', 'we, us', PLURAL_EN, `${PRON_AUDIO}peb.mp3`),
    speakPron('nej', 'you all', `${PRON_AUDIO}nej.mp3`),
    speakPron('lawv', 'they, them', `${PRON_AUDIO}lawv.mp3`),
    pickMeaning('nej', 'you all', PLURAL_EN, `${PRON_AUDIO}nej.mp3`),
    pickMeaning('lawv', 'they, them', PLURAL_EN, `${PRON_AUDIO}lawv.mp3`),
    // English → Hmong across all three numbers.
    pickHmong('lawv', 'they, them', ['Nws', 'Nkawd', 'Lawv', 'Nej']),
    pickHmong('peb', 'we, us', ['Kuv', 'Wb', 'Peb', 'Nej']),
    pickHmong('nej', 'you all', ['Koj', 'Neb', 'Nej', 'Peb']),
    {
      id: 'match-plural',
      type: 'match',
      pairs: [
        { hmong: 'Wb', english: 'we two' },
        { hmong: 'Peb', english: 'we, three or more' },
        { hmong: 'Neb', english: 'you two' },
        { hmong: 'Nej', english: 'you all' },
        { hmong: 'Nkawd', english: 'they two' },
        { hmong: 'Lawv', english: 'they, three or more' },
      ],
    },
  ],
}

// ── Topics ──────────────────────────────────────────────────────────────────
// `free: true` = no Pro lock. Pronouns are in path unit 2 (u-pronouns), inside
// the free first seven units, so the topic is free. Anything new is Pro unless
// the author says otherwise.
// ⚠️ PRONOUNS + CONSONANTS IN ONE TOPIC — 2026-11-22 (author's order: singular pronouns,
// single consonants, dual pronouns, double consonants, plural pronouns, triple, quadruple,
// consonant review, then vowels → tones → tones with vowels → reading → yog). The full
// table is at the top of src/data/consonantPractice.js. One topic so the order holds: the
// Home card and the topic screen both walk the sections top to bottom.
// The id stays 'pronouns' so no link or route changes; only the title and blurb moved.
// Free: the alphabet is in the free tier (memory: "Free = first seven units", alphabet).
// Was: title: 'Pronouns', blurb: 'Kuv, koj, nws. Who is talking, and to whom.'
export const practiceTopics = [
  {
    id: 'pronouns',
    title: 'Foundations',
    emoji: '🙋',
    blurb: 'Pronouns and the Hmong consonants, a few at a time, in the order you need them.',
    free: true,
    sections: [
      // Each section grows later: First person gets Wb and Peb, Second gets
      // Neb and Nej, Third gets Lawv. Add a lesson object to `lessons`.
      // ⚠️ ONE SECTION, ONE LESSON — 2026-11-22 (author: "combine … rename is first
      // person pronouns"). Was three sections, one lesson each:
      // { id: 'first', title: 'First person', blurb: 'Me, and the groups I am part of.', lessons: [lessonKuv] },
      // { id: 'second', title: 'Second person', blurb: 'The person you are talking to.', lessons: [lessonKoj] },
      // { id: 'third', title: 'Third person', blurb: 'Someone else.', lessons: [lessonNws] },
      // 1 · Renamed 2026-11-22 to the author's table name. Was: title: 'First person pronouns'
      { id: 'first', title: 'Singular pronouns', blurb: 'Kuv, koj, nws: me, you, and him or her.', lessons: [lessonSingular] },
      // 2
      // Each consonant section ENDS with its own build review — 2026-11-22 (author: "the
      // consonant review for the specific consonant amounts will be within each consonant
      // table, double review → in double as the final"). Was: lessons: singleConsonantLessons (etc.)
      { id: 'cons-single', title: 'Single consonants', blurb: 'One letter, one sound.', lessons: [...singleConsonantLessons, consonantBuildFor.single] },
      // 3 · Built 2026-11-22. nkawd has no recording, so it has no speak step (see lessonDual).
      { id: 'dual', title: 'Dual pronouns', blurb: 'Wb, neb, nkawd: exactly two people.', lessons: [lessonDual] },
      // 4
      { id: 'cons-double', title: 'Double consonants', blurb: 'Two letters, one sound.', lessons: [...doubleConsonantLessons, consonantBuildFor.double] },
      // 5 · Built 2026-11-22 (lessonPlural).
      { id: 'plural', title: 'Plural pronouns', blurb: 'Peb, nej, lawv: three or more people.', lessons: [lessonPlural] },
      // 6
      { id: 'cons-triple', title: 'Triple consonants', blurb: 'Three letters, one sound.', lessons: [...tripleConsonantLessons, consonantBuildFor.triple] },
      // 7
      { id: 'cons-quad', title: 'Quadruple consonants', blurb: 'Four letters, one sound.', lessons: [...quadConsonantLessons, consonantBuildFor.quadruple] },
      // 8
      // 2026-11-22: two listening parts (every consonant) + the scrambled-letters final.
      // Was: lessons: [lessonConsonantReview] (one 19-question lesson)
      // Later the same day: the build review is one lesson PER LEVEL (single, double, triple, quadruple).
      // Was: lessons: [lessonConsonantReview, lessonConsonantReview2, lessonConsonantBuild]
      // The build reviews moved into their own sections (above). Was:
      // lessons: [lessonConsonantReview, lessonConsonantReview2, ...consonantBuildLessons]
      // + the ★ final review, everything mixed (2026-11-25). Was: [lessonConsonantReview, lessonConsonantReview2]
      { id: 'cons-review', title: 'Consonant review', blurb: 'Every consonant: two listening checkpoints, then a final review of everything.', lessons: [lessonConsonantReview, lessonConsonantReview2, lessonConsonantFinal] },
      // 9–11 · Built 2026-11-22 (src/data/vowelTonePractice.js, Emily's voice). The author's
      // plan: vowels with no tones first, then the tones on one vowel (a few at a time, each
      // mixed with the ones already learned), then tones on every vowel.
      { id: 'vowels-single', title: 'Single vowels', blurb: 'One letter, one sound. Said with no tone yet.', lessons: singleVowelLessons },
      { id: 'vowels-double', title: 'Double vowels', blurb: 'Two letters, one sound.', lessons: doubleVowelLessons },
      { id: 'tones', title: 'Tones', blurb: 'All eight tones, learned on one vowel, a few at a time.', lessons: toneLessons },
      { id: 'tones-vowels', title: 'Tones on every vowel', blurb: 'The same eight tones on every vowel, then build the syllables.', lessons: everyVowelToneLessons },
      // 11b · Build real words — built 2026-11-22 (src/data/wordBuildPractice.js). The author's
      // "final foundational": recorded words built from consonant + vowel + tone pieces, one
      // part per consonant length (1, 2, 3, 4 letters). Was: "Combined reading … NOT BUILT YET".
      { id: 'build-words', title: 'Build real words', blurb: 'Consonant + vowel + tone, put together into real words.', lessons: wordBuildLessons },
      // 12 · Yog and descriptions.                       NOT BUILT YET
    ],
  },
]

// ── Lookups ─────────────────────────────────────────────────────────────────
// Screens use these instead of digging through the nesting themselves.

export function getPracticeTopic(topicId) {
  return practiceTopics.find((t) => t.id === topicId) || null
}

/** Every lesson in a topic, in path order, flattened out of its sections. */
export function topicLessons(topic) {
  return (topic?.sections || []).flatMap((s) => s.lessons)
}

/**
 * Find a lesson anywhere, plus the topic it belongs to (the route needs the
 * topic for its breadcrumb and its free/Pro rule) and the lesson after it.
 */
export function getPracticeLesson(lessonId) {
  for (const topic of practiceTopics) {
    const lessons = topicLessons(topic)
    const i = lessons.findIndex((l) => l.id === lessonId)
    if (i !== -1) return { lesson: lessons[i], topic, next: lessons[i + 1] || null }
  }
  return null
}

/**
 * Is this lesson ready for learners? Every SPEAK step needs a native recording:
 * a speaking lesson with nothing to imitate is the same "room with no floor"
 * the Conversations lessons hide (see app/(tabs)/speak.jsx). Derived from the
 * audio, not a hand-set flag, so recording the clip is what releases it.
 * Admins see unready lessons, marked, so they can walk them.
 */
export function lessonIsReady(lesson) {
  return (lesson?.steps || []).filter((s) => s.type === 'speak').every((s) => Boolean(s.audio))
}

/**
 * The key a step is saved under in ProgressContext's completedSteps.
 * Prefixed with the lesson id because step ids only need to be unique inside
 * their lesson (all three lessons share 'concept-pronouns').
 */
export function practiceStepKey(lessonId, stepId) {
  return `${lessonId}:${stepId}`
}
