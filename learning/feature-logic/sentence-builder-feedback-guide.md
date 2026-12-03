# Sentence builder feedback: a build-it-yourself guide (2026-11-27)

**Goal:** when a learner gets a sentence wrong, show **their** sentence next to the **correct** one, coloured word by word, with an explanation that fits the sentence. Then add a friendly "grammar in this sentence" drop-down.

The bigger plan is in `notes/2026-11-27-writing-vision.md`. This guide is just the build.

**How to use it:** work through the steps in order. Each step lists what you're making, the file it goes in, hints, and a check that tells you it works. The JS course lessons that cover each skill are named as you go. Ask Claude when you're stuck: for a hint, or to look at what you wrote.

---

## Step 0: Know what you have when Check is pressed

Open `app/words/sentences/[groupId].jsx` and find `const check = () => {` (around line 317). When the learner presses Check, two things are in hand:

```
exercise.tokens   the answer, as an array of strings
                  ['Tus', 'aub', 'no', 'loj', 'heev']

placed            what the learner built, as an array of chip OBJECTS
                  [{ id: 'x-0', text: 'Tus' }, { id: 'x-1', text: 'aub' },
                   { id: 'x-3', text: 'loj' }, { id: 'x-2', text: 'no' },
                   { id: 'x-4', text: 'heev' }]
```

A decoy chip (a trick word) has `-decoy-` in its id, for example `x-decoy-0`.

**`placed` is still there after Check.** It's only cleared when `next()` runs. So the result panel can show the learner's build: nothing new needs saving.

**What exists already, in `src/lib/sentenceBuilder.js`:**
- **`isSentenceCorrect`** compares the two as whole strings.
- **`wordAccuracy`** walks both arrays slot by slot and counts the matches. **Read this function first.** Step 1 is almost the same loop.

> Course: **03-arrays-and-objects** (arrays of objects, `.map`).

**✅ Check:** you can explain, out loud, what `placed[2].text` is in the example above. It's `'loj'`, and the answer has `'no'` in that slot.

---

## Step 1: A pure function that marks each word right or wrong

**What:** `compareBuild(placed, tokens)`, which returns one entry per slot:

```js
[
  { text: 'Tus',  ok: true },
  { text: 'aub',  ok: true },
  { text: 'loj',  ok: false },   // the answer has 'no' here
  { text: 'no',   ok: false },   // the answer has 'loj' here
  { text: 'heev', ok: true },
]
```

**Where:** `src/lib/sentenceBuilder.js`, just under `wordAccuracy`. Export it.

**Hints:**
- **Start from `wordAccuracy`.** It's the same `for` loop, but instead of `correct++` you `push` an object into an array, then return the array.
- **Compare lowercased text,** the way `wordAccuracy` does (`'Tus'` vs `'tus'` is still right).
- **A "pure" function** only reads its inputs and returns a value. No state, no React. That makes it easy to test on its own, which is the next part.
- **Also add `isDecoy`** to each entry: `placed[i].id.includes('-decoy-')`. Step 5 uses it.

**Test it without the app.** Make a scratch file, e.g. `scripts/_try-compare.mjs`:

```js
import { compareBuild } from '../src/lib/sentenceBuilder.js'
const tokens = ['Tus', 'aub', 'no', 'loj', 'heev']
const placed = ['Tus', 'aub', 'loj', 'no', 'heev'].map((text, i) => ({ id: 'x-' + i, text }))
console.log(compareBuild(placed, tokens))
```

Run it with `node scripts/_try-compare.mjs`, and delete it when done.

> Course: **02-functions**, **04-modules** (export / import).

**✅ Check:** the console prints `ok: false` for exactly `loj` and `no`.

---

## Step 2: The UI, two rows of coloured tiles

**What:** a small component `CompareRows({ placed, tokens })` that draws:

```
YOU BUILT    [Tus] [aub] [loj] [no] [heev]
                          red   red
CORRECT      [Tus] [aub] [no] [loj] [heev]
                          green green
```

**Where:** first in `[groupId].jsx`, next to `Chip` and `Legend` at the bottom of the file. Once it works, move it to its own file, `src/components/sentences/CompareRows.jsx`.

**Colours:**
- **"You built" row:** red for `ok: false`, green for `ok: true`.
- **"Correct" row:** highlight (green, bold) the slots the learner got **wrong**, so their eye goes to the fix. Keep the right slots plain.

**Hints:**
- **Call `compareBuild` inside the component** and `.map` over the result to render one tile per word. Each tile needs a `key`: use the index.
- **Reuse the tile look.** The file already has `const TILE = { borderWidth: 2, borderBottomWidth: 5, maxWidth: '100%' }`. Use a smaller version (`text-base`, `px-3 py-1.5`), because these are a summary, not buttons.
- **Rows wrap:** `flex-row flex-wrap gap-2`.
- **Label each row** with the app's `Eyebrow` component (already imported in this file).

