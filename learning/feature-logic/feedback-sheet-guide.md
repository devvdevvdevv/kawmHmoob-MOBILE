# The feedback sheet: "Correct! / Not quite + Continue" from the bottom

Added 2026-11-22. In Vocab Practice, the moment a step is answered, a panel
slides up from the bottom of the screen: green **Correct!**, red **Not quite**
(with the answer), or plain for steps with nothing to grade. Its **Continue**
button moves the lesson on. This guide explains how it works, why it's built
this way, and how to change it.

Files:

| file | job |
|---|---|
| `src/components/practice/FeedbackSheet.jsx` | **The sheet.** Draws it, animates it. Knows nothing about the lesson. |
| `src/components/practice/PracticeRunner.jsx` | **Decides what the sheet says.** Hands it up through `onFeedback`. |
| `app/practice/[lessonId].jsx` | **Holds it and draws it**, outside the scroll area. |

---

## 1. What the learner sees

```
┌───────────────────────────┐
│ Pronouns › Kuv            │
│ ▓▓▓▓▓▓▓░░░░░  progress    │
│                           │
│   [ the step: chips… ]    │   ← still scrollable behind the sheet
│   Words in this sentence ▾│
│                           │
├───────────────────────────┤ ← slides up when answered
│ Not quite                 │
│ Answer: Kuv nyob zoo      │
│ We'll come back to this…  │
│ [        Continue       ] │
└───────────────────────────┘
```

| step answered with | sheet |
|---|---|
| `onResult(true)` | green, "Correct!", Continue |
| `onResult(false)` | red, "Not quite", the answer, "We'll come back to this one" (not on a retry), Continue |
| `onResult(null)` | plain cream, just Continue (concept cards, "Can't speak now") |
| not answered yet | no sheet |

On the last step the button says **Finish**. Pressing it opens the lesson
complete modal, and the sheet slides away.

---

## 2. The big idea: three layers, each with one job

```
[lessonId].jsx   (the SCREEN)      holds `feedback` state, draws <FeedbackSheet>
    │  passes onFeedback={setFeedback}           ▲
    ▼                                            │ onFeedback({ step, result, last, onContinue })
PracticeRunner   (the ENGINE)      knows the answer, the queue, what Continue does
    │  passes onResult                           ▲
    ▼                                            │ onResult(true | false | null)
ComprehensionStep etc. (a STEP)    judges the answer
```

It's the **same pattern twice**: a child reports up through a function prop,
and the parent decides what to do.

- The step tells the runner "right / wrong" through `onResult`.
- The runner tells the screen "show this" through `onFeedback`.

Nothing in a step changed. Steps still just call `onResult` once.

---

## 3. Why the screen draws it, not the runner

The runner lives **inside `<TabScreen>`**, and TabScreen is a **ScrollView**.

Anything absolutely positioned inside a ScrollView is positioned against the
**content**, not the screen. `bottom: 0` there means "the bottom of the whole
page", and it scrolls away with everything else.

So the sheet has to be drawn **outside** the ScrollView, as a sibling of
`<TabScreen>`:

```jsx
<>
  <TabScreen>
    …
    <PracticeRunner onFeedback={setFeedback} />   ← inside the scroll
  </TabScreen>

  <FeedbackSheet feedback={finished ? null : feedback} />   ← outside: pinned to the screen
  <ConfirmModal … />
  <LessonCompleteModal … />
</>
```

The modals there (`ConfirmModal`, `LessonCompleteModal`) sit outside for the
same reason.

**But the runner has the information.** So the runner **lifts it up**: it
calls `onFeedback(...)` and the screen stores it in state. This is called
**lifting state up**: when a sibling needs to see something, move it to the
parent they share.

---

## 4. Why not a React Native `<Modal>`

You asked for "an external modal", and it looks like one, but it isn't a `<Modal>`:

