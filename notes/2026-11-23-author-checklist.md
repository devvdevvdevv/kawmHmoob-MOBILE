# Author checklist: what's left for you (2026-11-23)

> **▶ Merged into `notes/PLAN.md` (2026-12-06),** the one linear plan. Every item below is in it, in order (recording = Phase 4, listening and writing = Phase 3, the §8 module roadmap = Phase 5). Work from PLAN.md. This note stays as the detail.

Everything that needs YOU (recording, listening, writing, deciding, testing), pulled from the
session notes, TODO.md and the data. Tick as you go.

---

## 1. Record audio

### ⚠️ Urgent: "Koj nyob licas" (added 2026-11-26)
- [ ] **Record "Koj nyob licas".** "How are you" was switched to it everywhere. Until it's
      recorded, **the Kuv, Koj, Nws lesson is hidden from learners**, and the Speak greetings
      line is silent. Put the file's path in 4 places (see
      `notes/2026-11-26-how-are-you-koj-nyob-licas.md`).
- [x] Decide **"li cas"** vs **"licas"**: both spellings are in the app now.

### Foundations: pronouns
- [ ] **nkawd** (they two). Unlocks its say-it step in the Dual lesson (`lessonDual`, vocabPractice.js).
- [ ] **Koj nyob licas?** Replaces the placeholder "Koj puas nyob zoo?" (§10n).
- [ ] **Nws yog ib tus neeg lom zem.** Replaces the placeholder "Nws yog".
- [ ] More **nws** sentences: "Nws tab tom ua noj.", "Nws yog leej twg?" (both have `audio: ''`).
  Nws has one hear-and-build check; koj has ten.
- [ ] A few **dual / plural sentences** (wb, neb, nkawd, peb, nej, lawv). None exist yet, so
      write them first. Then the Dual / Plural lessons get sentence checks.

### Foundations: Build words
- [ ] **Four-letter-consonant words.** Part 4 has only **ntshe**. These are already in the
      dictionary with no audio; record ~9 for a full part (mixed tones, ✱ = mid tone, no tone letter):
  - [ ] ntxhais (daughter)
  - [ ] ntxhw (elephant) ✱
  - [ ] nplhaib (ring)
  - [ ] ntshav (blood)
  - [ ] ntshai (fear) ✱
  - [ ] ntxhov (messy)
  - [ ] ntshiab (crystal clear)
  - [ ] ntxhuab (moss)
  - [ ] ntxhis (to whisper)
- [ ] **One more three-letter word** to make Part 3 a full 10, e.g. **ntses** (fish), **tsheb**
      (car), **nplej** (rice) or **tsho** (shirt) ✱.

### Emily: the missing consonants (added 2026-11-25)
- [ ] Emily's **17 single consonants** (c d f h k l m n p q r s t v x y z), plus **hm** and
      **nqh**. The Foundations consonants play her voice wherever it exists; these 19 are
      still male. Add them as `audioFemale` in reference.js and they switch automatically.

### Optional, later
- [ ] Re-record the tones at **natural** strength. Today's are deliberately exaggerated (the
      app says so); when replaced, retire `TONE_AUDIO_NOTICE`.

## 2. Listen (check existing audio by ear)
- [ ] **Emily's tone syllables**, especially **aum, ias, um** (the male versions are flagged
      as maybe the wrong tone). A wrong clip in a tone quiz teaches the wrong tone.
- [ ] The **11 re-recorded consonants** (ch, dh, p, r, x, nch, nkh, nph, npl, nplh, ntsh): marked
      unverified in reference.js.

## 3. Write (replace placeholders with your words)
- [x] The **Foundations intro cards**. All 55 are placeholders; search the code for
      `"explain everything" pass`.
- [x] The **consonants intro** (start of Single consonants Part 1) and the **Build words intro**.
- [x] Explanations for **hml** and **hny** (the only consonants still on "Listen, then copy it").
- [x] Confirm the English **"I am well"** for Kuv nyob zoo, and the other `// confirm` glosses.

