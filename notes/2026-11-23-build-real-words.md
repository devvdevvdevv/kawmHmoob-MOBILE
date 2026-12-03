# Build real words: the final Foundations block (2026-11-23)

Author: *"need a final foundational, building actual words … for example kuv, koj, nws … the
tones and vowels will be included, the only difference would be number of consonants. Find
10 words that have voice if possible (then as many as you can below 10) that have 1, 2, 3, 4
consonants, separate them into 4 foundations … some with mid tone … for mid tone the user
would put the vowel by itself … 4 vowels and 4 tones, 1 correct, 1 trick, and 4 consonants …
keep the consonants similar with a random outlier (r, rh, nrh, plh) … some words may not even
use consonants, just vowels + tones; include that disclaimer … check will always be
available; if they check and it's not correct it's not correct, to prevent cheating and spam."*

The reference record for the course is `2026-11-22-foundations-course.md` (row 11b, and
"Build real words" in the teaching notes).

## What was built

**Section "Build real words"** (after "Tones on every vowel"), four lessons:

| Lesson | Words |
|---|---|
| `vp-words-1` One-letter consonants | kuv, koj, nws, zoo, me, pom, teb, no, muag, siab + **no consonant**: wb, ob, ua |
| `vp-words-2` Two-letter consonants | nyiaj, phem, plaub, tsib, ntev, qhia, ntau, xya, tsawg, tsis |
| `vp-words-3` Three-letter consonants | nplooj, txhais, tshev, ntsib, nthuav, ntsia, tshiab, txhiab, plhom (all 9 recorded) |
| `vp-words-4` Four-letter + final mix | ntshe (the ONLY recorded one), then kuv, nyiaj, ntsib, ua, plaub, nplooj, zoo |
| `vp-words-5` **Every word** | all 33 distinct words from Parts 1–4, in a fixed mixed order (author: *"add a 5th build words with all in it"*) |

- **Mid-tone words in every part:** zoo, me, no, ua · qhia, ntau, xya · ntsia · ntshe.
- **The words:** every one is a vocabulary.js entry with a recording. The scan found 67
  one-letter, 33 two-letter, 9 three-letter and 1 four-letter words. The meanings are the
  dictionary's, trimmed (`GLOSS` for a few; nplooj = "leaf" from
  lessons/hmong-word-structure.js).
- **Splitting a word:** the longest consonant prefix (reference.js), then the longest vowel,
  then the tone letter or none (`splitSyllable`).

## The step: `wordbuild` (WordBuildStep.jsx)

- **On screen:** play the word (meaning shown as a hint), then an answer row, then three
  labelled rows of 4 pieces each: Consonant / Vowel / Tone.