1. **On this build, a Modal's buttons render under the Android nav bar.**
   `LessonCompleteModal.jsx` and `PageInfoModal.jsx` avoid `<Modal>` for this
   reason (see the comment at the top of each).
2. **A Modal blocks everything behind it.** After a comprehension step, the
   learner should still be able to open **"Words in this sentence"** and tap
   into the dictionary. This sheet has **no dark backdrop** and only covers the
   bottom strip, so the page behind it still works.
3. Inside a Modal, themed NativeWind colours (`bg-cream-50`) come out
   transparent. See the long comment in `src/components/reading/WordSheet.jsx`.

So it's a plain `Animated.View` with `position: 'absolute', bottom: 0`.

---

## 5. Walkthrough: one answer, start to finish

1. The learner presses **Check**. `ComprehensionStep` calls `onResult(false)`.
2. `onResult` **is** the runner's `handleResult`. It sets `result = false`,
   logs the miss, and queues a retry.
3. The runner re-renders. Now `answered` is `true`.
4. The runner's **effect** notices `answered` / `result` changed and calls:
   ```js
   onFeedback({ step, result: false, last: false, onContinue: () => nextRef.current?.() })
   ```
5. `onFeedback` **is** the screen's `setFeedback`, so the screen re-renders with
   `feedback` filled in.
6. `<FeedbackSheet feedback={…}>` is no longer `null`, so it mounts, and its
   `entering={SlideInDown}` plays: it slides up.
7. The learner presses **Continue** and the sheet calls `onContinue()`.
8. That calls the runner's `next()`: save the step, move `index` on, set
   `result` back to `undefined`.
9. `answered` is `false` again. The effect calls `onFeedback(null)`, the sheet
   unmounts, and its `exiting={SlideOutDown}` plays.
