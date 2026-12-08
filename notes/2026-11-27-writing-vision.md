# Writing: the long-term vision (2026-11-27)

These are the author's own notes on where writing in the app is going, organised here for reference. **Nothing in this note is built yet** unless it is marked ✅.

**The core principle**, in the author's words:

> Learners should spend the majority of their time producing written, structured content under
> guidance, receiving feedback, applying that feedback on grammar, structure or clarity, and then
> revising and improving. Recognition and explanation support production.

**Who it's for:** everyone from elementary to post-college, from absolute beginner to expert linguist. There are three bands: **Beginner · Intermediate · Advanced**.

---

## 1. Introduction: teaching the structure

- **Interactive structure practice** ✅. Fill in the blank and rearranging words to build a sentence. This is the sentence builder.
- **A concept or rule shown with the exercise.** It is shown so the learner can memorise and understand it. What appears depends on how the learner got into the builder or writing exercise: from a path unit, Build by grammar, a drill, and so on.
- **Explicit teaching of dedicated sentence structures:** statements, questions and transformations (e.g. a statement turned into a question, or into the negative).
- **Small to large.** Smaller concepts come first, then larger ones. Practise short sentences, then combine them into longer, more sophisticated ones.
- **High-frequency first:** basic sentences, then yog, hu ua, adjectives, verbs and other common structures, then expand.
- **Eventually, freestyle writing.**

## 2. Feedback inside the builder (the current focus)

- **Grammar in context.** A grammar point is introduced with the sentence it applies to, so it's always the relevant point for the relevant sentence. Points can share one explanation: adjectives and demonstratives can go together.
- **A friendly drop-down** that explains the idea behind a sentence, available while building.
- **When a build fails:**
  - **Side by side:** the learner's sentence next to the correct one.
  - **Colour-coded:** wrong words, or words in the wrong place, in **red**; correct in **green**.
  - **An explanation of what went wrong,** depending on the context.
- **Practise what you struggle with.** Learners get practice on the sentences they keep failing, and the app logs the issues they hit.
  - The Foundations struggle log and practice pool, built 2026-11-25, are the model for this.

## 3. Toward freestyle

- **Concepts appear when they become relevant,** in the randomised sentence builder and in freestyle.
- **Mind mapping before writing:** bullet points or a map to think about structure *before* writing structured, comprehensive sentences, sophisticated ideas, even paragraphs.
- **Logic and flow:**
  - connectors
  - reordering scrambled sentences
  - identifying weak sentences and improving them
- **Freestyle prompts** that ask for:
  - opinions
  - questions
  - cause and effect
  - comparisons
  - narratives

## 4. Scaffolding: four levels

| Level | What the learner gets |
|---|---|
| **Controlled** ✅ | The sentence builder: the words are given, the learner orders them. |
| **Guided freestyle** ✅ (2026-12-06, `/words/writing`, see `notes/2026-12-06-guided-freestyle-writing.md`) | A prompt plus a set of relevant words to use when writing. |
| **True freestyle** | A prompt to write an idea, with quick access to the dictionary. |
| **AI-assisted** (possible) | Post-writing feedback and revision cycles. |

**Revision-based learning:** learners go back to their earlier entries and improve them, both the grammar and the structure and accuracy. Independent production, then improvement.

## 5. What feedback should cover

- **Instant feedback** on word structure, grammar and clarity.
- **Highlighting** of what was executed well structurally, and of structural problems.
- **Suggestions** for better organisation or expression.
- **AI assistance and monitoring,** once that exists.
- **A self-assessment rubric** based on accuracy, for the learner to review their own work.

## 6. Additional

- **Annotated corpus:** 500+ annotated Hmong sentences.
  - **Purpose:** to train an AI model, and as a reference for accurately written everyday Hmong.
  - **Levels:** model texts at different levels.
  - **Labels:** explaining the structure, the grammar choices and the clarity.
  - This overlaps with the NyobZoo annotation work (see the annotation-startup notes). The in-app AI is planned separately from it.
- **Spaced repetition** for the concepts a learner struggles with.
- **Genre modules,** for realistic everyday Hmong communication:
  - writing an email
  - replying to an elder by text message
- **Good vs bad examples, compared.** This may be community-based: seeing how others wrote or expressed the same idea.
- **A writing progress tracker,** possibly AI-assisted, for freestyle. It would track:
  - where the learner struggles
  - which grammar concepts they miss or get wrong
  - accuracy
  - average sentence or paragraph completion
  - use of connectors
  - the reduction in specific error types over time

---

## What exists today (for orientation)

| Piece | Where |
|---|---|
| The controlled builder | `app/words/sentences/[groupId].jsx` |
| Build by grammar, and the trick drills | `app/words/sentences/mix.jsx`; `TRICK_DRILLS` / `DECOY_WORDS` in `src/lib/sentenceBuilder.js` |
| Grading | `isSentenceCorrect` (the whole sentence, as a string) and `wordAccuracy` (words in the right slot), in `src/lib/sentenceBuilder.js` |
| "Why it was wrong" | `src/lib/grammarHints.js`. Only **2 rules** today: classifier before noun, adjective after noun |
| On a wrong answer today | "Not quite", "N of M words in the right spot", the **correct** sentence only (not the learner's), and the hint card if a rule matched |
| Grammar concept detection | `GRAMMAR_PATTERNS` / `conceptsOf` in `src/lib/sentenceBuilder.js` |
| Rulings as ✗ / ✓ pairs | `src/data/grammarContext.js`: the path cards, built 2026-11-27 |

## Current focus (2026-11-27)

The author is programming this part themselves, in this order:

1. **Fix the result panel's UI.** The learner's sentence and the correct one go side by side, coloured word by word (green = right, red = wrong).
2. **Explain in context.** Better "why" explanations tied to the sentence's grammar, plus a friendly drop-down while building.
3. **Compare and contrast.**

The step-by-step guide is in `learning/feature-logic/sentence-builder-feedback-guide.md`.

## Next: guided freestyle (decided 2026-12-05)
The builder feedback is done (see `notes/2026-12-02-sentence-builder-feedback.md`). The author picked **guided freestyle** as the next level, and will program it themselves.
- **Checks:** spelling via syllables (`parseSyllable`), grammar rules that need no answer key (always-on + only when the prompt is about them), and a self-check against model answers.
- **The word bank is help only;** nothing checks that its words were used.
- **Not checked yet:** "possible syllable but not a real word". That needs the HMN-LEX-01 annotations.

Guide: `learning/feature-logic/guided-freestyle-writing-guide.md`.
