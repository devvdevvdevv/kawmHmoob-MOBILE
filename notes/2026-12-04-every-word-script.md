# Every possible base word: `scripts/every-word.mjs` (2026-12-03 → 12-04)

A Node script that builds **every possible Hmong syllable** (consonant + vowel + tone) as a candidate base word, and writes them as annotation-ready objects. This is the start of the ~5,000-word lexicon for the annotation work (see the memory note on the annotation startup). The author wrote the script, with Claude guiding. Claude reorganised the object into groups on request.

**Run it:** from `kawmHmoob-MOBILE/`, run `node scripts/every-word.mjs`. It writes `src/datasets/hmongSyllables.json` and overwrites the file each run.

## What it does
1. **Reads `src/data/alphabet.js`:** 40 consonants, 13 vowels, 8 tones.
2. **Turns each into a plain list with `.map`:** `consonants.map(c => c.letter)`, and for tones, `t.marker`.
3. **Adds `""` to the front of the consonant list with `.unshift("")`,** so vowel-first words (ib, ua) are built too. This is the same trick as the mid tone, whose marker is `""`.
4. **Three nested `for…of` loops** build every combination: 41 × 13 × 8 = **4,264**.
5. **Pushes one object per syllable** (shape below), then saves it all with `writeFileSync(path, JSON.stringify(words, null, 2))`.

## The object shape (`schemaVersion: 1`)
Grouped by who fills each part in:

| Group | Filled by | Fields |
|---|---|---|
| top level | script | `id` (`syl-cab`), `schemaVersion`, `word`, `language: "hmn"` |
| `form` | script | consonant, vowel, toneMarker, toneName, syllableCount, ipa |
| `lexical` | annotators | isWord (`null` = unchecked), **senses**, variants, compounds, dialect, register, frequency, loanword |
| `audio` | later | files: path, speaker, gender, ageRange, dialect |
| `provenance` | script / author | source, generator, createdAt, inDictionary, dictionaryIds, license |
| `annotation` | workflow | status (`todo`), annotators[], reviewedBy, confidence, flags[], notes |

**`senses`: one object per meaning** (rau = six / to / put). The shape is written at the bottom of the script: senseId, gloss, definition, **pos** (word type), **category** (context: family, buildings…), classifier, examples, notes. Word type and context live here, not at the top level, because one spelling can be several words.

## Decisions
- **A list of objects, not one object.** It's the standard shape for annotation tools and fine-tuning (each item maps to one JSONL line).
- **`null` means "not checked yet"**, which is different from `false` ("checked, and no"). That's why `isWord` and `dialect` start as `null`, not `false` or `"white"`.
- **Id = `syl-` + word.** It's unique (the loops never repeat a word), readable, and won't clash with `vocabulary.js` ids. Not a counter, because counter ids shift if the loop order changes.
- **Fixed defaults go in at creation.** Values from elsewhere (`inDictionary` from `vocabulary.js`) come in a later pass.
- **These are candidates, not words.** Most of the 4,264 aren't real. `isWord` is the annotator's first job.

## Where the output goes: NyobZoo lexicon task (2026-12-04)
**Decision:** the annotated **text lexicon will be free** (CC BY / BY-SA, reviewed entries only), and **audio stays paid**. It's the seed for the annotation business. The full reasoning and checklist are in `Documents/NyobZoo Ai/notes/17-free-text-lexicon.md`.

This file's output is now a task on the annotation platform, **HMN-LEX-01**:
1. Run `node scripts/every-word.mjs` (here) → `src/datasets/hmongSyllables.json`
2. Run `npm run lexicon:build` (in NyobZoo Ai) → it marks words already in `vocabulary.js`. First build: **707 in the dictionary, 3,557 to annotate.**
3. Annotators answer at `/annotate/hmn-lex-01`: is it a word, then one meaning per sense with type, context and classifier.
4. The export comes back in **this same schema** (`schemaVersion: 1`), with `lexical` and `annotation` filled.

**If you change the object shape here,** bump `schemaVersion` and update `src/annotate/lexicon.js` in NyobZoo, which reads `form`, `lexical`, `provenance` and `annotation`.

## Open
- [ ] **Uses `alphabet.js`'s 40 consonants**, not the 56 in the script's own `CONSONANTS` list (which is unused). The other 16 are triple and quadruple clusters (ntxh, nplh…). Decide which list to use. `reference.js` has 56, and has `nr` but no `dl`.
- [ ] **Fill `inDictionary` / `dictionaryIds` by script** from `vocabulary.js`, so the ~1,300 reviewed words come pre-done.
- [ ] **Size:** the output is about 170,000 lines. Keep it out of anything the app imports, or the app bundle grows.
- [ ] **Decide `license`** before selling or sharing anything.
- [ ] **`findVowels`** (an early version) still uses `for (i in …)`. It's unused but would crash if called; delete it or fix it.

## JavaScript learned building it
- **`for…in` gives positions** (`"0"`, `"1"`), and **`for…of` gives the items.** Use `of` for lists.
- **`.map(v => v.letter)`** does the job of an empty list + loop + `.push` in one line.
- **`.push()` adds to the end, and `.unshift()` adds to the start.** Both change the list in place.
- **A name can't be declared twice:** `const vowels = vowels.map(...)` after importing `vowels` is an error. Use a new name.
- **Function parameters are empty slots:** `createWord()` with nothing passed in makes `consonants` `undefined`, and `undefined.map` crashes.
- **`.find` takes a function:** `tones.find(t => t.marker === k)`, not `tones.find(k.name)`.
- **`JSON.stringify(value, replacer, space)`:** `null` = no filter, `2` = indent by 2 spaces.
- **Template strings:** backticks around the whole thing, `${}` only around the code: `` `syl-${word}` ``.
- **`new Map()` is a lookup table** (like a Python dict), not a function.
- **Run scripts from `kawmHmoob-MOBILE/`.** One folder up gives `MODULE_NOT_FOUND`.
