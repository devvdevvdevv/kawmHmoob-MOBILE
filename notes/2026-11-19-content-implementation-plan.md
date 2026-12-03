# KawmHmoob content implementation plan (2026-11-19)

The author's master plan for the app's content, pasted in on 2026-11-19. This is
the **north star for every major content implementation** — read it before
building or restructuring a module (Learn, Speak, Words, Reference) or a feature
(Notebook, Dictionary, Scan, Games, Translator).

The plan below is the author's, kept as written in substance; only the
formatting is tidied. Hmong in it is author-written and deliberate — import it
verbatim (see the "Notes for Claude" section at the end for the few things worth
asking about rather than silently changing).

---

## 1. What the app is

KawmHmoob teaches users to **read, write, speak, and comprehend** Hmong. It is
also a **comprehensive library** of Hmong language resources: users can look up
and learn about Hmong words. It ships as both a **web app** and a **mobile app**.

## 2. Main content sections

| Module | Purpose |
|---|---|
| **Learn** | Hmong grammar concepts and structure |
| **Speak** | Pronunciation and comprehension for speaking |
| **Words** | Vocabulary building, with **Reading** and **Writing** sub-modules |
| **Reference** | The alphabet and related foundational material |

## 3. Additional features

- **Notebook** — personal notebook; users save any word for later review.
- **Dictionary** — covers nearly every Hmong word in the app. Each entry explains
  the word, its usage, and pronunciation.
- **Documentation Scan** — *paid*. OCR that converts written English text into
  Hmong, and vice versa.
- **Games** — interactive mobile games teaching Hmong culture, history,
  community, and language:
  - Hmong Exodus
  - Hmong Wordle
- **Translator** — interactive Hmong ↔ English translator; meant to be far more
  accurate than general AI models and Google Translate. AI-powered and
  interactive so users can identify new words. TTS and STT come later, **English
  first**.

---

## 4. Speak module

Modelled on the **Natulang** approach. Lessons are organised conversational
material built around real-life scenarios, so users use Hmong accurately and
build comprehension for everyday situations.

There are **two** Speak modules: **Conversational** and **Vocabulary**.

### 4.1 Conversational Speak — principles

- Speak short, real-life phrases and sentences aloud, as if in a conversation.
- Progressive sentence-building.
- Immediate speech-recognition feedback.
- Spaced repetition.
- **≥ 20 lessons** for the initial release.
- Each lesson **≤ 10–15 minutes**.
- Each lesson introduces **5–15 new words** plus relevant sentences/phrases.
- Course progresses beginner → intermediate → full conversational/comprehension.
- **Immersion-style acquisition is essential.**
- Ordered by conversational pragmatism first, then by conversational/grammatical
  concept. E.g. Greetings, Everyday phrases → Questions, Asking about places…

### 4.2 Conversational Speak — lesson flow

1. Listen to a phrase spoken by a native speaker.
2. The phrase is broken down word by word, then shown as a full sentence. **Not
   every word is highlighted** — only new words or words with specific emphasis.
3. User records their own voice imitating the native speaker.
4. Pronunciation is rated via speech recognition. For now the method is simply:
   replicate the native speaker as well as you can.
5. User is prompted to produce phrases/sentences in the target category.
6. New words/phrases are quickly combined with previously learned material, or
   expanded into longer/more complex sentences.
7. Correct → advance. Incorrect → corrections, repetitions, or hints (hints when
   added).
8. Lessons are thematic and practical, mirroring everyday use.
9. Each lesson **ends with a short dialogue** reusing the new material (mini-test
   + practice conversation).

**Detailed per-lesson structure**

1. Introduce the phrase (what it encapsulates / situational context).
2. Introduce individual words (English vs. Hmong + definition).
3. User practises saying the word.
4. Introduce more words with the same pattern.
5. Combine words into a phrase.
6. Continue the logic to build full sentences.
7. Repeat the pattern throughout the lesson.

### 4.3 Speech-recognition considerations

Hmong is a **low-resource language for ASR**. Accuracy will vary, especially on
tones and non-native speech. The system must have graceful fallbacks so technical
limits never frustrate users:

- "Try again"
- Phonetic hints
- Self-assessment on harder items
- Skip, or mark for later review

### 4.4 Vocabulary Speak — concept

Same goal as Conversational (pronunciation + comprehension) but centred on
**individual words within dedicated vocab sets** (e.g. Verbs, Nouns,
Classifiers). Shorter; may be paired with text-based vocab.

Presentation is **Duolingo-like**:

- **Stage** — a broad stage of progression covering a range of vocabulary,
  grammar, and proficiency goals.
- **Unit** — a smaller learning goal (e.g. handling one kind of conversation),
  with the vocab and grammar it needs, defined by a **vocab set** (distinct from
  conversational sets).
