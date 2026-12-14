# THE PLAN: one linear checklist (organised 2026-12-06)

**Work top to bottom.** Each phase depends on the one before it. Within a phase, the order is the order to do them.

**Who does it:**
- **🧑 you:** record, listen, rule, write Hmong, decide, test.
- **🤖 Claude can do it,** once you say go.
- **🧑🤖 together:** you decide or write the Hmong, Claude builds.

**This file combines** (they stay as the detailed record, so each line links to where the detail is):
- `TODO.md`: the action board, "Blocking the Play production release", and the older sections;
- `2026-11-23-author-checklist.md`: your recording / listening / writing / deciding lists, and the §8 module roadmap;
- `2026-11-19-content-implementation-plan.md`: the master plan and its three-phase roadmap;
- `2026-11-27-writing-vision.md`: where writing is going;
- this week's notes (12-02 builder feedback, 12-05 grammar hints, 12-06 writing, 12-06 Speak tabs).

**The annotation startup (NyobZoo) is a separate track,** planned in `NyobZoo Ai/notes/17–19`. It isn't in this file. In-app AI and the startup are planned apart (standing rule).

**Edit this file in place, like TODO.md.** Tick boxes here. When something new comes up, add it to the right phase, not the bottom.

---

## Phase 1 · Release blockers: nothing ships until these are done
**2026-12-07: every 🤖 item done, all 8 checks pass** → notes/2026-12-07-release-blockers-cleared.md
The two automated checks that fail today (run 2026-12-06) come first.

- [x] ✅ 2026-12-06: bundle 117 → 16.7 MB, masters in `audio-masters/` (back it up!) → notes/2026-12-06-audio-wav-to-mp3.md. **Convert the 220 WAV files (100 MB) to mp3.** `node scripts/convert-audio.mjs --write` (needs ffmpeg). Then move the masters out of `assets/audio` and run `node scripts/generate-vowel-tone-audio.mjs && node scripts/generate-audio-map.js`. Done when `--check` passes. → notes/2026-10-18-vowel-tone-audio-wired.md
- [x] ✅ 2026-12-07 **Fix the 9 path data problems** (`node scripts/check-path.mjs` passes):
  - `u-calendar`: all 7 weekdays pointed at ids that were split into `-formal` / `-infomal`. Now uses the **formal** ones (author).
  - `u-classifiers` 24 → 20: tais, poom, rooj, tsev (no audio) left out of the path unit. `u-common-nouns` 22 → 20: phiaj, hom phiaj left out. Both now have explicit `words` lists in path.js, removed ones commented in place.
- [x] 🧑 **Zong Vang clippings:** clear the 8 Green Bay Press-Gazette pages with the paper, or remove them from `illustrations` in `stories.js`. → notes/2026-11-22-practice-polish-and-reorganisation.md §10c
- [x] 🧑 **Zong Vang facts:** re-check where the two named men are held, this year. (TODO.md, "RE-CHECK BEFORE EVERY RELEASE")
- [ ] 🧑 **Review the unverified path sentences before release** (decided 2026-12-07: "I'll review them first", not label or gate). AI top-ups fill You & Me, Time & Days, Daily Life and Questions, with no label. → notes/2026-10-27-unverified-sentences-admin-only.md §3
- [x] 🧑 **Rule on `nug lus`.** Learners see its "⚠️ check the most natural usage" note. Then 🤖 removes the note.
- [x] 🧑 **Decide the Play Console target audience** (child-directed = Families programme, stricter ads) **before ads go on.** → notes/2026-11-13-devibe-pass-ads-and-product-plans.md §2
  - **Decided 2026-12-06: young adults, not child-directed.** Play Console → App content → Target audience: tick **18+** (add 16–17 only on purpose, since any under-18 box adds rules). No Families programme, normal AdMob ads, and no child-directed ad flags in the code.
  - Keep the store listing from looking aimed at kids, or Google can still class it as appealing to children.
