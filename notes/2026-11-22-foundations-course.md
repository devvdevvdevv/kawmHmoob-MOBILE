# The Foundations course: pronouns + consonants in Vocab Practice (2026-11-22)

The reference record for the **Foundations** topic in Vocab Practice: what's in it, why it's
ordered and taught the way it is, how it's built, and how to extend it. The session-by-session
history is in `2026-11-22-practice-polish-and-reorganisation.md` §10x–§10ac. A code
walkthrough for learning is in `learning/feature-logic/foundations-content-guide.md`.

---

## 1. The course order

The author's order, one topic, pronoun blocks and consonant blocks taking turns:

| # | Block | Status | Lessons (id) |
|---|---|---|---|
| 1 | Singular pronouns | ✅ | `vp-pron-singular`: Kuv, Koj, Nws (31 learner steps) |
| 2 | Single consonants | ✅ | `vp-cons-single-1…3` (Part 1 carries the consonants intro), then ★ `vp-cons-build-single` |
| 3 | Dual pronouns | ✅ word-level | `vp-pron-dual`: Wb, Neb, Nkawd (10) |
| 4 | Double consonants | ✅ | `vp-cons-double-1…4`, then ★ `vp-cons-build-double` |
| 5 | Plural pronouns | ✅ word-level | `vp-pron-plural`: Peb, Nej, Lawv (11) |
| 6 | Triple consonants | ✅ | `vp-cons-triple-1…3`, then ★ `vp-cons-build-triple` |
| 7 | Quadruple consonants | ✅ | `vp-cons-quadruple`, then ★ `vp-cons-build-quadruple` |
| 8 | Consonant review | ✅ | listening: `vp-cons-review` (28), `vp-cons-review-2` (28) · **★ `vp-cons-final`**: all 56, half build / half pick, random order each visit (2026-11-25) |

★ = the level's **build review**: every consonant of that level once (17 / 22 / 14 / 3),
built from scrambled letters. It's the last lesson in its own section (author: *"double
review → in double as the final"*).
| 9 | Single vowels / Double vowels | ✅ | `vp-vowel-single-1…2` + ★ `vp-vowel-build-single`; `vp-vowel-double-1…2` + ★ `vp-vowel-build-double` |
| 10 | Tones | ✅ | `vp-tone-1` **a, ab, aj, ag** · `vp-tone-1-5` b vs j · `vp-tone-2` **av, am, as, ad** · `vp-tone-2-5` mid vs s · `vp-tone-3-5` v vs d (+ g vs m) · ★ `vp-tone-review` · ★2 `vp-tone-review-2` (regrouped 2026-11-23 into two parts of four; was three parts: level / moving / tricky) |
| 11 | Tones on every vowel | ✅ | `vp-tone-vowels-1…4` (a e i / o u w / ai au aw / ee ua oo ia, grouped by sound), with tricky-pair parts `-1-5`, `-2-5`, `-3-5`, **`-4-5`** (added 2026-11-25, 99 steps) after each part · ★ `vp-tone-vowels-review` · **★★ `vp-tone-final`**: random 40 from all vowels × all tones, new set each visit (2026-11-25) |

**To build the next block the same way:** `notes/2026-11-25-foundations-build-recipe.md`
(steps, patterns, a worked Yog example). **To check everything:**
`node scripts/check-foundations.mjs` (47 lessons, 1,179 steps, 0 problems on 2026-11-25).
| 11b | **Build real words** | ✅ | `vp-words-1` one-letter consonants (10 + wb, ob, ua) · `vp-words-2` two-letter (10) · `vp-words-3` three-letter (all 9) · `vp-words-4` the one four-letter word (ntshe) + a final mix · `vp-words-5` every word (33), mixed |
| 12 | Yog and descriptions | slot only | |

Blocks 9–11 use **Emily's voice** throughout (author: *"use emily's recordings"*). She
recorded all 104 vowel + tone syllables. Code: `src/data/vowelTonePractice.js`.

