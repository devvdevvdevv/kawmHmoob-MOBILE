# "How are you" is "Koj nyob licas?" everywhere (2026-11-26)

Author: *"replace 'How are you' all instances with Koj nyob licas, instead of Koj puas nyob zoo."*
When asked: **change the text now, re-record later**, and **change the puas-example lessons too**.

## What changed (author's spelling, "licas", verbatim)
| Where | Change |
|---|---|
| `src/data/vocabulary.js` | `greetings-how-are-you`: hmongRPA → `koj nyob licas?`, **audioFile → null** (was the koj-puas-nyob-zoo clip). Example sentences on `pronouns-you` and `greetings-hello` updated. Ids unchanged. |
| `src/data/vocabPractice.js` | `KOJ_SENTENCE` (Kuv, Koj, Nws lesson: speak, comprehension, translate) → "Koj nyob licas?", **audio blank** |
| `src/data/speak.js` | phrase `speak-koj-puas-nyob-zoo` (id kept) → "Koj nyob licas?", **audio blank** |
| `src/data/speakLessons.js` | 4 greetings steps → "Koj nyob licas?"; the shared clip constant `A.kojPuasNyobZoo` **blanked** (one line to refill) |
| `src/data/lessons/everyday-phrases.js` | 10 lines swapped. The "**Koj puas nyob zoo? — Are you well?**" puas-pattern entry is **commented out** (swapped, it would duplicate "Koj nyob li cas?" above it). The "koj nyob zoo" line was rewritten: "…it is not a question. To ask how someone is, say koj nyob licas?" |
| `src/data/lessons/question-words.js` | the puas example → **"Peb puas mus tagkis? — Are we going tomorrow?"** (an existing reviewed sentence, same subject + puas + verb shape) |
| `src/data/pathSentences.js` | "Koj puas nyob zoo? Aws, kuv nyob zoo." **commented out**: "Aws" (yes) can't answer an open question. It was an unreviewed draft. |

Comments that mention the old phrase were left as history. The old clip is still in `audioMap.js`
(harmless).

## ⚠️ Consequences until "Koj nyob licas" is recorded
- **The Kuv, Koj, Nws lesson is hidden from learners**, because its speak step has no audio
  (`lessonIsReady`). Foundations starts at Single consonants meanwhile. check-foundations
  reports exactly this: 3 problems, all on this lesson.
- **The Speak greetings lesson and the phrase** show "Koj nyob licas?" with no recording.

**To fix:** record "Koj nyob licas", add the file, then put its path in **four places**:
- `A.kojPuasNyobZoo` (speakLessons.js)
- `KOJ_SENTENCE.audio` (vocabPractice.js)
- the `speak-koj-puas-nyob-zoo` phrase (speak.js)
- `greetings-how-are-you` audioFile (vocabulary.js)

## Open: one spelling
The app already writes "Koj nyob **li cas**?" (spaced) in Everyday Phrases and in a reviewed
sentence; the new lines use the author's "**licas**". Pick one and the rest can follow.