- **Building:** tap a piece to add it; tap a placed piece to send it back.
- **The options:**
  - Consonant: the answer, its 2 most look-alike consonants, and 1 outlier sharing no letter.
    Examples: plaub → pl, npl, plh, ch; nplooj → npl, nplh, pl, txh.
  - No consonant (wb, ob, ua): 4 single consonants, all traps.
  - Vowel: the answer, the most look-alike vowel (the trick) and 2 others.
  - Tone: the answer + 3 others. A **mid-tone** word has NO correct tone piece; all 4 are
    traps.
  - **The look-alike tone is always offered** for b / j / v / d (author, 2026-11-23: *"if a
    tone is b, make sure j is in there … if it's rising, make sure d is in there too … not
    really s, no tone, or g"*). A b word's tone row always holds j, j holds b, v holds d,
    and d holds v. s, g and mid-tone words keep 4 random tone pieces. A script checked all
    40 words; e.g. kuv → v, d, s, g and plaub → b, j, s, v.
- **Check is always enabled.** Correct means the same pieces, in order, from the right rows,
  so the consonant "v" can't stand in for the tone "v" in kuv. A wrong check comes back via
  the runner's repeat-until-right rule.
- **The panel** shows the word, its breakdown ("n + w + s", "(no consonant) + ua + (no tone
  letter: mid)"), its meaning, and "You built: …" when wrong. There's no "Answer:" line.

## The "no consonant" disclaimer

- The very first consonants intro ("In a sentence") now adds: *"Not every word has a
  consonant. Some are just a vowel + tone: wb = w + b, ob = o + b. And not every word has a
  tone letter …"*
- The word-building intro says it again, alongside the mid-tone rule and "Check is always on".
- **Spaced out, same day** (author: *"space these out … wb = w + b (we two), [new line] ob = o +
  b (two)"*). Each example is on its own indented line: wb, ob under "no consonant"; zoo, ua
  under "no tone letter".

## Files

- `src/data/wordBuildPractice.js` (new): word list, splitting, options, lessons.
- `src/components/practice/WordBuildStep.jsx` (new).
- `src/components/practice/PracticeSteps.jsx`: the `wordbuild` type.
- `src/components/practice/FeedbackSheet.jsx`: the word card, and room for it.
- `src/data/vocabPractice.js`: the section.
- `src/data/consonantPractice.js`: the disclaimer.

## Checks

- **Lesson data** (by script): all 40 word steps split correctly, with 4 distinct options per
  row that include the answer.
- **Audio:** all 33 recordings are in audioMap.js.
- **Lint:** no errors.
- **Builds:** web and android both bundle.
- **Not tried on the phone.**

## Also today: the tricky tone pairs

Four new tone lessons in Emily's voice (`src/data/vowelTonePractice.js`, "10b"):

| Lesson | Steps | Covers |
|---|---|---|
| `vp-tone-1-5` | 36 | mid vs s (Cim Ua / Cim Mus) |
| `vp-tone-2-5` | 36 | b vs j (Cim Siab / Cim Ntuj) |
| `vp-tone-3-5` | 51 | v vs d (Cim Kuv / Cim Tod), plus a g vs m block |
| `vp-tone-review-2` | 41 | "All eight, part 2": every question offers the look-alike partner |

**How a pair lesson is built:**
- An explanation with one thing to listen for.
- The pair side by side on 4 vowels.
- Say both.
- 26 two-option questions across all 13 vowels.
- 6 builds whose decoy is the partner tone, so the compare cards play exactly the pair.
- A halfway reminder.

**Order:** Part 1 → 1.5 → 2 → 2.5 → 3 → 3.5 → ★ → ★2.

**Checks:** every question has its answer among its options, there are no duplicate ids, and
every step and compare card has audio. Lint is clean; web and android build. PLACEHOLDER
wording for the author.

## Also today: look-alike tones everywhere, and a clearer "one more time"

- **Tones on every vowel** gets the same look-alike rule (author: *"same logic for tones on
  every vowel too"*):
  - A "which tone?" question on b / j / v / d always includes its look-alike (b ↔ j,
    v ↔ d) among the 4 options.
  - A syllable build on b / j / v / d uses the look-alike as its extra letter, so the compare
    cards play exactly that pair.
  - s, g and mid are unchanged (random others). `LOOKALIKE_TONE` in vowelTonePractice.js.
  - Checked: 52 questions and 39 builds.
- **"One more time"** (author: *"if the user is on one-more-time, add better UI to let them
  know this is a redo"*):
  - A repeated step now shows a solid clay pill, "↻ One more time · Try 2" (Try 3, 4… on
    later repeats, read from the copy's `~retryN` id), plus the line "You missed this one
    earlier. Listen again and take your time."
  - It's compact, not a banner.
  - Variety redos (`redo`) still show nothing, since they weren't missed.
  - Was: a small uppercase "ONE MORE TIME".

## Also today: the tone parts regrouped

Author: *"for the tones it should be a, ab, aj, ag (gonna add a to this because ag is mid-tone
based), then a, am, as, ad"*. Asked about the missing v, they said *"remove no tone, and
replace it with av"*. Applied to Part 2, since Part 1 keeps a as the reference for ag.

- **Part 1 "Mid, high and g":** a, ab, aj, ag.
- **Part 2 "Rising and low":** av, am, as, ad.
- **The old three-part version** is commented out (`TONE_PARTS`): level / moving / tricky.
- **Pair lessons follow the new parts** (author's choice):
  - 1.5 = **b vs j** (both in Part 1)
  - 2.5 = **mid vs s** (s arrives in Part 2)
  - 3.5 = **v vs d** (+ g vs m)
- **Ids follow position** (`vp-tone-1-5` = after Part 1). The 1.5 and 2.5 contents swapped.
- **Order:** Part 1 → 1.5 → Part 2 → 2.5 → 3.5 → ★ → ★2.
- **Updated to match:** the tones intro's "plan" line and Part 1's reference line ("use
  plain a as your reference").

## Also today: tricky pairs on every vowel, and "sound it out" in Build words

- **Tones on every vowel · Parts 1.5, 2.5, 3.5** (author: *"same logic, basically same but
  with more emphasis like how it is for regular tones 1.5, 2.5, 3.5"*):
  - Each one sits after its part and drills the confusable pairs on that part's vowels: 1.5
    → a e i, 2.5 → o u w, 3.5 → ai au aw (Part 4 has none; not asked).
  - Each covers all three main pairs (b vs j, mid vs s, v vs d). Per pair: a playable
    reminder card, 12 two-option questions (each vowel, both tones, twice) and 2 builds
    whose decoy is the partner (compare cards play the pair). Then a short g vs m block.
  - 53 steps each, all clean. `vowelPairLesson` in vowelTonePractice.js.
  - Order: 1 → 1.5 → 2 → 2.5 → 3 → 3.5 → 4 → ★.
- **Build words: say what the task is** (author: *"explain and iterate that the user will be
  sounding out a word, and rebuilding it using the consonant, vowel, and tone if
  applicable"*):
  - **The intro:** a "What you'll do" block (hear, sound it out, rebuild: 1. consonant, 2.
    vowel, 3. tone if it has one) and a sounding-out tip.
  - **Every part's card** says it again.
  - **The step's heading** is now "Sound it out, then rebuild it." with "Consonant + vowel +
    tone, if the word has them." under it. Was "Listen, then build it: consonant + vowel +
    tone."

## Also today: real descriptions on the Build words cards

Author: *"get rid of the kuv, koj, nws, zoo etc description, and more accurate description:
sound it out, build Hmong words with single consonant with vowels and tones."* Each lesson
card's line (`blurb`) was the word list; it's now `PART_BLURBS`:

1. Sound it out: build Hmong words from a single-letter consonant, a vowel and a tone. Some
   have no consonant.
2. … that start with a double consonant, plus a vowel and a tone.
3. … that start with a triple consonant, plus a vowel and a tone.
4. … build the four-letter-consonant word, then a mix from every level.
5. … every word from Parts 1–4, mixed. Any consonant length, with or without a tone letter.

Was: `blurb: p.words.join(', ')`.

## Also today: the .5 tone lessons are grouped by vowel, with speaking at both ends

Author: *"for the .5 tones, have the speak step too at the beginning and at the end of a
letter, so start a with speak, end a with speak, but put the speaks in between at the
relevant areas."*

- **The new rhythm:** every .5 lesson (Tones 1.5 / 2.5 / 3.5 and Tones on every vowel 1.5 /
  2.5 / 3.5) now runs vowel by vowel:
  - **say** the syllable in one tone
  - the questions on that vowel (both tones)
  - **say** it in the other tone

  Which tone opens alternates block to block. `vowelBlock2()` in vowelTonePractice.js.
- **Regular .5 lessons:** 13 vowel blocks of 2 questions each. Builds after every second
  block; the halfway card after the 6th. The g vs m bonus (3.5) runs the same way, with 2
  rounds per vowel.
- **Every-vowel .5 lessons:** per pair, each vowel gets say → 4 questions → say.
- **Was:** questions shuffled across vowels, with speaking only at the very start (ax, ay)
  of the regular .5 lessons and none in the every-vowel ones. The old code is kept as
  comments.
- **Size now:** 60 / 60 / 81 steps (Tones .5) and 77 each (every vowel .5). All checked:
  valid questions, unique ids, audio everywhere, and the lessons are visible to learners.

## Also today: Profile → My Progress folds away

Author: *"for user profile, make my progress a collapsible, this is annoying."*
`src/components/account/ProfilePage.jsx`:
- **What changed:** the My Progress card (one bar per vocabulary category, which made the
  card very long and pushed Export / Log out / Delete far down) is now the app's
  `Collapsible`, **closed by default**.
- **Closed, it still shows something:** the title reads "My Progress · N lessons done".
  The bars and the "Completed lessons" line are inside, unchanged.
- **Old code:** the old always-open title is kept as a comment.
- **In passing:** two older unescaped apostrophes in that file were fixed ("You're learning
  as a guest", "can't be undone"), so lint has no errors. Web and android build.

## Added 2026-11-25: hear each piece; a tone needs a vowel

Author: *"for the word builder in Foundations there should be an option to hear the sound too:
Ntsib, user picks nts, ts, xy, can hear the sound for each part they're building. For vowels and
tones: if the vowel is by itself play the vowel mid tone only; if the tone is applied play the
vowel + tone sound. Vowel + tone must be needed: the user can't, for example, put in just a
tone or consonant + tone."*

- **Sounds per piece.** Each word step carries `sounds`, built in wordBuildPractice.js:
  - `cons[letter]`: the consonant (Emily where she recorded it, else male)
  - `vowel[v]`: the vowel alone, i.e. its mid-tone syllable
  - `syl[v+tone]`: every vowel option × tone option, Emily first
- **WordBuildStep plays them:**
  - a piece's sound plays when it's **placed**
  - each placed piece has a small **▶** to replay it (tapping the piece still sends it back)
  - a tone always plays **with the vowel placed before it** (place **i** then **b**, hear **ib**)
- **A tone needs a vowel.** The Tone row is greyed out, with "place a vowel first", until a vowel
  is placed. Taking out the last vowel also takes out its tone, so "just a tone" and
  "consonant + tone" can't be built. **Check is still always enabled** (the rule from
  2026-11-25); this only blocks a structurally impossible build.
- **check-foundations.mjs** now also checks every piece sound exists and is in audioMap (49
  lessons, 0 problems). Lint is clean; web and android build.
- **The ▶ is a little bigger, same day** (author: *"make the play button a little bit
  bigger"*): `px-4 py-1.5`, `text-base`, a touch more space above. Was `px-2.5 py-0.5`,
  `text-xs`.

## Open

- Record more four-letter words (ntxh, nplh, ntsh) to fill out Part 4.
- The intro is a PLACEHOLDER for the author.