- **Topic:** id `pronouns` (kept so no route changed), title **Foundations**, `free: true`
  (the alphabet is in the free tier).
- **Where the order lives:** the `sections` array of `practiceTopics` in
  `src/data/vocabPractice.js`. Blocks 9–12 are commented slots there.
- **The author's rule for 9–11:** vowels are taught *with* tones, so it's main vowels → tones
  → tones and vowels together, never tones alone first.

---

## 2. Teaching notes

What each block teaches, and the reasoning behind how.

### Why pronouns and consonants alternate
A learner gets usable words (pronouns) early, and the alphabet in digestible doses between
them, instead of 56 consonants in a row before a single word.

### The consonants intro (start of Single consonants Part 1, PLACEHOLDER)
1. **Three parts.** Every word is consonant + vowel + tone: Kuv = K + u + v.
2. **In a sentence.** Kuv nyob zoo broken down word by word, then "more letters, one sound"
   (nplooj = npl + oo + j, ntxhais = ntxh + ai + s).
3. **The consonants.** 56 = 17 + 22 + 14 + 3, computed from reference.js. They start almost
   every word; a letter at the end is the tone, not a sound.
4. **Vowels and tones**, briefly: "we'll learn them properly later".

Then a warning that RPA borrows English letters but can mislead (**c** doesn't sound like an
English c; **k** does).

### Parts are grouped by sound, not alphabet
Letters that are easy to confuse are learned side by side:
- **Double 1:** + h (ph th kh qh rh ch dh)
- **Double 2:** the quiet h- (hl hm hn) with ml and pl
- **Double 3:** n + (np nt nk nq nc nr)
- **Double 4:** ny ts tx xy, listening for the first letter
- **Triple 1:** n + … + h
- **Triple 2:** n + a double, plus hml and hny
- **Triple 3:** a double + h

### The two patterns, in the author's words
- **+ h** = the single consonant with a breath after it.
- **n +** = the single consonant with a nasal "n" sound at the beginning.

