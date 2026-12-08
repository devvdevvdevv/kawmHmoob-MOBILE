# Guided freestyle writing: a build-it-yourself guide (2026-12-06)

> **⚠️ BUILT 2026-12-06 by Claude** (author: "Write it for me now", releasing soon). This guide is now the **explanation of the shipped code**, not a to-do. Read each step next to its file:
> - Step 1 → `src/data/writingPrompts.js`
> - Steps 2–3 → `src/lib/writingCheck.js`
> - Steps 4–6 → `app/words/writing.jsx`
> - Step 7 → the "Write your own" card in `app/words/sentences/index.jsx`
>
> What was decided while building it is in `notes/2026-12-06-guided-freestyle-writing.md`. To practise, try writing Step 3's scoped rules yourself before reading them.

**Goal:** the learner gets a prompt ("Say how old you are") and a small word bank, **types** their own Hmong sentence, presses Check, and gets:
1. **Spelling:** each word marked as a possible Hmong syllable or not.
2. **Grammar:** the settled rulings, checked on *their own* sentence (there's no answer key).
3. **A model answer + self-check:** they compare and mark themselves, like the Speak module.

This is level 2 of the scaffolding table in `notes/2026-11-27-writing-vision.md`:

| Level | |
|---|---|
| Controlled (sentence builder) | ✅ built |
| **Guided freestyle** | ← this guide |
| True freestyle | later |
| AI-assisted | later, planned separately |

**Decided 2026-12-05 (author):**
- Guided freestyle first.
- **Checks:** spelling via syllables, answer-free grammar rules, self-check against a model answer.
- **The word bank is help, not a requirement.** "Did you use the words" was *not* picked, so nothing checks it.
- **You write the code.** This guide is the shape and the order.

**How to use it:** do the steps in order. Each step has what you're making, the file, hints, and a ✅ check. Ask Claude for a hint or to look at what you wrote.

---

## Step 0: Know what you already have

**Nothing here needs rebuilding.** Four pieces already exist:

| Need | Already in the app | What it does |
|---|---|---|
| Is this a possible syllable? | `parseSyllable` in `src/lib/typingDrill.js` | `'zoo'` → `{ onset: 'z', nucleus: 'oo', tone: '' }`. Not a syllable → `null`. |
| Tone name | `toneName` in `src/lib/typingDrill.js` | a tone letter → its name from the Reference tab's tone table; `''` → `'Mid'` |
| Is this word a noun / adjective / classifier? | `tagOf` in `src/lib/partsOfSpeech.js` | `'zoo'` → `'adjective'`, unknown → `null` |
| Clean up a word | `norm` in `src/lib/grammarHints.js` | `'Heev.'` → `'heev'` |
| Self-assessment buttons | the "How did that sound?" row in `src/components/speak/LessonSteps.jsx` (around line 183) | Got it / Not sure / Try again |

**⚠️ Don't import `src/datasets/hmongSyllables.json` into the app.** It's 3.8 MB, and none of it is annotated yet (every `isWord` is still `null`). `parseSyllable` answers "is this a possible syllable?" with a few lines of code and no file. The JSON becomes useful here later, once HMN-LEX-01 says which syllables are real words (see "Later" at the bottom).

**Try `parseSyllable` before writing anything.** Scratch file `scripts/_try-parse.mjs`:
```js
import { parseSyllable } from '../src/lib/typingDrill.js'
for (const w of ['zoo', 'tsov', 'Kuv', 'heev.', 'xyoo', 'zox', 'Webster', '20']) {
  console.log(w, '→', parseSyllable(w))
}
```
Run it with `node scripts/_try-parse.mjs`.

**✅ Check:** you can say, *before* running it, which ones come back `null`, and why `Webster` and `20` are a problem you'll have to handle in Step 2.

---

## Step 1: The prompts (data, no code)

**What:** a small data file with 3–5 prompts to start.

**Where:** `src/data/writingPrompts.js`

**Shape (one prompt):**
```js
{
  id: 'write-age-1',
  prompt: 'Say how old you are.',            // English, shown to the learner
  wordBank: ['kuv', 'muaj', 'xyoo', 'neesnkaum'],   // help only, never checked
  modelAnswers: ['Kuv muaj neesnkaum xyoo.'],       // YOUR Hmong. More than one is fine.
  concepts: ['age'],                          // which grammar rules apply (Step 3)
}
```

**Hints:**
- **You write the Hmong.** Model answers are what the learner compares against, so they have to be right. No unreviewed GPT sentences (same rule as the builder).
- **Start with prompts for rulings that are settled:** age (`muaj … xyoo`), someone in a place (`nyob hauv`), "went" (`tau mus`), can't (`mus tsis tau`), describing (`Nws zoo heev`).
- **`modelAnswers` is a list** because free writing has more than one right answer. Show all of them.
- **`concepts`** uses short ids. Step 3 decides which rules run from them.

> Course: **03-arrays-and-objects** (an array of objects).

**✅ Check:** `node -e "import('./src/data/writingPrompts.js').then(m => console.log(m.WRITING_PROMPTS.length))"` prints your count.

---

## Step 2: Spelling check (a pure function)

**What:** `checkSpelling(text)`, which returns one entry per word:
```js
checkSpelling('Kuv muaj neesnkaum xyox.')
// [
//   { word: 'Kuv',       ok: true },
//   { word: 'muaj',      ok: true },
//   { word: 'neesnkaum', ok: ??? },   ← see the compound gotcha below
//   { word: 'xyox',      ok: false, reason: 'not-a-syllable' },
// ]
```

**Where:** a new file, `src/lib/writingCheck.js`. Export it.

**Hints:**
- **Split on spaces:** RPA writes each syllable as its own word, so `text.split(/\s+/)` gives you the syllables.
- **Run each through `parseSyllable`.** `null` → `ok: false`.
- **Keep the original word** (with its capital letter) for display. Only use the cleaned version for checking.

**Things that aren't syllables but aren't mistakes either. Decide each one:**
| Typed | Why `parseSyllable` fails | Suggestion |
|---|---|---|
| `20` | digits | skip it: `ok: true, reason: 'number'` |
| `Webster` | an English name | if it starts with a capital and isn't the first word, treat it as a name: `ok: true, reason: 'name'` |
| `neesnkaum`, `phoojywg` | **joined compounds** (your ruling 2026-10-20): two syllables written as one word | try splitting: does the word break into two parseable syllables? If yes, `ok: true`. This is the trickiest part. Leave it for last. |

**A wrong tone letter is often NOT caught here.** `zoo` and `zos` are both possible syllables, so both pass. Only an impossible spelling (`zox`) fails. Catching "possible, but not a real word" needs the annotated lexicon (see "Later"). Say this honestly in the UI: "Spelling: possible Hmong syllables", not "Spelling: correct".

**Test it** with a scratch script, the same as Step 0.

> Course: **02-functions**, **03-arrays-and-objects** (`.split`, `.map`), **04-modules**.

**✅ Check:** `xyox` and `zox` fail; `Kuv`, `20`, `Webster` (mid-sentence) pass.

---

## Step 3: Grammar check, with no answer key

**What:** `checkGrammar(text, prompt)`, which returns a list of issues (empty = nothing found):
```js
[{ id: 'yog-before-adjective', title: '…', body: '…', words: ['yog', 'zoo'] }]
```
Same `{ id, title, body, words }` shape as `grammarHints.js`, so the struggle log can record them later.

**Where:** `src/lib/writingCheck.js`, under `checkSpelling`.

**The big difference from the builder hints:** the builder compares against the answer, so a hint can never be wrong. Here there's no answer. A rule that's always on can fire on a sentence that's actually fine. So there are **two kinds of rules:**

**A. Always on: the pattern is wrong in ANY sentence**
| Rule | Pattern in their text | Ruling |
|---|---|---|
| `yog` before a describing word | `yog` followed by a word `tagOf` calls `'adjective'` | 2026-09-28 |
| `txhob tsis` | `txhob` then `tsis`: always `tsis txhob` | TODO.md, `animals-tiger` fix |
| `tsis` + verb + `tau` | `tsis`, one word, `tau` (`tsis mus tau`) | 2026-09-26: "INCORRECT" |

**B. Only when the prompt is about it (`prompt.concepts`)**
These look at *what's missing*. A missing word only means something when you know what the sentence was supposed to say.
| Concept | Check | Why it can't be always on |
|---|---|---|
| `age` | `xyoo` with no `muaj` in the 4 words before it | `ob xyoo dhau los` (two years ago) is fine without `muaj` |
| `nyob` | `hauv` with `nyob` right before it | possession needs no `nyob`: `Kuv muaj ob tus nus muag hauv kuv tsev neeg` |
| `went` | `tau mus` present | a no-marker past is fine elsewhere (`Naghmo, kuv noj mov ntawm tsev`) |

**Hints:**
- **Read `muajAgeHint`, `nyobHint` and `tauWentHint` in `grammarHints.js` first.** Yours are the same idea with the answer taken away. Compare the two side by side; that's the whole lesson of this step.
- **`norm` every word first,** so `Heev.` and `heev` match.
- **`tagOf` only knows the words in the vocabulary categories.** If it returns `null` for a describing word the learner typed, the `yog` rule stays quiet. That's the right failure: saying nothing beats a wrong warning.
- **Use the rulings' own examples** in the bodies. You can copy the English from `grammarHints.js` and rewrite it.

> Course: **02-functions**, **03-arrays-and-objects** (`.findIndex`, looping with an index).

**✅ Check (scratch script):**
- `Nws yog zoo heev` → `yog-before-adjective`
- `Nws zoo heev` → nothing
- `Kuv neesnkaum xyoo` with `concepts: ['age']` → the age issue
- the same sentence with `concepts: []` → nothing
- `Ob xyoo dhau los` with `concepts: ['age']`: think about what happens, and whether that's OK for an age prompt

---

## Step 4: The screen, prompt + word bank + text box

**What:** a screen showing:
```
Say how old you are.
[kuv] [muaj] [xyoo] [neesnkaum]     ← tap a word to add it to the box
┌──────────────────────────────┐
│ Kuv muaj neesnkaum xyoo      │     ← TextInput
└──────────────────────────────┘
            [ Check ]
```

**Where:** `app/words/writing.jsx` (next to `typing.jsx`). Look at how `typing.jsx` is laid out (`TabScreen`, `Breadcrumbs`, `Button`) and copy that frame.

**State you'll need:** the prompt index, the text, and the check result (`null` until Check).

**⚠️ TextInput settings that matter for Hmong:**
- `autoCorrect={false}`, `spellCheck={false}`, `autoCapitalize="none"`. **Without these, the phone's English keyboard "fixes" Hmong words into English ones and capitalises the first word.** The checker would then flag a change the learner never typed.
- `multiline` so long sentences wrap.

**Word bank taps:** tapping a word appends it to `text` with a space. It's plain string joining: no new state.

**⚠️ The usual NativeWind rules:**
- whole class names only (no `` `bg-${x}` ``);
- **no function `style={...}` on a Pressable** (invisible on the phone);
- the cream card on seafoam look, like every other screen.

> Course: **06-react-mental-model**, **07** (state: `useState`, a controlled `TextInput` with `value` + `onChangeText`).

**✅ Check:** in the browser (`npx expo start --web`), typing works, tapping a word bank chip adds it, and on your phone autocorrect doesn't touch `kuv`.

---

## Step 5: Show the results

**What:** after Check, under the text box:
```
SPELLING   [Kuv] [muaj] [neesnkaum] [xyox ✗]
GRAMMAR    • An age always takes muaj  →  Muaj lesson
```

**Hints:**
- **Spelling row:** reuse the tile look from `CompareRows.jsx` (green / red with ✗). Don't import `CompareRows` itself, because it takes `placed` / `tokens`. Copy its tile styling into a small `SpellingRow` component.
- **Grammar list:** one row per issue, title + body, with a link to the lesson. Look at `GrammarHintCard` for the link pattern (`<Link asChild><Pressable>`).
- **Nothing found ≠ correct.** If there are no issues, say "No spelling or grammar problems found", **not** "Correct". The checks can't see everything. The model answer (Step 6) is what tells them.

**✅ Check:** type `Nws yog zoo heev` and see the `yog` row. Type `xyox` and see a red tile.

---

## Step 6: Model answer + self-check

**What:** below the results:
```
ONE WAY TO SAY IT
Kuv muaj neesnkaum xyoo.

How close was yours?   [Got it]  [Close]  [Not yet]
                                          [ Next ]
```

**Hints:**
- **Copy the shape of the Speak self-assessment row** (`LessonSteps.jsx`, around line 183): an array of `[value, label]` pairs, `.map`ped to Pressables, the selected one filled.
- **Show every model answer** with a heading like "One way to say it", never "The answer". Free writing has more than one.
- **A 3-line rubric** helps them judge honestly. Something like:
  1. Same meaning?
  2. Same word order?
  3. Same tone letters (the last letter of each word)?
- **Don't add up the self-check into a score** (the same reason Speak doesn't: a number people give themselves gets gamed). Store it for later if you like, but don't show a total.
- **Next** moves to the next prompt and clears `text` and the result.