- [x] ✅ 2026-12-08 **Ads are OFF for 1.1.0** (author). `ADS_ENABLED` is set back to `false` in `src/lib/launch.js` (it had been `true` since 11-19, which showed test ads in dev builds). `app.json` keeps Google's SAMPLE AdMob App IDs; that's safe while the flag is off. **Still needed for 1.1.0:** the AdMob SDK ships in the build either way and adds the `AD_ID` permission, so follow launch.js's note: declare the **advertising ID** in Data safety (and "contains ads" as that note says) before uploading.
- [ ] 🧑 **Ads, for a later release (all of these before flipping `ADS_ENABLED`):**
  - AdMob account, real App ID in `app.json`, `EXPO_PUBLIC_ADMOB_*` unit ids;
  - a consent flow for EEA/UK, decided before any personalised ads;
  - test with **Google's test ads** first, and re-read **AdMob's interstitial policy**;
  - Play Console "Contains ads" + the advertising ID in Data safety. **AdMob ships in the build even with ads OFF, so the declarations are needed either way.**

  → notes/2026-11-18-ads-guide.md, `ADS_ENABLED` in `src/lib/launch.js`
- [x] ✅ 2026-12-13 (author: done) **Supabase:** add `{{ .Token }}` to the "Reset Password" email template, or Forgot password gets no code.
- [x] ✅ 2026-12-07 **The 1,112 Claude-written dictionary entries: LABELLED** (author: "Label them"). A word page with the `'unreviewed'` tag now says "Not yet checked by a native speaker." under the status badge (WordDetail.jsx); the raw tag is dropped from the Tags field. Reviewing a word = remove its tag. The review itself stays in Phase 3. → TODO.md "Blocking the Play production release"
- [x] ✅ 2026-12-07 **Run every check: ALL 8 PASS** (+ lint, web export). Re-run right before the build. Fixed on the way:
  - `check-notes`: its 3 Learn claims described the hub you archived 2026-11-22; updated to check it's archived in place.
  - `check-theme`: chips/tiles are now exempt from the card-corner rule (author: "Exempt chips, fix the card"). The two real cards (FeedbackSheet compare box, TranslateStep meaning bubble) → `rounded-md`. Mix's hairline → `border-transparent`.

  The checks: `check-vocabulary`, `check-splits`, `check-path`, `check-reading`, `check-undefined-refs`, `check-theme`, `check-notes`, plus `convert-audio --check`. All must pass.
- [ ] 🧑 **Commit everything** (`.expo/` and the whole app folder are still uncommitted).
- [x] ✅ 2026-12-08 **Bump `app.json` `version` past 1.0.0** → **1.1.0** (author). About, Settings and What's new read it automatically.
  - [ ] 🧑 Once 1.1.0 ships: update the changelog's "not yet in a store release" note (src/data/changelog.js) and give that period `version: '1.1.0'`.
- [ ] 🧑 **New EAS build.** Your phone's dev build has no AdMob or notifications code, so neither can be tested on it.
- [ ] 🧑 **Test Pro in airplane mode** on that build. → TODO.md "Blocking"
- [ ] 🧑 **Play Console:**
  - the Data safety form;
  - the content-rating questionnaire (the true-crime story);
  - the $4.99 price;
  - personal accounts need a **closed test with 12+ testers for 14 days** first.

## Phase 2 · Test on a phone (on the new build, as free AND Pro, all three themes)
Newest first: **nothing from 2026-12-02 → 12-06 has been seen by hand.**

- [ ] **Speak (12-06):**
  - the numbered tabs `1 · Vocab → 2 · Alphabet → 3 · Conversations` (the bar scrolls sideways);
  - the Continue card as a new user and as a part-way user;
  - the "Up next" tags;
  - "Step complete ✓";
  - the intro without "Say it like it's yours".

  → notes/2026-12-06-speak-linear-tabs.md
- [ ] **Writing, as an admin (12-06):**
  - autocorrect leaves `kuv` alone;
  - one wrong sentence of each kind (a typo, `Nws yog zoo heev`, `Kuv neesnkaum xyoo`);
  - all 10 prompts;
  - the hub's mistakes list updates.

  **As a guest:** no card, and `/words/writing` shows the lock. → notes/2026-12-06-guided-freestyle-writing.md
- [ ] **Sentence builder (12-02 / 12-05):**
  - the "You built" row and the Rule label;
  - the grammar drop-down and its links;
  - the 4 new hints (drop `muaj`, `nyob`, `tau`, `txoj`);
  - "What tripped you up";
  - "Mistakes you make most" + Clear.

  → notes/2026-12-02-sentence-builder-feedback.md
- [ ] **Speak lessons:** "Can't speak now"; your own take plays back on EVERY step of one whole lesson. → TODO.md §1
- [x] ~~Foundations end to end, the comprehension and translate steps, path step locks as a non-admin, Profile → My Progress, Forgot password~~: ticked in the author checklist.
- [ ] **As a guest:** unverified sentences hidden (no card, and `/words/sentences/unverified` lands on the hub).
- [ ] **The rest of TODO.md §1:**
  - Home stats, Settings, the XP toast, the daily reminder fires;
  - the word sheet buttons visible;
  - the story glossary Close button;
  - breadcrumbs;
  - paywall + Free vs Pro walls;
  - lesson return;
  - quiz audio;
  - flashcard Known/Learning.
