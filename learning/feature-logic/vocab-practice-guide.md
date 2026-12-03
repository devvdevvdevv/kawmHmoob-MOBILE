# Vocab Practice: how it works, and how to build a step yourself

**Read this before asking.** Part 1 explains how the module is put together.
Part 2 walks you through building the **comprehension step** (hear a Hmong
sentence → build it from word chips), stage by stage, with hints and checks
but no finished code. Part 3 is for when something breaks.

Where it lives: Speak tab → **Vocab** → Pronouns → Kuv.
Engineering record: `notes/2026-11-19-vocab-practice-skeleton.md`.

---

# Part 1 · How the module works

## 1.1 The five files

| file | job | do you edit it? |
|---|---|---|
| `src/data/vocabPractice.js` | **All content.** Topics → sections → lessons → steps. Plain JS, no React. | ✅ often: new steps and lessons |
| `src/components/practice/PracticeSteps.jsx` | The **switch**: `step.type` → which component draws it. Also concept / speak / pick. | ✅ to add a `case` |
| `src/components/practice/ComprehensionStep.jsx` | **Your step.** | ✅ this is where you build |
| `src/components/practice/PracticeRunner.jsx` | The **engine**: which step is showing, feedback bar, retries, saving. | ❌ rarely |
| `app/practice/[lessonId].jsx` | The **screen**: reads the URL, finds the lesson, gates, finish modal (ads). | ❌ rarely |

## 1.2 From tap to screen

```
tap the Kuv card
  → URL /practice/vp-pron-kuv
  → [lessonId].jsx:   useLocalSearchParams()  → 'vp-pron-kuv'   (text from the URL)
                      getPracticeLesson(id)   → { lesson, topic, next }
  → <PracticeRunner lesson={lesson} />
      → shows queue[index]:  <PracticeStep step={…} onResult={handleResult} />
          → switch (step.type) → <ComprehensionStep step={…} onResult={…} />
```

- **Brackets in a file name** (`[lessonId].jsx`) = one file for many URLs. The URL
  carries only a **name**; the screen looks the content up in the data file.
- **Props go down** (lesson → step). **Answers come up** through `onResult`.

## 1.3 A step is an object

```js
{ id: 'comp-kuv-nyob-zoo', type: 'comprehension', item: 'sent-kuv-nyob-zoo',
  hmong: 'Kuv nyob zoo', audio: '/assets/audio/…/kuv-nyob-zoo.mp3' }
```

| field | meaning |
|---|---|
| `id` | which **screen**. Unique inside its lesson. |
| `type` | which **component** draws it (the switch). |
| `item` | which **word or sentence** it tests. Steps testing the same thing share it, so mistakes add up per word. |
| the rest | whatever that type needs. |

## 1.4 The one rule: `onResult`

Every step gets `step` and `onResult` as props, and calls `onResult` **once**:

```
onResult(true)   right   → green bar, +1 right for step.item
onResult(false)  wrong   → red bar, +1 wrong, the step comes back at the end of the lesson
onResult(null)   nothing to grade (concept card, a skip)
```

`onResult` **is** the runner's `handleResult`: the same function, passed down
by reference. Calling it runs the runner's code (`setResult`, `record`, …),
because the function was created inside the runner and remembers its variables
(a **closure**).

**A step never navigates and never saves.** It reports; the runner acts.

## 1.5 Tracking, two layers

| question | where | how |
|---|---|---|
| Did they **finish** it? | `ProgressContext` | `completedSteps`, `completedLessons`, XP |
| What do they get **wrong**? | `src/lib/practiceProgress.js` | `items['sent-kuv-nyob-zoo'] = { right, wrong, last }` |

The runner writes both. You don't touch either from a step.

## 1.6 Who sees what

`PracticeRunner` line ~44:

```js
lesson.steps.filter((s) => admin || IMPLEMENTED_TYPES.includes(s.type))
```

- **Admins** (signed in with an email in `src/lib/admin.js`) see every step.
- **Everyone else** sees only types listed in `IMPLEMENTED_TYPES` (top of PracticeSteps.jsx).

So while you build, test as an admin and leave `'comprehension'` **out** of
the list. Add it when Stage 4 works.

Also: a lesson whose **speak** steps lack `audio` is hidden from non-admins
(`lessonIsReady`).