**⚠️ Three NativeWind rules that will bite you:**
1. **Write whole class names.** `ok ? 'bg-emerald-50 border-emerald-600' : 'bg-red-50 border-red-500'` works. `` `bg-${colour}-50` `` does **not**: Tailwind only keeps classes it can see written out in full.
2. **Use shades the app already uses.** Safe ones: `bg-emerald-50`, `bg-emerald-100`, `border-emerald-500`, `text-emerald-800`, `bg-red-50`, `bg-red-100`, `border-red-500`, `text-red-700`, `text-red-900`.
3. **No function `style={...}`** on a Pressable. It renders invisible on the phone. Plain style objects only.

**Don't rely on colour alone.** Around 1 in 12 men are red/green colour-blind. Add a mark too: ✗ on red tiles, or underline/strike them. That's one extra `<Text>` per tile.

> Course: **06-react-mental-model** (components, props, `.map` to JSX).

**✅ Check:** render it temporarily somewhere you can see it, even at the top of the screen with hard-coded `placed` / `tokens`, and look at it in the browser (`npx expo start --web`).

---

## Step 3: Put it in the result panel

**Where:** in `[groupId].jsx`, the `{result && ( … )}` block (around line 666). Right now a wrong answer shows, in order:
1. "Not quite"
2. "N of M words in the right spot"
3. **the correct Hmong** (big serif)
4. English
5. Next sentence button
6. the hint card, the word list…

**What to do:**
- **Only when `result === 'incorrect'`,** render `<CompareRows placed={placed} tokens={exercise.tokens} />` under "Not quite".
- **Decide what happens to the big Hmong line.** On a wrong answer the "Correct" row now shows it, so you could hide it there. **Comment it out with a note; don't delete it** (the app's house rule). Keep it on a correct answer.
- **Keep Next sentence close to the top.** The comment at line ~702 explains why: it used to fall off the screen. Two compact rows are fine, but don't push the button down further than they need.

**✅ Check, in the browser:**
- **Swap two words:** exactly those two go red.
- **Build it right:** no compare rows, just the green panel as before.
- **Lint:** `npx eslint "app/words/sentences/[groupId].jsx"` is clean.

🎉 **This is the UI fix.** Steps 4–7 make it smarter.

---

## Step 4 (stretch): Why slot-by-slot isn't enough

Try this: the answer is `Kuv lub npe hu ua Chai`, and the learner leaves out `lub`:

```
answer   Kuv  lub  npe  hu   ua   Chai
built    Kuv  npe  hu   ua   Chai  ...
```

Every word after `Kuv` is now one slot off, so **all of them go red**, even though the learner got the order right and only missed one word. That's discouraging and wrong.

**The fix** is a classic algorithm: the **longest common subsequence** (LCS). In plain words: *find the longest list of words that appear in both sentences in the same order. Those are green; everything else is red.* For the example, that's `Kuv npe hu ua Chai`, so only the missing `lub` is marked.

**How it works:** build a table where row = a word of the answer and column = a word of the build. Each cell holds "how long the common run is up to here". Then walk back from the corner to read off which words matched.

- **Size:** about 20 lines of code.
- **Test it first:** with the Step 1 scratch-script approach, before touching the UI.
- **Same output:** keep the same `{ text, ok }` shape, and `CompareRows` won't need to change at all. That's the payoff of Step 1 being a separate pure function.

**Optional:** ask Claude to explain LCS with a drawn table before you write it.

---

## Step 5: Explanations that fit the sentence

**Where it lives today:** `src/lib/grammarHints.js`. Read the whole file; it's short.

- **The rules:** `RULES` is a list of plain objects, and each rule is "word type A should come before word type B". There are two today: classifier before noun, and adjective after noun.
- **When it fires:** `grammarHint()` fires a rule only when the learner actually put B before A.
- **How it's shown:** the screen renders the result in `GrammarHintCard`.

### 5a. Add your own order rule

Same shape as the two existing ones. Good candidates come from your rulings and the high-frequency list:
- **number before classifier** (`ob tus aub`)
- **pronoun before verb**
- **the verb before `tsis tau`** for "can't"

To add one, copy a rule object and change `before`, `after`, `title`, `body`, `lessonHref`.

- **Word types:** `before` / `after` are word types that `tagOf(word)` returns, from `src/lib/partsOfSpeech.js`. Open that file to see which types exist.

### 5b. A new kind of rule: "you picked the trick word"