## 4. Decide
- [x] The **.5 tone lessons are long** (60–81 steps). Keep, or trim (fewer vowels, fewer speak steps)?
- [ ] Split the 31-step **Kuv, Koj, Nws** lesson into "words" + "in sentences"?
- [x] Home's Explore "Learn" entry (Learn is paths-only now).
- [ ] Rule on **nug lus** (its gloss shows a ⚠️ note to learners).
- [ ] The feature you started describing on 2026-11-22 ("implement a feature that will assist
      with…"). The message was cut off.

## 5. Before release
- [ ] **New EAS dev build.** The phone's build has no AdMob or notifications code, so ads and
      reminders are switched off on it.
- [ ] **Supabase:** add `{{ .Token }}` to the "Reset Password" email template (Forgot password).
- [ ] **Ads:** test with Google's test ads, re-read AdMob's interstitial policy, and decide on a
      consent flow (EEA/UK) before personalised ads.
- [ ] **Rights:** clear the Press-Gazette clippings in Zong Vang before a store build.
- [ ] **Path data:** fix the 9 `check-path` problems (Calendar's weekday words, two units over the cap).

## 6. Test on the phone
- [x] Foundations end to end, especially:
  - [x] letter mode with decoys
  - [x] the side-by-side compare cards
  - [x] word building (Check always on)
  - [x] "↻ One more time" and repeat-until-right
- [x] Speak → Alphabet tone drills (record and play back).
- [x] The comprehension step (tap and drag) and the translate step.
- [x] Path step locks as a NON-admin. Profile → My Progress dropdown. Forgot password.

## 7. Build next
- [ ] **Yog**: the last block of the Foundations order.
- [ ] **Paths: grammar in context** (below).

---

## 8. Roadmap: modules to add eventually (added 2026-11-24)

The author's list. Each module notes what it builds on that **already exists**, and the open
questions to settle before building. All of it also produces structured Hmong data
(audio ↔ text ↔ meaning ↔ grammar) that's useful for annotation. Per the standing rule, the
in-app features and the annotation startup are **planned separately**, even where the data
overlaps.

- [ ] **Comprehension module** (the author will work on it). Listen to Hmong and answer what
      was said, from single words up to native-speed speech, then conversational audio.
  - **Builds on:** the hear-and-build `comprehension` step, listen-only picks
    (`promptLang: 'audio'`), the Speak lesson recordings.
  - **Needs:** graded audio (slow → natural → conversation), a question format for longer audio
    ("what did they say / mean / want?").
- [ ] **Writing module(s)**, maybe two:
  - [ ] Sentence writing: given English, write the Hmong sentence (typed, not chips).
  - [ ] Sentence formation: building and transforming sentences (word order, adding time / place).
  - **Builds on:** the sentence builder, TranslateStep (Hmong → English), `app/words/typing.jsx`.
  - **Needs:** how to grade typed Hmong (tones, spaces, compounds that are joined vs spaced),
    and an accepted-variants list per sentence.
- [ ] **Hmong grammar concepts, explained**: a guide to written and spoken grammar structure,
      in the paths.
  - **Builds on:** the path intro cards and the "Grammar in context" plan below.
  - **Needs:** a written vs spoken split.
  - **Claude's view (2026-11-25):** worth doing, but as an ADD-ON to the paths, not a new module.
    - The ~45 unit intros already explain the core grammar. What's missing is the common
      mistakes (the author's rulings appear nowhere a learner can see them), a map tying the
      45 units together, and the spoken vs written split.
    - Writing and comprehension both need it in place, so do it first.
    - Scope: "Grammar in context" cards (7 units ready from existing rulings), then a short
      overview page linking to them.
- [ ] **Vocabulary flashcards by word type, SEPARATE from the themed sets** (author,
      2026-11-25: "we would need to separate the flashcards too"):
  - The themed sets (Food, Family…) stay on Words as they are.
  - A separate **Flashcards by type** area: Nouns, Verbs, Adjectives, Classifiers, Particles,
    Phrases, Questions, Numbers…
  - **Data, checked 2026-11-25:** 1,697 of 2,091 words (81%) already carry a word-type tag:
    noun 837 · verb 450 · adjective 172 · phrase 79 · particle 48 · question 33 ·
    classifier 32 · number 26 · adverb 21 · conjunction 20 · pronoun 15 · preposition 11.
  - **Nouns and verbs are too big for one deck**, so split them into decks of ~20 (by theme or
    alphabetically).
  - **The ~394 untagged words** need a tag, or stay out of the type decks.
  - **Builds on:** Flashcard / Study mode, `tags`, `partsOfSpeech.js`.
  - **To confirm:** whether "separate" means this (type decks apart from themed sets) or moving
    flashcards to their own tab.
- [ ] **Reading: interactive stories** that teach grammar and expand vocabulary, on Hmong topics.
  - **Builds on:** the story reader (tap a word, glossary, quiz, pictures, lightbox).
  - **Needs:** stories written or verified by you, each tagged with the grammar it shows.
- [ ] **Interactive translator** (Hmong ↔ English) that gives context, explains the grammar,
      picks out vocabulary and pronunciation, and saves to Notes.
  - **Builds on:** the dictionary lookup (`lookupWord`), Notes.
  - **Needs:** an AI model behind it (cost, accuracy on Hmong, a verified-vs-AI label), and to
    be clearly marked as machine output.
- [ ] **Document scanner / OCR**: point the camera at text, translate Hmong ↔ English, then a
      guided word-by-word breakdown.
  - **Builds on:** the translator above, plus a camera / OCR library (a new native module, so a
    new EAS build).
  - **Needs:** OCR accuracy on RPA (tone letters!).
- [ ] **Conversation practice, Natulang-style**: guided back-and-forth with annotations and
      spaced repetition.
  - **Builds on:** Speak conversation lessons (LessonScroll), the recorder and compare,
    repeat-until-right.
  - **Needs:** scripted dialogues with recordings, and a repetition schedule across days.

**Suggested order** (most reuse first): grammar concepts in paths → vocab flashcards by type →
comprehension → writing → reading stories → conversation practice → translator → OCR (needs
the translator, AI and a native build).

---

## Paths: grammar in context (plan)

Every live path unit (~45) already has an **intro card** (from its Learn lesson). What's missing
is grammar **in use**: how the words behave in real sentences, and the mistakes learners make.
Proposal: one new **"Grammar in context"** card per unit, the same shape everywhere:

1. **The pattern:** word order as a formula (e.g. *subject + muaj + number + xyoo*).
2. **2–3 example sentences:** yours, verified, ideally recorded.
3. **Common mistake:** ✗ wrong / ✓ right, with one line on why.
4. **When NOT to use it:** the boundary (e.g. yog links nouns, never adjectives).

### Start with the rulings you've already made
Each one is a ready-made "common mistake" box:

| Unit | Ruling (already settled) |
|---|---|
| To Be: Yog | No yog before an adjective: *Nws zoo heev* ✓, *Nws yog zoo heev* ✗. Yog links to a noun: *Nws yog ib tug neeg zoo* |
| Did, Got & Can (tau) | *can't* = verb + tsis tau (*Kuv mus tsis tau*). *tsis tau* + verb = not yet. *tsis* + verb + *tau* ✗ |
| Did, Got & Can / Time Markers | "Went" takes tau: *Naghmo kuv tau mus* |
| To Be: Muaj | Age is always *muaj … xyoo*; a being somewhere takes nyob: *Muaj peb leej neeg nyob hauv lub tsev* |
| Classifiers / Where Things Are | Places take classifiers: *Lub Nroog …*, *Xeev …*; roads: *txoj kev …* |
| To Be: Nyob | nyob = to be located / live, but in *nyob zoo*: a state of feeling |
| Not & Don't | tsis / tsis tau, as above |

### Then the rest
Go unit by unit in path order. Per unit, you write or verify the Hmong; Claude can draft the
English explanation and the card, and wire it in.

**First step:** say yes and Claude builds the card into the unit screen, seeded with the
rulings above (no new Hmong; only sentences you've already ruled on).