10. The new step slides in from the right (the runner's `SlideInRight`).

---

## 6. The tricky part: `nextRef` (why not pass `next` directly?)

`next` is a plain function **re-created on every render**. Each copy remembers
the `index`, `queue` and `tally` **of the render that made it** (a closure).

If the runner handed `next` itself to the screen, the sheet would hold
whichever copy was current **when the effect last ran**. If anything changed
after that, Continue would act on old numbers.

The fix:

```js
const nextRef = useRef(null)
…
nextRef.current = next                         // every render: point at the newest next
…
onContinue: () => nextRef.current?.()          // the sheet calls THROUGH the ref
```

A **ref** is a box that survives re-renders and can be updated without
causing one. The sheet holds a tiny wrapper that always looks in the box, and
the box always holds the newest `next`.

(See `learning/concepts/useref-vs-usestate.md` for refs in general.)

---

## 7. The effect, line by line

```js
const external = typeof onFeedback === 'function'
useEffect(() => {
  if (!external) return
  onFeedback(answered && step ? { step, result, last, onContinue: () => nextRef.current?.() } : null)
}, [external, onFeedback, answered, step, result, last])
```

- **`external`**: was an `onFeedback` passed in? If not, the runner falls back
  to drawing the **old inline bar + button** itself. Nothing breaks if another
  screen uses the runner without a sheet.
- **Why an effect, not inside `handleResult`?** `handleResult` runs *before*
  React has applied the new state, so `last` there would still be the old
  value. (A wrong answer adds a retry, so the step that *was* last no longer
  is.) The effect runs **after** the render, when every value is settled.
- **The dependency list**: re-send whenever any of these change. Any change
  to what the sheet shows triggers it.
- **It must sit above `if (!step) return …`**: hooks can never be behind an
  early return (the hook order must be the same every render).

---

## 8. The animation

```jsx
<Animated.View
  key={step.id}
  entering={SlideInDown.duration(240)}
  exiting={SlideOutDown.duration(180)}
  style={{ position: 'absolute', left: 0, right: 0,
           bottom: TAB_BAR_HEIGHT + Math.max(insets.bottom, 8),
           zIndex: 50, elevation: 50 }}
>
```

- **`bottom` is the top of the tab bar, not 0.** The app's `GlobalTabBar` floats
  over the bottom of **every** screen, and it's drawn later, at the root, so
  it covers anything under it. The first version used `bottom: 0` and slid up
  **behind** the bar, so you couldn't see it. The bar's height is
  `TAB_BAR_HEIGHT` (62) plus the safe-area inset (at least 8), the same sum
  GlobalTabBar.jsx uses, so the sheet sits exactly on top of it.

- **`entering` / `exiting`** are Reanimated **layout animations**. They play when
  the view **mounts** or **unmounts**. That's why the sheet is shown by
  rendering it (or `return null`), not by toggling opacity.
- **`key={step.id}`**: each step gets a **new** sheet. Going from one answer to
  the next, the old one slides down and a fresh one slides up.
- **`zIndex` + `elevation`**: draw above the page. `elevation` is Android's
  version. The finish/confirm modals use 9999, so they still cover the sheet.
- **`style`, not `className`, on the `Animated.View`**: NativeWind doesn't
  process `className` on Animated components
  (`learning/concepts/nativewind-classname-on-third-party.md`). The plain
  `View`s inside use `className` as usual.

---

## 9. Spacing: not hiding the step

The sheet covers about 200px of the bottom. Without help, the end of a step
(e.g. the word list) would be stuck behind it.

So while answered, the runner adds an empty spacer at the end of the scroll
content:

```jsx
answered ? <View style={{ height: 200 }} /> : null
```

The learner can scroll the last lines up above the sheet. If you make the sheet
taller, raise this number too.

The sheet doesn't need its own safe-area padding. It sits on top of the tab
bar, and the tab bar already clears the home indicator / gesture bar.

---

## 10. How to change things

| want | where |
|---|---|
| different colours | `PANEL` in FeedbackSheet.jsx (write full class names, e.g. `bg-emerald-100`) |
| different words ("Nice!", "Try again") | the `<Text>`s in FeedbackSheet.jsx |
| faster or slower slide | `.duration(240)` / `.duration(180)` |
| a bounce | `SlideInDown.springify()` instead of `.duration(...)` |
| show the English after answering | add `english` to the step data, then a `<Text>` in the sheet when `step.english` |
| a sound on correct / wrong | in the sheet, a `useEffect` on `tone` (expo-audio) |
| the old inline bar back | remove `onFeedback={setFeedback}` from the screen. The runner falls back by itself |

---

## 11. When something breaks

| symptom | likely cause | check |
|---|---|---|
| No sheet at all | `onFeedback` not passed, or the sheet isn't rendered | both lines in `[lessonId].jsx` |
| Sheet hidden behind the tab bar | `bottom: 0` | §8: `bottom` must clear `TAB_BAR_HEIGHT` + inset |
| Old inline bar shows instead | `onFeedback` not passed | the `<PracticeRunner … onFeedback={setFeedback}>` line |
| Sheet scrolls away with the page | it was moved inside `<TabScreen>` | it must be a sibling **after** `</TabScreen>` |
| Sheet appears but doesn't animate | it's being hidden with opacity, or it has no `key` | it must mount/unmount (`return null`), with `key={step.id}` |
| Continue does the wrong step / double-moves | `next` passed directly instead of through `nextRef` | §6 |
| Last lines hidden behind the sheet | the spacer is too short | §9 |
| Sheet stays up behind the finish modal | `finished ? null : feedback` was dropped | `[lessonId].jsx` |
| Text invisible / no background | `className` on the Animated.View | §8: `style` there |

---

## Concepts used here

| concept | where to read |
|---|---|
| callback props (child → parent) | `vocab-practice-guide.md` §1.4 |
| lifting state up | §3 above |
| closures and stale values | §6 above |
| refs | `learning/concepts/useref-vs-usestate.md` |
| effects and dependency lists | `js-ts-course/` (React effects), §7 above |
| Reanimated layout animations | §8 above; `LessonCompleteModal.jsx` uses the same `entering` idea |