In the To be / Coming & going / This & that drills, a wrong answer is usually a **decoy**: the learner chose `yog` where the answer says `hu ua`. Step 1's `isDecoy` tells you which chip it was.

- **Make a small map of explanations,** keyed by "chosen → correct":

  ```js
  const TRICK_EXPLAIN = {
    'yog→hu ua': 'For a name, use hu ua (“is called”): Kuv lub npe hu ua …',
    'muaj→nyob': '…',
  }
  ```

- **Write the text yourself.** It's your Hmong and your explanation. Your rulings already give several:
  - yog only before a noun
  - muaj for age
  - nyob for a being in a place
- **In `grammarHint`,** check for a decoy first: if a placed chip is a decoy, look up `'<decoy>→<the word that should be there>'` and return a hint built from it.
- **The hint card** then shows it unchanged.

### 5c. Mark the culprit

Return the rule's `words` (the hint already does this: `words: [a, b]`) and pass them to `CompareRows`. Tiles whose text is in that list get a thicker red border or a small label. Now the colour and the explanation point at the same words.

> Course: **03-arrays-and-objects** (lookup objects), **02-functions**.

**✅ Check:**
- In the To be drill, pick the wrong one of `yog` / `hu ua` on purpose. Your explanation appears, and the decoy tile is marked.

---

## Step 6: The friendly drop-down while building

> **✅ Built 2026-12-02** as `src/components/sentences/SentenceGrammar.jsx`. **Moved into the result panel** (after Check), not above the tray: some blurbs name words, which hinted at the answer while building. See `notes/2026-12-02-sentence-builder-feedback.md`.

**What:** a closed "Grammar in this sentence" row above the answer tray. Opening it lists the concepts the sentence uses, with one line each.

**You already have the parts:**
- **`conceptsOf(exercise.hmong)`** (`src/lib/sentenceBuilder.js`, ~line 656) gives the concept ids for any sentence.
- **`GRAMMAR_CONCEPTS`** (~line 644) gives each id's `title` and `blurb`.
- **`Collapsible`** (`src/components/common/Collapsible.jsx`) is the drop-down. It's the same one the path intro uses.

**Hints:**
- **Don't give the answer away.** Show the concept names and the general rule ("describing words come after the noun"), not this sentence's words. The blurbs are general already; check each one you show.
- **Show nothing** when `conceptsOf` returns an empty list.
- **Closed by default.** It's help on demand, not a wall of text before every sentence.
- **Later:** the blurbs can become your own words. Make a `CONCEPT_TIPS` map in a new data file, the same idea as `src/data/grammarContext.js`.

> Course: **07-state-and-effects** (Collapsible keeps its own open / closed state).

---

## Step 7 (later): Log what they struggle with

> **✅ Saved too (2026-12-02):** `src/lib/struggleLog.js` keeps the running total, and the sentence builder hub shows it as "Mistakes you make most". Read it next to `src/lib/practicePool.js`: they're the same machine with different data.
>
> **✅ Built by Claude 2026-12-02** (session only, not saved yet), for you to learn from later. Look for `struggles` in `app/words/sentences/[groupId].jsx`: the state (~line 273), `check()`, `start()`, and "What tripped you up" on the finish screen. Every line is commented, and `notes/2026-12-02-sentence-builder-feedback.md` → "How the struggle log works" walks through it piece by piece. Also done the same day: `CompareRows` now uses `compareBuildLcs`.

**What:** each time a hint fires, count its `id`, for example `{ 'adjective-after-noun': 3, 'yog→hu ua': 2 }`.

**Start simple:**
- **Keep it in state:** a `useState({})` in the builder.
- **Show it at the end:** on the results screen, "You mixed up yog and hu ua 2 times".
- **Then make it stick:** copy the pattern of `src/lib/practicePool.js`, which saves to AsyncStorage per user and is what the Foundations struggle log uses. That turns it into "Practise these" sessions, which is the vision note's "practise what you struggle with".

> Course: **07-state-and-effects**, **05-async** (AsyncStorage).

---

## Order of work, short version

| # | What | Size |
|---|---|---|
| 1 | `compareBuild()` + scratch test | small |
| 2 | `CompareRows` component | medium |
| 3 | wired into the result panel | **= the UI fix** |
| 4 | LCS upgrade (stretch) | medium |
| 5 | your rules + trick-word explanations | medium, mostly writing |
| 6 | "Grammar in this sentence" drop-down | small |
| 7 | struggle log | medium |

**After each step:**
- **Look in the browser** (`npx expo start --web`).
- **Lint the file.**
- **Before calling it done:** `npx expo export --platform web` (memory: native-only APIs crash on web).