Every letter that fits gets its line automatically (nph: "p with a nasal "n" sound at the
beginning and a breath after"). The group intros say it once per group: doubles are usually
one pattern, triples combine them, quadruples are both around an unusual double (pl, ts, tx).

### The author's own per-letter lines
These win over the rule:
- hl, hm, hn: voiceless, with an h breath
- ml: a nasalized m into l
- pl: p followed by l
- ny: a nasalized **"n"** before the **"y"**
- ts: "ch" with a noticeable **"t"** before it
- tx: "ts" with a noticeable **"t"** first
- xy: "sh-y" with the **"x"** first

**Still unwritten:** hml, hny.

### Each part's rhythm
1. Meet every letter (intro card with play buttons).
2. Say each one (any recording passes).
3. Hear each one and pick it from **look-alikes already taught**. The confusion a learner
   will actually have (ph vs p vs th) is the one being tested.

### The reviews
- **Listening review:** every consonant once, two parts of 28, wrong options from the whole
  alphabet.
- **Build reviews, one per level** (Single, Double, Triple, Quadruple): every consonant of
  that level once. Hear it, build it from its scrambled letters plus **one decoy**. The decoy
  tests the patterns (ph gets a spare n, so "np" is a trap; nph gets an l, so "npl" is a
  trap). Each closes its own level's section, so a learner checks every single consonant
  before moving on to the doubles. (Same day: first one 56-step lesson, then four lessons
  in Consonant review, then moved into their levels at the author's request.)

### Dual and plural
Word-level, because no recorded sentence uses these words.
- **Intros:** in the author's words from `lessons/pronouns.js`.
- **Checks:** every English → Hmong pick puts the word against its one / two / three-or-more
  partners ("you two" → Koj / Neb / Nej / Wb). Number is the new idea, so number is what's
  tested.
- **Plural's close:** the full 3×3 table by person.

### Vowels, then tones (blocks 9–11)
The author's call: vowels with **no tones** first, to introduce them alone. The open
question was how to bring in tones. The answer used:
- **Not one tone alone.** A tone only sounds like something next to another tone.
- **Not all eight scrambled at once.** That's noise to a beginner.
- **Not per vowel.** The eight shapes are the same on all 13 vowels (the author's point), so
  104 combinations would teach the same thing 13 times.
- **So:** all eight on **one vowel (a)**, in three groups ordered by how easy they are to
  tell apart:
  1. level: mid, b, s
  2. moving: v, j
  3. tricky: m, g, d
  Each group is quizzed against every tone already learned, and each new tone is asked twice.
  ★ ends with all eight scrambled.
- **Block 11** puts the tones on every other vowel: "which tone?" picks, then build the
  syllable from chips. The decoy is a wrong TONE letter, so it's really "which tone?" again.
  After each build, the panel plays **the answer and the other syllable side by side** on the
  same vowel (uv vs ud). Wrong: next to what they built. Right: next to the trap. Hearing the
  contrast is the lesson either way.
- **Vowel parts group the look-alikes** (a / ai / au / aw; o / oo; e / ee). Each vowel group
  ends with a ★ build review, like the consonants.
- **The tone intro** carries the "recordings are exaggerated on purpose" notice
  (TONE_AUDIO_NOTICE) and the pob / poj / pom contrast.

### The tricky tone pairs: Parts 1.5, 2.5, 3.5 and All eight part 2 (added 2026-11-23)
The author: *"we need an emphasis on helping users with the differentiation between common
tones which may trick users … b and j, mid and low, v and d … we can add g … try to make
the lessons long."*

- **Where they sit:** each pair lesson comes right after the part that completes its pair.
- **What each one teaches:** ONE difference, with one thing to listen for:
  - **mid vs s:** both flat; s sits a step lower. Listen to the height.
  - **b vs j:** both start high; b holds, j drops. Listen to the end.
  - **v vs d:** both rise; d starts lower. Listen to the start.
  - **g vs m** (a bonus block in 3.5): both fall; g is breathy. Listen for the breath.
- **What a lesson contains:**
  - The pair side by side on four vowels.
  - Say both.
  - Then mostly TWO-option "this one or that one?" questions on all 13 vowels, both tones
    (26).
  - Six syllable builds where the decoy is the partner tone, so the compare cards play the
    pair.
  - A halfway reminder card.
- **All eight, part 2:** every question includes its look-alike partner among four options.
  There's also a syllable build per tone, each comparing against its partner.

### Build real words (the final block, added 2026-11-23)
- **The idea:** the three parts finally become recorded dictionary words (kuv, noj, plaub,
  nplooj…). Vowels and tones stay mixed throughout; only the consonant gets longer, one part
  per length.
- **No-consonant and mid-tone words** are in on purpose: wb = w + b, ob = o + b, ua = just
  a vowel. A mid-tone word has no right tone piece, so the trap is adding one ("put the
  vowel by itself"). The very first consonants intro now says that some words have no
  consonant, and the word-building intro repeats it.
- **The pieces:** 4 per row.
  - Consonants: the answer, 2 look-alikes and 1 outlier sharing no letter (plaub → pl, npl,
    plh, ch).
  - Vowels: the answer, 1 look-alike trick and 2 others.
  - Tones: the answer, 1 trick and 2 others.
- **Check is always available** (author: *"to prevent cheating and spam"*). An unfinished
  word is just wrong, and it comes back until right.
- **Recordings available** (scanned 2026-11-23): 67 one-letter, 33 two-letter, 9 three-letter
  and ONE four-letter word (ntshe). That's why Part 4 adds a final mix.

### nyob in Kuv nyob zoo
Glossed as "to be (a state of feeling)" in every nyob zoo sentence, not the dictionary's "to
be located". The meaning comes with the sentence.

---

## 3. How it's built

| Piece | Where |
|---|---|
| Course order, pronoun lessons, `withContextGlosses` | `src/data/vocabPractice.js` |
| `PARTS`, `GROUP_INTRO`, `CONSONANTS_INTRO`, `EXPLAIN`, rules, reviews, `consonantNote` | `src/data/consonantPractice.js` |
| `promptLang: 'audio'` picks, `heading`, `renderBold` in explanations | `src/components/practice/PracticeSteps.jsx` |
| Letter mode (`letters`, `decoys`, `ready`), `heading` | `src/components/practice/ComprehensionStep.jsx` |
| Duolingo-style hear-Hmong → build-English | `src/components/practice/TranslateStep.jsx` |
| Sentence details in the panel (closed by default), `sheetClearance`, `answerFor` | `src/components/practice/FeedbackSheet.jsx` |
| `glosses` override in the word list | `src/components/common/SentenceWords.jsx` |
| Lesson circle `badge` | `app/practice/topic/[topicId].jsx` |
| Reference tile notes | `src/components/reference/LetterGrid.jsx`, `app/(tabs)/reference.jsx` |

### Missed steps (every lesson in Vocab Practice)
A wrong answer brings the step back **until it's answered right**, at a random spot among the
steps still to come (never straight next). If it's the last one left, a random other step
from the lesson goes in first, for variety. Only first tries count toward the score.

### Invariants
- **No new Hmong.** Letters, hints and recordings come from `reference.js` `consonants`.
  Pronoun glosses and intros come from `lessons/pronouns.js`. Sentences are the author's
  recorded ones.
- **Every consonant in exactly one part.** A dev-only `console.warn` fires if `reference.js`
  gains, loses or duplicates one.
- **Wrong options are only letters already taught** (`known` grows part by part). The review
  uses the whole alphabet.
- **Fixed orders.** Lessons use `seededShuffle(list, lessonId)`, so a lesson is the same on
  every launch. Chips inside a step still shuffle normally.
- **A speak step needs audio**, or `lessonIsReady()` hides the lesson. This is why nkawd has
  no speak step.
- **Progress ids are stable.** `vp-cons-review` kept its id when the review split.

---

## 4. How to extend

| To… | Do this |
|---|---|
| Regroup consonants | Move letters between arrays in `PARTS`. Lessons, picks and reviews follow. |
| Explain a letter | Add it to `EXPLAIN` (full line) and `EXPLAIN_SHORT` (tile-sized). |
| Add nkawd's say-it step | After recording: `speakPron('nkawd', 'they two, the two of them', <audio>)` in `lessonDual`. |
| Add dual/plural sentences | Once recorded: `comprehensionOf({ slug, hmong, english, audio })` / `translateOf(…)` into the lesson. |
| Give a word a context meaning | `glosses: { word: '…' }` on the step, or a rule like `withContextGlosses`. |
| Build block 9+ | Uncomment its slot in `practiceTopics`. Generate lessons the same way from `reference.js` `vowels` / `tones` and `vowelToneAudio.js`. |

---

### Intro cards
Every intro card was expanded on 2026-11-22 as a **placeholder** for the author to rewrite
(see the session note §10ah). They follow one shape: what this covers → why it matters → how
to listen or say it → what the steps will ask. The author's own lines are kept word for
word. Search the code for `"explain everything" pass` to find every added line.

## 5. Open items

- **Recordings:** nkawd, and a few sentences using wb / neb / nkawd / peb / nej / lawv.
- **Words:** explanations for hml and hny. The consonants intro is a **placeholder** for the
  author to rewrite.
- **Confirm:** the English "I am well".
- **Build:** 12 yog. Recording more four-letter words (ntxh, nplh, ntsh) would fill out Build
  words Part 4, which has only ntshe.
- **Listen:** check Emily's tone syllables by ear before release, especially aum, ias and um
  (the male versions are flagged as maybe the wrong tone in vowelToneAudio.js).
- **Walk it on the phone:** the Duolingo-style translate step, the taller panel, letter mode
  with decoys, and the Reference tiles with notes.