- **Lesson group** — lessons along the path; new material and practice are
  interspersed.
- **Lesson** — a short, bite-sized, easily resumable session of several
  exercises.
- **Exercise** — one task: identify words, complete a sentence, translate, listen
  (comprehend), speak (pronounce), or write.

Rules:

- A dedicated **point A → point B**.
- Emphasis on **tones, meaning, and comprehension**.
- **One circle ≠ one lesson**, and not every lesson introduces new material. The
  path deliberately mixes learning with practice.
- Introduce vocab **one chunk at a time**, not all at once.
- Target **5–7 new words** per chunk.

What a Vocabulary Speak lesson actually teaches is a combination of:

- **Vocabulary** — the words/phrases needed.
- **Grammar** — how they change or fit together.
- **A communicative purpose** — what you can do with them (request something,
  ask a question…).

Build from **communication goals + vocab sets + grammatical concepts**, combined
into teachable sequences. E.g. a shopping topic introduces shopping vocab
alongside "I want" and the placement of colour words/adjectives.

In short: **a more interactive, visual, game-like version of Paths** that relies
on speaking, pronunciation, and interaction instead of reading, broken into
smaller chunks. Unlike Paths (grammar concept + broad explanation), the
underlying lesson is not "learn these nouns" but *"learn to use these nouns in
this sentence pattern for this purpose, how to say them, and comprehend them"* —
spoken repetition + vocab matching + gamification for fun and retention.

**Sequencing:** track which words and structures have already appeared; use that
familiar material to introduce the next small addition. **A new word appears in a
sentence whose other parts are already understandable.**

**Progression:** recognising with help → producing with less help. Recognising a
new word → typing it yourself; word banks and short phrases → more independent
writing.

**Exercise ladder** (similar to Conversational):

1. **Recognition** — identify a word or meaning from options.
2. **Connecting form and meaning.**
3. **Pronunciation & speaking** — hear the word, then the user says it.
4. **Guided construction** — how the words are used in a sentence.
5. **Comprehension** — spoken sentences; user then lists what they heard.
6. **Compare words to meanings** — 4 learned words matched to meanings,
   Duolingo-style.

**Completing a lesson is not the end of that material.** The path brings concepts
back via spaced repetition, with review lessons mixed among new-content lessons.
Personalised practice considers what is due for review and the mistakes the
learner has made.

### 4.5 First Vocabulary Speak lesson to build — Singular Pronouns (Kuv, Koj, Nws)

Chosen because a pronouns placeholder already exists.

**Learning sequence:** Introduction → Pronoun practice → Sentence practice →
Listening comprehension → Quizzes → Review

**Core design priority:** speaking and pronunciation stay the main focus
throughout. Listening, matching, translation, and sentence-building *support*
that focus, never replace it.

#### 1. Introduction

Short written explanation of singular pronouns, then an introduction to **Kuv**,
**Koj**, **Nws**, with examples showing each in a sentence.

#### 2. Guided pronoun + sentence practice

Same pattern for each pronoun: hear it → say it → practise it in a sentence →
check comprehension.

**Lesson A — Kuv**
- Pronunciation: play "Kuv" → learner says it → hear it again → repeat the cycle.
- Sentence: **"Kuv nyob zoo"** — shown *without* English → play → learner
  repeats → replay → **reveal English translation** → repeat the cycle.
- Listening: play a sentence → learner rebuilds it from a word bank.

**Lesson B — Koj**
- Pronunciation: play "Koj" → say → replay → repeat.
- Sentence: **"Koj nyob licas?"** → play → repeat → replay → as needed.
- Listening: play a Hmong sentence → rebuild it in Hmong from a word bank → then
  a **Hmong → English** sentence builder.

**Lesson C — Nws**
- Pronunciation: play "Nws" → say → replay → repeat.
- Sentence: **"Nws yog ib tus neeg lom zem."** → play → repeat → replay → as
  needed.
- Listening: play a Hmong sentence → rebuild from a word bank → then an
  **English → Hmong** sentence builder.

Closing sentence from the author's draft that ties all three together:
**"Kuv, koj, thiab nws yog phooj ywg!"**

#### 3. Vocabulary mini-quizzes (both directions)

- **Hmong → English** — prompt "Koj"; choices: I / me · You (singular) ·
  Him / her / them · Mine.
- **English → Hmong** — prompt "You (singular)"; choices: Kuv · Koj · Lawv · Nws.
- **Matching** — match English pronouns to Hmong.

#### 4. Sentence-building assessment (listening-based)

- Hear Hmong → rebuild in Hmong.
- Hear Hmong → build the English translation.
- Hear English → build the Hmong translation.

These bring together all pronouns and patterns from the module.

#### 5. Feedback and failure handling

- On a wrong sentence: show the learner's sentence and the correct one side by
  side.