---

# Part 2 · Build the comprehension step

> **Status 2026-11-22: built.** You did stages 1–4; Claude then finished it on
> request (drag, the word list, contrast). The finished file differs from these
> instructions in one place: chips come from `split(/\s+/)`, not
> `tokenizeSentence`, because "kuv nyob zoo" is a dictionary phrase and came back
> as ONE chip. The stages below are kept as the learning path; use them for the
> next step type (build, match). Record: `notes/2026-11-22-practice-polish-and-reorganisation.md`.
> The Correct / Not quite bar is now a bottom sheet: `feedback-sheet-guide.md`.

**Goal:** the learner hears "Kuv nyob zoo", taps word chips into order, presses
Check, and gets Correct or Not quite.

Work in `ComprehensionStep.jsx`. **Test in the app after every stage.**
Each stage has a goal, what to learn, hints, and a "done when" check.

## Stage 1 · The card ✅ done

Card + label + `<AudioButton>` + a 🧪 test button calling `onResult(true)`.
It proved the wiring works.

---

## Stage 2 · Show the chips

**Goal:** the words appear as tappable boxes, in a random order.

**You'll learn:** `.map` with an index, objects in arrays, `useMemo`.

**Steps**

1. **Uncomment the imports** at the top of the file that you need now.
2. **Split the sentence.** `tokenizeSentence(step.hmong)` returns an array of
   strings. Before using it, open `src/lib/sentenceBuilder.js`, find it, and
   answer: what happens to the `?` in "Koj nyob licas?"
3. **Give each word an id.** Turn `['Kuv', 'nyob', 'zoo']` into
   `[{ id: 0, text: 'Kuv' }, …]`.
   - Hint: `.map((text, i) => …)`. The second argument is the position.
   - Hint: to return an object from an arrow function in one line, wrap it in
     parentheses: `=> ({ … })`. Without them, `{` is read as a function body.
     (See `learning/concepts/arrow-function-bodies-and-handlers.md`.)
   - **Why ids at all?** A sentence can repeat a word. Two chips that both say
     "zoo" must still be told apart when one is tapped.
4. **Shuffle once.** Wrap steps 2–3 plus `shuffle(...)` in
   `useMemo(() => …, [step.id])`.
   - Look at PickStep in PracticeSteps.jsx; it does exactly this.
   - **Why useMemo?** Without it, the chips reshuffle on every render, which
     means every tap, and the boxes jump under the learner's finger.
5. **Draw them.** A `<View className="flex-row flex-wrap gap-2">` containing one
   `<Pressable>` per chip, each with a `<Text>`. Every item in a `.map` needs a
   `key=`; use the chip's `id`.
   - ⚠️ Use a static `className` string on Pressable, never a `style={() => …}`
     function (it renders invisible on phones in this app).

**Done when:** 3 chips appear, in a different order each time you re-enter the
step. Tapping does nothing yet.

**Self-check:** why is `key={chip.id}` better than `key={chip.text}`?

---

## Stage 3 · Tap to move

**Goal:** tap a chip and it moves up into the answer row; tap it there and it
goes back.

**You'll learn:** state as an array, spread, `.filter`, derived values.

**Steps**

1. **One piece of state:** the chips the learner has placed, in tap order.
   `const [placed, setPlaced] = useState([])`
2. **The pool is calculated, not stored.** Pool = every chip that is **not**
   in `placed`.
   - Hint: `.filter` plus `.some` (is there a placed chip with this id?).
   - **Why not a second state?** Two arrays that must always add up to the
     whole set *will* drift apart one day. One source of truth.
3. **Tap in the pool → add to the end of `placed`.**
   - Hint: never change the array in place (`placed.push` ❌). Make a new one:
     spread the old into it, then add the chip.
4. **Tap in the answer row → remove it from `placed`.**
   - Hint: `.filter` by id, keeping everything except the tapped chip.
5. **Draw two rows:** the answer row (from `placed`) above the pool. Give the
   answer row a minimum height so it doesn't collapse to nothing when empty.

**Done when:** you can tap "Kuv nyob zoo" together in any order, and tap
chips back down.

**Self-check:** if you `console.log(placed)` after tapping Kuv then zoo, what
should it print?

---

