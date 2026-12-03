# Sentence builder: Build by grammar (2026-11-26)

Author: *"I want to add an additional implementation for the sentence builder: a sentence is
provided in English, something complicated that uses different Hmong grammar concepts but is an
everyday phrase, that the user has to build, e.g. how old is your dog? is this yours? do you want
anything? can you give that to me? Like the comprehension modules, the user will pick which
concepts they want to learn from, e.g. classifiers, with adjectives, with pointers: this dog is
very big → tus aub no loj heev. They can pick whatever they want, e.g. conjunctions and verbs …
and obviously there will be a module where everything is randomized."*

## What it does
- **Words → Sentence builder → "Build by grammar"** (new card) opens a picker at
  `/words/sentences/mix`.
- **Choosing grammar:** tap any number of concepts. A **live count** says how many reviewed
  sentences use **all** of them, with an example. Start needs a full session (5) and opens the
  normal builder: English shown, Hmong built from chips, with the same session, free taste,
  daily allowance and Pro rules.
- **"Everything, mixed":** every reviewed sentence that combines **two or more** concepts (284
  today), in a random order.

## How (no new Hmong)
- **Concepts** are the builder's existing grammar patterns (`GRAMMAR_PATTERNS`), read from each
  sentence's own words. There are two new ones:
  - **Pointers (This & That):** no / ntawd / ko. "hnub no", "nim no" and "hmo no" are now
    COMPOUNDS, so "today / now / tonight" don't count as pointing; When It Happens lists those
    phrases itself, so time sentences still match.
  - **Describing:** an adjective (`partsOfSpeech.tagOf`) or an intensifier (heev, kawg, tshaj,
    dua). `matchesPattern` gained an optional `test` for this.
- **Group ids:**
  - `mix-<gp-id>~<gp-id>…` = the intersection (`exercisesForConcepts`)
  - `mix-all` = 2+ concepts
  - `sentenceGroupTitle` gives "Classifiers + Pointers (This & That) + Describing"
- **Only reviewed sentences:** the unreviewed grammar placeholders and path-only sets are
  excluded.
- **Checked:** "Tus aub no loj heev" is detected as exactly Classifiers + Pointers + Describing.
  A built session for that mix serves e.g. "This house is very big → Lub tsev no loj heev",
  "I like this new car → Kuv nyiam lub tsheb tshiab no". It's open for free learners.

## Counts today (reviewed sentences per concept)
Pronouns 251 · Classifiers 140 · Numbers 83 · Describing 67 · Finished/Not yet 50 · Coming &
Going 47 · Pointers 47 · Yog 41 · When It Happens 41 · Tau 39 · Where Things Are 29 · Family &
Whose 26 · Negation 20 · Wanting 13 · Question Words 12 · Yes/No 7 · Joining Clauses 7 ·
Particles 5 · Do Not 2.

**Thin spots:** questions, joining clauses, wanting, commands and particles. Combos built on these
often can't fill a session (e.g. Joining Clauses + Wanting = 0), and the picker says so.