- Every word is **tappable for its dictionary definition**, reusing the existing
  dictionary interaction — available **even when the answer is correct**.
- Failing a quiz or sentence-building assessment **fails that assessment**.
- **Open:** passing threshold and retry requirements are not yet defined.

#### 6. Progress

Progress for this path is tracked.

---

## 5. Words module

- Currently "over 500 words" (author's figure) grouped by context (family,
  nouns, classifiers…).
- **Goal: ~1,500 new words total.**

### 5.1 Reading

Articles and short stories, followed by comprehension quizzes. Any word in the
text is tappable for its definition and can be **saved straight to the
Notebook**.

### 5.2 Writing

Teaches writing Hmong sentences properly. Tied closely to **Learn**: every new
grammar concept gets a matching writing exercise (especially for sentence
structure). Eventually, assignments where users build sentences with the words
themselves.

Goals:
- **≥ 10 lessons** on grammar topics: sentence structure, adjectives, nouns,
  discourse particles, *yog*.
- Generic, randomised sentence-writing practice so users can articulate their
  own ideas.

### 5.3 Learn ↔ Speak / Writing integration

Grammar introduced in Learn is **deliberately recycled** in the matching Speak
lessons and Writing exercises — a reinforcement loop between conscious grammar
study, spoken production, and written output.

---

## 6. Dictionary

For **every** new word added to the app:

- a full dictionary entry,
- a definition,
- an explanation of its use,
- an example sentence,
- audio pronunciation (accounting for dialect, tone, and user age preference
  where applicable).

## 7. Dialect & pronunciation policy

Hmong has notable dialect differences (mainly White Hmong vs. Green/Mong Leng,
plus tone/pronunciation variation). An explicit policy is set early:

- Primary audio and examples follow **one consistent default dialect** — *to be
  decided*.
- Users can pick a preferred dialect where feasible.
- Speech recognition / pronunciation feedback allows reasonable variation where
  possible.

## 8. Assessment & progression

- Simple **mastery thresholds** within lessons and modules.
- **Spaced repetition across modules**, not only inside a lesson.
- Light **placement / check-in quizzes** so the app can suggest what to study
  next.
- Progress indicators showing beginner → intermediate → conversational.

## 9. Content quality pipeline

One process for all new content:

1. Native-speaker audio for all target phrases and dictionary entries.
2. Natural example sentences.
3. Difficulty levelling of vocab and lessons.
4. Structured review and editing before release.

Applies to the ~1,500-word expansion, 20+ Speak lessons, Reading, Writing, and
Dictionary entries.

## 10. Roadmap

**Phase 1 — Core foundation**
- Expand core vocabulary significantly.
- Solid Dictionary coverage for existing and new words.
- First **10 Speak lessons** with the full speech-recognition flow and fallbacks.

**Phase 2 — Comprehension & expansion**
- Launch **Reading** (stories/articles + quizzes + tappable definitions).
- Finish Speak lessons up to the initial **20**.

**Phase 3 — Production & depth**
- Launch **Writing** (grammar-linked lessons + randomised practice).
- Deepen **Learn** and strengthen cross-module recycling.

Strong usable core first, depth layered on after.

---

## Notes for Claude (not part of the author's plan)

- **Current focus (2026-11-19): the Vocabulary Speak module (§4.4–4.5)**,
  starting with the Singular Pronouns lesson. Other modules wait.

Things to keep in mind when implementing from this plan. **Ask, don't silently
change** — the author's Hmong is deliberate.

- **Word count is out of date.** The plan says "over 500 words"; the
  2026-11-11 inventory ([2026-11-11-content-inventory-and-draft-review-pipeline.md](2026-11-11-content-inventory-and-draft-review-pipeline.md))
  measured **2,091 words** and 21 Speak lessons (6 ready). Treat "~1,500 new
  words" as the author's growth goal, but check the real numbers before planning.
- **"phooj ywg" spacing.** The closing sentence writes *phooj ywg*; the
  2026-10-20 compounds ruling joins it as **phoojywg**. Ask before importing.
- **Placeholder exists.** The pronoun lesson builds on the existing `u-pronouns`
  unit / Speak placeholder — extend it, don't fork a parallel one.
- **Reuse, don't rebuild:** the tap-a-word dictionary sheet, the sentence
  builder (with `DECOY_WORDS` for confusable word-bank chips), the Android PCM
  scoring path (`@siteed/audio-studio`, load-bearing), and the "can't speak now"
  fallback from 2026-11-14.
- **Free tier.** Only path units 1–7 + their sets, the tones, 2 stories, and the
  alphabet are free; anything new is Pro unless the author says otherwise.
- **Unreviewed content stays admin-only** (gate card *and* route).
- **Open decisions owned by the author:** pass threshold + retry rules, default
  dialect, and whether the Vocabulary Speak path lives inside Speak or alongside
  Paths.