- [ ] **Small-screen layout:** sentence-builder chip size (`py-2.5` vs `py-3`), the hub rail, the drill header.

## Phase 3 · Hmong you need to check (learners see these today)
Highest risk first. The first items are **drilled**, so a mistake there gets practised.

- [ ] 🧑 **Listen:**
  - Emily's tone syllables, especially `aum` / `ias` / `um`;
  - the 11 re-recorded consonants (`ch dh p r x nch nkh nph npl nplh ntsh`).

  A wrong clip teaches the wrong tone.
- [ ] 🧑 **31 AI sentences used as path drills,** Particles first (all six are AI). → TODO.md §2
- [ ] 🧑 **AI sentence review, batch-01** (56 drafts in the free units). `_incoming/review/batch-01.json` → `approve-sentences.mjs`. Stopping after two batches is a real win.
- [ ] 🧑 **Confirm the English** I drafted:
  - grammar hints;
  - writing prompts;
  - Speak step blurbs (`STEPS`);
  - the 9 drafted path-unit Hmong names (`DRAFTED BY CLAUDE` in path.js).
- [ ] 🧑 **Spelling calls:**
  - `li cas` vs `licas` (ticked in the author checklist as "both spellings are in the app now"; confirm that's final);
  - `phooj ywg` vs `phoojywg` (Nws lesson);
  - the 3 import questions at the bottom of TODO.md (`hmuv`/`rhais`, `sib ntaus`, `tsheb tsoo`).
- [ ] 🧑 **Spacing ruling for built words:** `kev kawm`, `tsev kho mob`, `kws kho mob` (joined or spaced?). Needed before more vocabulary goes in. → NyobZoo notes/19
- [ ] 🧑 **Drafted lesson prose:** the tsis answer lines, Asking Questions TODO-VERIFY lines, question-word patterns. → TODO.md §2
- [ ] 🧑 **Stories:**
  - the "Mus Saib Yeeb Yam" pronoun audit + ¶15;
  - the two Society stories;
  - 4 low-confidence flags;
  - the 45 story words.

  → TODO.md §2, §4
- [ ] 🧑 **The 795 unreviewed glosses / the 1,112 Claude dictionary entries,** in batches (see Phase 1 for what release needs).

## Phase 4 · Record (unlocks content that's written but hidden)
- [ ] 🧑 **"Koj nyob licas"** (urgent):
  - the Kuv, Koj, Nws lesson is hidden until it exists, and the Speak greetings line is silent;
  - it also replaces the placeholder "Koj puas nyob zoo?";
  - put the file's path in **4 places** → notes/2026-11-26-how-are-you-koj-nyob-licas.md.
- [ ] 🧑 **"Nws yog ib tus neeg lom zem"** (replaces the placeholder "Nws yog").
- [ ] 🧑 **More `nws` sentences:** "Nws tab tom ua noj.", "Nws yog leej twg?" (both have `audio: ''`). Nws has 1 hear-and-build check; koj has 10.
- [ ] 🧑 **`nkawd`** (they two): unlocks its say-it step in `lessonDual` (vocabPractice.js).
- [ ] 🧑 **Dual / plural sentences** (wb, neb, nkawd, peb, nej, lawv). None exist yet, so write them first; then the Dual / Plural lessons get sentence checks.
- [ ] 🧑 **15 silent Speak lessons:** cat-food (5) and cat-everyday (6) are the big ones. A free user's whole Speak tab is 3 lessons until then.
- [ ] 🧑 **Emily's missing consonants:** the 17 singles (c d f h k l m n p q r s t v x y z) + `hm` + `nqh`. These are still male in Foundations. Add each as `audioFemale` in reference.js and it switches automatically.
- [ ] 🧑 **Build words, Part 4 (four-letter consonants):** only **ntshe** today. Record ~9 (already in the dictionary, no audio; ✱ = mid tone):
  - [ ] ntxhais (daughter)
  - [ ] ntxhw (elephant) ✱
  - [ ] nplhaib (ring)
  - [ ] ntshav (blood)
  - [ ] ntshai (fear) ✱
  - [ ] ntxhov (messy)
  - [ ] ntshiab (crystal clear)
  - [ ] ntxhuab (moss)
  - [ ] ntxhis (to whisper)
- [ ] 🧑 **Build words, Part 3:** one more three-letter word for a full 10, e.g. ntses (fish), tsheb (car), nplej (rice), tsho (shirt) ✱.
- [ ] 🧑 **Vocabulary audio:** 15 of 16 Questions words; Family, Colors, Food & Drinks.
- [ ] 🧑 Later: the tones at natural strength (then retire `TONE_AUDIO_NOTICE`).

## Phase 5 · Build next: the modules, in order
The author checklist's §8 order ("most reuse first"), merged with the content plan's roadmap and the Foundations order. **One at a time.** Each starts with your decisions, then a guide (you build) or a build (Claude), your choice each time.

- [ ] 🧑 **In progress (decided 2026-12-06): pronouns out of Foundations.**
  - Split the 31-step **Kuv, Koj, Nws** lesson into "words" + "in sentences". Once it's split, only the sentences half waits on the "Koj nyob licas" recording.
  - Move the Singular / Dual / Plural sections into their own pronoun topic (comment them out in Foundations), then update Foundations' blurb and Home's `practiceTopics[0]` use.

1. [ ] 🧑🤖 **Foundations: Yog,** the last block of the Foundations order (consonants → vowels → tones → tones+vowels → **yog**; the pronouns are moving to their own topic, above).
2. [ ] 🧑 **Grammar in context: decide.** The path cards were built 2026-11-27, then commented out 2026-12-02. The grammar now lives in the sentence builder (hints, drop-down, mistakes list). Bring the cards back, or call it done?
   - **If they come back,** each card has the same shape: the pattern as a formula → 2–3 of your example sentences → a common mistake ✗/✓ → when NOT to use it. Seed the cards with the 7 rulings in the author checklist's table (yog, tau, went, muaj/nyob, place classifiers, nyob zoo, tsis).
   - **The larger "grammar concepts, explained" idea** (author checklist §8) adds three things:
     - the common mistakes where learners can see them;
     - a short overview page tying the ~45 units together;
     - a **written vs spoken** split.

     Writing and comprehension both lean on this, so do it before them.

   → author-checklist "Paths: grammar in context"
3. [ ] 🧑🤖 **Vocabulary flashcards by word type,** separate from the themed sets. **Decide first:**
   - where it lives (an area on Words, or its own tab);
   - how to split nouns (837) and verbs (450) into ~20-word decks (by theme or A–Z);
   - what to do with the ~394 untagged words (tag them, or leave them out of the type decks).

   Data (2026-11-25): 1,697 of 2,091 words are tagged. Noun 837, verb 450, adjective 172, phrase 79, particle 48, question 33, classifier 32, number 26, adverb 21, conjunction 20, pronoun 15, preposition 11. Builds on Flashcard / Study mode, `tags`, `partsOfSpeech.js`.

   → author-checklist §8
4. [ ] 🧑 **Comprehension module** (you said you'd build it): listen and answer, single words → natural speed → conversation. Builds on hear-and-build, listen-only picks (`promptLang: 'audio'`), the Speak recordings.
   - **Needs first:** graded audio (slow → natural → conversation), and a question format for longer audio ("what did they say / mean / want?").
5. [ ] 🧑🤖 **Writing, the rest:**
   - **Needs first:**
     - how to grade typed Hmong (tones, spaces, joined vs spaced compounds);
     - an accepted-variants list per sentence.
   - [ ] ship guided writing to learners (remove the admin gates; it's Pro);
   - [ ] sentence writing: given English, type the Hmong (no chips). Builds on the builder, TranslateStep, `app/words/typing.jsx`;
   - [ ] the real-word spelling check once the lexicon is annotated;
   - [ ] "sentence formation": transforming sentences (statement → question / negative, adding time or place);
   - [ ] true freestyle (prompt + dictionary).

   → writing-vision, notes/2026-12-06-guided-freestyle-writing.md
6. [ ] 🧑🤖 **Reading: interactive stories** on Hmong topics, teaching grammar and vocabulary. The library needs 10+; it has 3 real ones. Your three planned stories (two true crime, the bobtail dog) using notes/2026-09-25-planned-stories.md; each written or verified by you, then tagged with its grammar. Builds on the story reader (tap a word, glossary, quiz, pictures, lightbox).
7. [ ] 🧑🤖 **Speak to 20+ lessons** (the content plan's Phase 2), then **conversation practice, Natulang-style**. It needs scripted, recorded dialogues and spaced repetition across days. It builds on the Speak conversation lessons (LessonScroll), the recorder and compare, and repeat-until-right.
8. [ ] 🧑🤖 **Translator** (AI), Hmong ↔ English. It explains the grammar, picks out vocabulary and pronunciation, and saves to Notes. It builds on `lookupWord` and Notes. **Needs first:**
   - a model decision (cost, accuracy on Hmong), a per-user cap, Pro-only?;
   - a Supabase Edge Function holding the key (never in the app);
   - a clear "machine output" (verified vs AI) label.
9. [ ] 🧑🤖 **Scanner / OCR:** point the camera at text, translate it, then a word-by-word breakdown. It needs the translator, a camera/OCR library and a new native build. The big unknown is OCR accuracy on RPA tone letters.

**Cross-cutting, decide when the time comes:**
- one "next thing" across path, Speak and stories (sketch before building);
- spaced repetition across modules;
- placement quizzes;
- the default dialect.

## Phase 6 · Content growth (ongoing, between builds)
- [ ] 🧑 **Diff the 240-row author word list** against the dictionary; import only new words, one entry per meaning.
- [ ] 🧑🤖 **Example sentences:** about 1,043 words have none. Work the Sentence Workbench's Core tier first.
- [ ] 🧑 **Assign the five theme-less sets** (`dates`, `tense-patterns`, `misc-phrases`, `misc`, `general-vocabulary`).
- [ ] 🧑🤖 **Bisang (1993) leftovers:** a class-noun lesson (`kws-`, `tub-`, `txiv-`), the qualifying attributes, and a Learn intro for Some / Many / All.
- [ ] 🧑🤖 **Data hygiene:**
  - the joined-compounds normalisation repo-wide;
  - 54 verb definitions without "to";
  - split `es` the `rau` way;
  - empty English on 3 entries;
  - goat / mouse duplicates;
  - `TSIS COV MUV!` junk;
  - ~~Food & Drinks is 1 sentence short.~~ ✅ 20/20, live (check-path, 2026-12-11).
- [ ] 🧑 **Pin story senses** (`check-sense-pins.mjs`), Zong Vang first.
- [ ] 🧑 **Story cover art** (0 of 10).

## Phase 7 · Tech debt and later (not blocking)
- [ ] 🤖 **`profiles.is_pro` is client-reported.** Replace it with a RevenueCat webhook / server check. → TODO.md "Decisions 2026-09-09"
- [ ] 🤖 **Guest → subscribe → reinstall loses everything.** Fix before paid users grow.
- [ ] 🤖 **Crash reporting (Sentry).**
- [ ] 🤖 **Startup lag:** `inlineRequires` + a lazy search index.
- [ ] 🤖 **Notification icon** (monochrome) + `expo-notifications` in `app.json` plugins.
- [ ] 🤖 **The pre-existing lint errors** (apostrophes, the unused imports).
- [ ] 🤖 **Tests** for the two pure functions where a silent bug does damage (TODO.md).
- [ ] 🧑 `src/data/links.js` (blog + social URLs); `EXPO_PUBLIC_RC_API_KEY_IOS`.
- [ ] 🧑 **Small decisions:**
  - +1 XP on every Known tap;
  - the sentence-builder results screen;
  - ~~the Home "Learn" entry~~: ✅ 2026-12-12, one "Learn" card, the Paths card commented out;
  - Myanmar *Pem* vs *Mias Mas*;
  - Lub Xeev Siab story level;
  - the bobtail story's shelf;
  - ~~splitting the 31-step Kuv, Koj, Nws lesson~~: decided yes 2026-12-06, now in Phase 5;
  - the vocab-practice pass threshold;
  - the "First person pronouns" section name.
- [ ] 🧑 **The feature you started describing on 2026-11-22** (the message was cut off).
- [ ] Deferred by decision (TODO.md): the classifier taught with the noun set, motion outside the reader, level-tone scoring.

---

## How this maps to your content plan's three phases
| Content plan (2026-11-19) | Where it is here |
|---|---|
| **Phase 1, Core foundation:** vocabulary, dictionary, first 10 Speak lessons | Phase 4 (recording unlocks 15 written lessons), Phase 6 (vocabulary), Phase 3 (dictionary review) |
| **Phase 2, Comprehension & expansion:** Reading, Speak to 20 | Phase 5 items 4, 6, 7 |
| **Phase 3, Production & depth:** Writing, deeper Learn | Phase 5 items 1, 2, 5 |