## The author's own sentences: `src/data/everydaySentences.js` (new, empty)
- **For** the sentences the author wants ("How old is your dog?", "Is this yours?", "Do you want
  anything?", "Can you give that to me?"). Claude does **not** write the Hmong for these.
- **Format:** `{ id, english, hmong }`, 3–9 words.
- **Each sentence** joins the pool as reviewed, is tagged automatically, and shows up in every
  matching combination and in Everything, mixed. Not in topic groups.
- **Writing sentences for the thin concepts above** gives the most new combinations.

## Note on the hub
On 2026-10-19 the hub became path-based ("users cannot have everything at once, gotta progress").
This new mode deliberately lets a learner pick any grammar, at the author's request. It sits as
its own card; the path review and Up next are unchanged.

## Drills with trick choices, same day
Author: *"I want some dedicated to certain grammar groups, e.g. to be, with muaj, yog, hu ua,
nyob, with a bunch of trick questions, e.g. My name is ___: in the builder there'd be nyob, hu
ua, yog, muaj there to confuse and trick the learner, so they'd have to pick."*

- **To be** (`gp-to-be`, new concept): every sentence using muaj / yog / hu ua / nyob (70 today).
  In its drill the **other three** are always extra chips. "My name is Chai → Kuv lub npe hu ua
  Chai" offers muaj, yog, nyob as tricks.
- **Same idea, two more:**
  - **Coming & going** (`gp-direction`): mus · tuaj · los (46)
  - **This & that** (`gp-pointers`): no · ntawd · ko (46)
- **Mechanism:** the existing decoy system (`DECOY_WORDS`, made for So, Then & Therefore). The
  answer and grading are unchanged. **A mix** that includes one of these concepts gets its
  tricks too.
- **On screen:** a **"Drills with trick choices"** section at the top of Build by grammar
  (`TRICK_DRILLS`), each with its words and sentence count. To be is also a chip under Verbs &
  time.
- **Fixes that came with it:**
  - **New compounds:** "yog li ntawd" / "yog li" (therefore / so) and "los yog" (or) no longer
    count as "to be"; los yog joined Joining Clauses. gp-yog went 41 → 38 as a result.
  - **Decoys ignore punctuation:** a chip like “Yog, counts as yog, so no duplicate-looking "yog"
    decoy.
  - **"hu ua"** (two chips) is checked against the whole sentence, so it isn't offered when
    already present.
- **Known shallow spot:** a sentence where **Yog** means "yes" (e.g. "Yog, wb npaj txhij lawm")
  still lands in the To be drill.

## UI polish, same day
Author: *"make the UI a tad bit better."* The layout is the same, with small changes:
- **Three headings** for the chips: **Word building** (classifiers, pointers, describing, pronouns,
  numbers, family), **Verbs & time** (coming & going, finished, tau, yog, wanting, when, where),
  and **Questions & joining** (yes/no, question words, negation, do not, joining, particles). Any
  future concept lands under "More".
- **Chips:** a ✓ when chosen, and the sentence count in its own little pill.
- **A "Clear (N)" link** next to "Or choose your own" once something is picked.
- **The status box turns green** (emerald-50 / -200 border) when the choice can fill a session;
  otherwise it says how many are needed. The example sentence is bolder.

## The builder screen spaced out, same day
Author: *"space everything out real quick for the sentence builder, also make the UI a bit better."*
`app/words/sentences/[groupId].jsx` (the build screen itself). The layout is unchanged; only the
spacing:

| Block | Was | Now |
|---|---|---|
| progress header | mb-4 (mb-2 inside) | mb-6 (mb-2.5) |
| English prompt card | p-4 mb-3 | px-5 py-6 mb-5 |
| answer tray | p-4 mb-4, min-h 88 | p-5 mb-6, min-h 96 |
| chip gaps (tray and bank) | x 2.5 / y 2 | x 3 / y 3 |
| word bank → buttons | mb-6 | mb-8 |
| Check ↔ Clear | gap-2 | gap-3 |
| result panel | p-5 | p-6, mt-2; verdict text-lg; Next sentence mt-5 |

**Chip padding is unchanged:** the 2026-09-16 reduction was for a reason. Only the gaps between
chips grew.

## Chips now look like the Foundations tiles, same day
Author: *"make the sentence builder have the same UI as the words in reference / Foundations."*
The builder's `Chip` now uses the Foundations word tile (TranslateStep / WordBuildStep):
- **Shape:** `rounded-xl`, a 2px border with a **5px bottom edge** (`TILE` style object).
- **In the bank:** white tile (cream-50, stone-300 border), dark text.
- **Placed in the tray:** cream-100 with a **clay border and clay text**.
- **Text:** `text-xl font-semibold` (was text-2xl bold).
- **The part-of-speech label** under the word (CLASSIFIER, NOUN, ADJECTIVE) **stays**, in its
  colour; the tinted part-of-speech backgrounds are gone so every tile matches.
- **The legend** (the part-of-speech key) uses the same plain tile.
- **Old classes** are kept as comments.

## More space between words + "Are you sure?" on leaving, same day
Author: *"space out the words, margin top or bottom; next, if the user tries to leave the sentence
builder page add an 'are you sure'."*
- **Spacing:** the vertical gap between chip rows went `gap-y-3` → `gap-y-4` (tray and bank), and
  the chips are a little taller (`py-2` → `py-2.5`).
- **Leave guard:** the builder uses `useExitGuard` (the same hook the Foundations lessons use),
  armed while `phase === 'active'`.
  - **It catches:** the back gesture, the header back and Android's hardware back.
  - **The prompt:** a ConfirmModal, "**Leave this session?** You'll lose your place in these
    sentences and this session's score.", with **Leave** / **Keep going**.
  - **When it switches off:** on the start and results screens it's disarmed, so nothing asks.
  - **Not covered:** a tab-bar tap to another tab isn't a "leave" to the navigator, so it isn't
    caught; this matches the Foundations lessons.

## Checks
- Lint is clean; web and android build.
- check-path shows only the 9 known older problems.
- Not tried on the phone.
