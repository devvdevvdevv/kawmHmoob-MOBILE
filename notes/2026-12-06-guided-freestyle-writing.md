# Guided freestyle writing: built (2026-12-06)

The author asked about free writing, picked **guided freestyle**, and then, releasing soon, said **"Write it for me now"**. Claude built it from `learning/feature-logic/guided-freestyle-writing-guide.md`, with every part commented so the author can learn it later. This is level 2 of the scaffolding in `notes/2026-11-27-writing-vision.md`.

> **⚠️ ADMIN ONLY since 2026-12-06** (author: *"comment out the sentence writer for non-admin"*). Both the hub card (`isAdmin(user) &&` in `app/words/sentences/index.jsx`) and the route (`<AdminGate>` in `app/words/writing.jsx`) are gated. A learner typing `/words/writing` sees the admin lock. **To ship it:** remove both. The `PaywallGate` inside then makes it Pro.

## What the learner sees
**Sentence builder hub → "Write your own"** (a card under Build by grammar) → `/words/writing`:
1. **A prompt** in English ("Say that you are twenty years old."), a **word bank** to tap, and a **text box**.
2. **Check** shows:
   - **Spelling:** a tile per word, green or red ✗, headed "possible Hmong syllables";
   - **Grammar:** any settled ruling they broke, each with a link to its lesson;
   - or "No spelling or grammar problems found", **never "Correct"**.
3. **"One way to say it"** (the model answer), a 3-line rubric (same meaning? same order? same tone letters?), a **Got it / Close / Not yet** self-check, and **Next**.
4. **The box stays editable after Check** ("Check again"), so they can fix and re-check.
5. **After the last prompt:** "You wrote N sentences", Write them again, Back to the sentence builder.

## The files
| File | What |
|---|---|
| `src/data/writingPrompts.js` (new) | `WRITING_PROMPTS`: 10 prompts. Each has `prompt`, `wordBank`, `modelAnswers`, `concepts`, `from`. |
| `src/lib/writingCheck.js` (new) | `checkSpelling(text)` and `checkGrammar(text, prompt)`. Pure functions, no React. |
| `app/words/writing.jsx` (new) | The screen. Pro, via `PaywallGate`. |
| `app/words/sentences/index.jsx` | The "Write your own" card. Its subtitle says "Part of KawmHmong Pro" for free users. |

## Decisions
- **The Hmong is all already reviewed.** No new Hmong was written. Every model answer is a sentence the app already teaches outside the AI-draft pool, or the author's example from a ruling. `from` on each prompt says which. The English prompts are Claude drafts.
- **The word bank is help only.** Nothing checks it was used (author, 2026-12-05).
- **Pro.** The free tier is the first seven path units only (2026-09-28), so a new practice mode is Pro. **To make it free:** remove the `<PaywallGate>` wrapper in `writing.jsx`'s default export, and the "Part of KawmHmong Pro" subtitle on the hub card.
- **Spelling = possible syllables, not real words.** It uses `parseSyllable` from `typingDrill.js`. It does **not** load the 3.8 MB `hmongSyllables.json`. `zos` typed for `zoo` passes, because both are possible syllables. A real-word check needs HMN-LEX-01's annotations (every `isWord` is still `null`).
  - **Also passes on purpose:**
    - numbers (`20`);
    - joined compounds that split into two syllables (`naghmo`, `phoojywg`, `neesnkaum`);
    - a capitalised non-syllable mid-sentence, treated as a name (`Webster`).
- **Two kinds of grammar rule** (the main idea; see the top of `writingCheck.js`):
  - **Always on** (wrong in any sentence):
    - `yog` + describing word;
    - `txhob tsis`;
    - `tsis` + verb + `tau`;
    - `heev`/`kawg` before a describing word.
  - **Only when the prompt is about it** (`concepts`):
    - `age` (`muaj … xyoo`);
    - `nyob` (`nyob hauv`);
    - `went` (`tau mus`; `mus tau` gets the author's "ability" wording);
    - `cant`, `not-yet` (where `tsis tau` goes);
    - `pointer` (`no`/`ntawd`/`ko` after the noun).

    A missing word only means something when you know what the sentence should say, e.g. `ob xyoo dhau los` is fine without `muaj`.
- **Issue ids match `grammarHints.js`** where it's the same mistake, so the saved struggle log ("Mistakes you make most") counts the builder and writing together. **Only the first Check per prompt is logged,** so re-checking after a fix doesn't double-count.
- **The self-check isn't scored or saved,** the same as Speak. A number people give themselves gets gamed.

## Checked
- **Scratch test, 42 checks, all pass:**
  - every model answer comes back clean (spelling + grammar, with its own concepts);
  - typos (`xyox`, `zox`) are caught;
  - numbers, names and compounds pass;
  - each always-on and scoped rule fires on its mistake and stays quiet on correct Hmong (`Nws yog ib tug neeg zoo`, `Hnub no kuv mus`).
- `npx eslint` on all changed files: clean.
- `npx expo export --platform web`: builds.
- **Not tried by hand yet,** in the browser or on a phone.

## Open
- [ ] **Try it by hand** (web + phone):
  - get one wrong of each kind;
  - tap word bank words;
  - Check again after fixing;
  - finish all 10;
  - check "Mistakes you make most" on the hub;
  - **on the phone, confirm autocorrect doesn't touch `kuv`**.
- [ ] **Author:** rewrite the English prompts and issue text in your own words, and add prompts (copy one in `writingPrompts.js`, your Hmong).
- [ ] **Decide:** Pro only, or a few prompts free as a taster?
- [ ] **Later:** the real-word spelling check once HMN-LEX-01 is annotated; saving sentences for revision; true freestyle.