## Stage 4 · Check the answer

**Goal:** Check → the runner shows Correct or Not quite; chips lock.

**You'll learn:** a boolean "locked" state, guard clauses, reusing a helper.

**Steps**

1. **A Check button**, disabled until every chip is placed.
   - Hint: compare two `.length`s.
2. **Is it right?** Use `isSentenceCorrect(placed, exercise)` from
   sentenceBuilder.js. **Read its comment first**, then answer:
   - what shape does it expect `placed` to be? (Does yours match?)
   - what must `exercise` contain? (Hint: `exercise.tokens`. What do you already
     have that is an array of the sentence's words in order?)
   - why does it compare the joined **string** and not chip by chip?
3. **Report once:** `onResult(isCorrect)`.
4. **Lock it.** A `checked` state, set when Check is pressed. At the top of both
   tap handlers and the Check handler: if `checked`, return early.
   PickStep does the same with `if (chosen) return`.
5. **Clean up:** delete the 🧪 test button.
6. **Release it:** add `'comprehension'` to `IMPLEMENTED_TYPES`.

**Done when:**
- [ ] right order → green "Correct!"
- [ ] wrong order → red "Not quite", and the step appears again at the end
- [ ] after checking, tapping chips does nothing
- [ ] the topic screen shows "1 word to review" after a wrong answer

---

## Stage 5 · Optional upgrades (later)

Pick any, in any order.

- **Show their sentence vs the correct one** when wrong (the plan asks for this).
  You have both: `placed` and the tokens.
- **Tap a word for its definition:** the sheet is
  `src/components/reading/WordSheet.jsx`, fed by `src/lib/defineToken.js`. See
  how the story reader uses them.
- **Decoy chips** (extra wrong words): `decoysFor` in sentenceBuilder.js.
  Remember to exclude decoys when checking "all placed".
- **English after answering:** add `english` to the data and show it once `checked`.
- **More directions:** Hmong audio → English chips. Same component; what changes?

---

# Part 3 · When something breaks

| symptom | likely cause | check |
|---|---|---|
| Step doesn't appear at all | not admin, and type not in `IMPLEMENTED_TYPES` | is the "🚧 build" stub visible? If not, you're not signed in as admin |
| Dashed box "No UI for step type" | `type` in the data doesn't match the `case` | spelling, both places |
| Blank card, nothing drawn | component has no `return` | every component must `return (…)` |
| Red screen "X is not defined" | missing import, or an import still commented out | top of the file |
| Chips reshuffle on every tap | shuffle not inside `useMemo` | Stage 2, step 4 |
| Tapping one "zoo" moves both | chips compared by text, not id | Stage 2, step 3 |
| A chip appears in both rows | pool not filtered against `placed` | Stage 3, step 2 |
| Check always says wrong | wrong argument shapes for `isSentenceCorrect` | `console.log` both arguments |
| Continue never unlocks | `onResult` never called | add a `console.log` right before it |
| Green bar, then answers still change | no lock after checking | Stage 4, step 4 |
| Old code still running | app not reloaded | press `r` in the Metro terminal |

**Debug habit:** when unsure what a value is, `console.log('label', value)` and
read the Metro terminal. Remove the log after.

---

# Part 4 · Adding content (no code)

All in `src/data/vocabPractice.js`:

- **A step:** add an object to a lesson's `steps: [ … ]`.
- **A lesson** (e.g. Wb): copy `lessonKuv`, rename it and its ids, then add it to
  the section's `lessons: [ … ]`.
- **A topic:** add an object to `practiceTopics`. Leave out `free: true` and it's Pro.
- Hmong is yours; leave `audio: ''` until recorded (that lesson stays admin-only).

---

## Concepts used here, and where to read more

| concept | where |
|---|---|
| props down, callbacks up | `js-ts-course/` (components and props), and §1.4 above |
| context (ProgressContext) | `js-ts-course/09-context-and-providers.md` |
| `.map` / `.filter` / spread | `js-ts-course/` arrays lesson |
| arrow bodies `=> ({ })` | `learning/concepts/arrow-function-bodies-and-handlers.md` |
| `useMemo` / `useState` | PickStep in PracticeSteps.jsx is the worked example |
| dynamic routes `[id].jsx` | §1.2 above |