> Course: **06-react-mental-model** (`.map` to JSX), **07** (state).

**✅ Check:** you can go through all your prompts, and each one starts with an empty box.

---

## Step 7: A way in

**Where:** the sentence builder hub, `app/words/sentences/index.jsx`. Add one plain row or link: "Write your own". No new banner (see the no-decorative-banners rule). Look at how "Yours to practise" is laid out and match it.

**✅ Check:** the link opens `/words/writing` on web and phone.

---

## Step 8: Write it down
- A dated note in `notes/`: what you built, the decisions, what's still open.
- Mark the guided-freestyle row in `notes/2026-11-27-writing-vision.md` as ✅.
- Run `npx eslint` on your files, and `npx expo export --platform web` (some native-only things crash on web).

---

## Gotchas (all in one place)
1. **Phone autocorrect** mangles Hmong. Turn it off on the TextInput (Step 4).
2. **Don't ship the 3.8 MB syllable JSON.** `parseSyllable` does the job.
3. **"Possible syllable" isn't "real word".** `zos` for `zoo` passes. Be honest in the UI wording.
4. **Joined compounds** (`neesnkaum`, `phoojywg`) aren't single syllables. Handle them, or at least don't mark them red.
5. **Names and numbers** fail the parser. Skip them on purpose.
6. **A missing-word rule only makes sense when the prompt is about it.** Always-on missing-word rules will fire on correct sentences.
7. **No issues found ≠ correct.** Never say "Correct" from the checks alone.
8. **`tagOf` knows a limited list.** A `null` means "unknown", so stay quiet.

## Later (not in this build)
- **Real-word check:** once HMN-LEX-01 is annotated, build a small list of `isWord: true` syllables (a script that writes a slim file, not the 3.8 MB one) and flag "possible syllable, but not a word". That's when `zos`-for-`zoo` can say "did you mean…?".
- **Save the grammar issues to the struggle log** (`useStruggleLog().record(issue)`); the shape already matches.
- **Revision:** save their sentence, and let them come back and improve it (the vision note's "revision-based learning").
- **True freestyle, AI feedback:** later levels.

## Checklist
- [ ] Step 0: ran `parseSyllable` on the test words and predicted the `null`s
- [ ] Step 1: `writingPrompts.js` with 3–5 prompts, your Hmong
- [ ] Step 2: `checkSpelling`, tested (numbers, names, compounds)
- [ ] Step 3: `checkGrammar`, always-on + prompt-scoped rules, tested
- [ ] Step 4: screen, word bank, TextInput with autocorrect off
- [ ] Step 5: spelling row + grammar list, "No problems found" wording
- [ ] Step 6: model answers + self-check row, Next
- [ ] Step 7: link from the hub
- [ ] Step 8: note, vision-note ✅, eslint, web export
