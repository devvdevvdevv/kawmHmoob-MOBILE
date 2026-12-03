# Practice polish, the feedback sheet, and a reorganisation: Learn, Home, Review, path steps (2026-11-22)

One long session, two halves:

1. **Vocab Practice was finished.** The author built the comprehension step
   themselves, stage by stage, to learn (2026-11-20 → 22), then asked Claude to
   finish it: *"I am going to vibe code this now because I really need this
   completed."* Drag, the word list, contrast, the slide-in, the bottom sheet.
2. **The app was reorganised** around Paths and Vocab practice: Learn became
   paths-only, Phrase of the day became a Vocab practice card, the Vocabulary
   page's Drills list was hidden, Review stopped auto-advancing, and path steps
   now unlock in order.

Everything removed was **commented out in place** with a restore note (the
standing rule). Nothing was deleted.

Verification for every change: `eslint` clean and `expo export --platform
android` bundles (and `--platform web` from §10c on, once the author was found to
test in the browser). The step-lock rule was also run in Node against unit 1 (§10).
Most of it has NOT been run on a phone yet.

### Where things stand at the end of the day (read this first)

**Built / changed today:**
- **Vocab practice:**
  - the comprehension step: tap or drag chips, Check, "Words in this sentence"; punctuation
    stripped from chips (§1, §10m, §10r)
  - steps slide in (§2)
  - the Correct / Not quite + Continue sheet sits SOLID on the tab bar (§3, final form §10q)
  - one recording passes a speak step (§10s)
  - Match is a real step (§10t)
  - new "hear the Hmong, build the English" step, with tap-a-word meanings (§10t)
- **The pronouns lesson "Kuv, Koj, Nws"** (§10n, §10r, §10t, §10u):
  - one combined lesson, placeholder sentences, mixed order
  - an intro card with spaced, bold lines and first / second / third person definitions
  - hear-and-build checks for every recorded koj sentence
  - 31 steps for learners
- **Paths:**
  - steps unlock in order (§9)
  - a finished unit links to its full flashcards (§10e)
  - an "Extra practice" (choose the right one) row on each unit (§10f)
  - "Learning" no longer moves to the next flashcard (§10v)
- **Learn:** paths only, with a "Learning Paths" title (§8, §10o)
- **Home:** the Vocab practice card replaced Phrase of the day (§5), and Zong Vang is the first story suggested (§10d)
- **Words:** today's session is 10 words with a real finish screen, and the hub tiles are bigger (§10q)
- **Sign-in:** Forgot password, with an emailed code (§10p)
- **Zong Vang:**
  - free (§10b)
  - 11 pictures, including the mugshots (§10c)
  - pinch-to-zoom lightbox (§10l)
  - closing line "Mus zoo koj" (§10d)
- **Smaller fixes:**
  - Review doesn't auto-advance, and Skip is bigger (§4)
  - Vocabulary Drills list hidden (§6)
  - verb glosses without the answer-giving breakdowns (§10a)
  - vowel rows only play (§10e)
  - letter-practice tiles + one card (§10g)
  - heavier quiz answers (§10h)
  - Review-style buttons on every flashcard deck (§10k)
- **Later the same day, into 2026-11-23: the Foundations course** (full record:
  `notes/2026-11-22-foundations-course.md`):
  - **The course:** the pronouns topic became "Foundations", in the author's order:
    1. singular pronouns
    2. single consonants
    3. dual pronouns
    4. double consonants
    5. plural pronouns
    6. triple consonants
    7. quadruple consonants
    8. consonant review
    9. vowels
    10. tones
    11. tones on every vowel
    12. build real words

    Only yog is left (§10x–§10ah; build words in `notes/2026-11-23-build-real-words.md`).
  - **Consonants:**
    - 56, generated from the alphabet, in parts grouped by sound, with look-alike wrong
      answers.
    - The author's + h / n + rule and their per-letter explanations (§10x, §10y).
    - A consonants intro (§10z).
    - A ★ build review closing each level, and two listening reviews covering every
      consonant (§10ac).
  - **Vowels and tones** in Emily's voice (§10ad):
    - Tones learned on a, in three contrast groups.
    - Tones on every vowel in 4 parts grouped by sound (§10af, §10ag).
    - The side-by-side compare after each syllable build (§10ae).
    - Every tone shows its Cim name.
  - **Build real words:** recorded words from consonant + vowel + tone pieces, one part per
    consonant length. Check is always on.
  - **Runner and steps:**
    - Missed steps repeat until right (§10af).
    - The Duolingo-style translate step (§10aa).
    - The translation and word list moved into the Correct / Not quite panel, closed by
      default (§10aa).
    - nyob = "state of feeling" in nyob zoo sentences (§10aa).
    - The Check button is replaced by results (§10w).
  - **Speak → Alphabet:** the tone drills became "one tone on every vowel", with record and
    playback (§10ag).
  - **Reference:** consonant tiles show the author's descriptions (§10ac).
  - **Intros:** all 55 Foundations intro cards were expanded as placeholders (§10ah).
  - **Docs:** `learning/feature-logic/foundations-content-guide.md` (how the code works).
- **Crashes fixed** (all were older code, or Claude's, meeting the phone's old build):
  - the web crash on story pictures (§10c)
  - reminders / "useAuth" (§10i)
  - AdMob (§10j)
  - comprehension taps (§10m)

**Still open (also in TODO.md):**
1. **Make a new EAS dev build.** The phone's build lacks AdMob and expo-notifications;
   ads and the daily reminder switch themselves off until then (§10i, §10j).
2. **Test on the phone:**
   - the comprehension step (tap + drag)
   - Match, and "hear the Hmong, build the English"
   - the solid feedback sheet
   - the step locks as a NON-admin
   - pinch-zoom
   - Forgot password, end to end
3. **Supabase:** add `{{ .Token }}` to the "Reset Password" email template, or the
   Forgot password email has no code in it (§10p).
4. **Record** "Koj nyob licas?" and "Nws yog ib tus neeg lom zem.", then swap out the
   placeholders (§10n). Record more nws sentences, so nws gets hear-and-build checks like koj did (§10t).
5. **Decide:**
   - the section name ("First person pronouns" vs "Singular pronouns")
   - whether to split the 31-step pronouns lesson into "words" + "in sentences"
   - Home's Explore "Learn" entry
   - `nug lus`
   - the feature the author started describing ("implement a feature that will assist
     with…"); the message was cut off
6. **Rights:** clear the Press-Gazette clippings before a store build (§10c).
7. **Path data:** the 9 `check-path` problems (Calendar's weekday words, two units over the cap) (§10e).
8. **Foundations** (details in `notes/2026-11-22-foundations-course.md` §5):
   - **Record:**
     - nkawd
     - a few dual/plural sentences
     - more four-letter-consonant words
   - **Listen:** Emily's tone syllables, especially aum / ias / um.
   - **Write:**
     - explanations for hml and hny
     - rewrites of the placeholder intros
   - **Build:** yog.
   - **Test on the phone:**
     - letter mode with decoys
     - the compare cards
     - word building
     - repeat-until-right
     - the Speak tone drills
- Item 5's section-name question is settled: it's "Singular pronouns", from the author's
  course table.

---

## 1. The comprehension step: finished

`src/components/practice/ComprehensionStep.jsx`. Data: `{ id, type: 'comprehension', item, hmong, audio }`.

The learner hears the sentence, builds it from shuffled word chips, presses
**Check**, and gets judged.

| piece | how |
|---|---|
| chips | `step.hmong.trim().split(/\s+/)` → `{ id: \`${step.id}-${i}\`, text }` → `shuffle`, inside `useMemo` |
| answer row / pool | `placed` is state; `pool = shuffledChips.filter((c) => !placed.includes(c))` is derived, never stored |
| tap | pool chip → appended to `placed`; placed chip → filtered out |
| Check | disabled while `pool.length > 0` or once checked; `isSentenceCorrect(placed, { tokens })` → `onResult(isCorrect)` → `checked = true` (chips lock) |
| released | `'comprehension'` is in `IMPLEMENTED_TYPES`, so learners get it |

**⚠️ Why not `tokenizeSentence`:** it keeps known dictionary phrases as one chip,
and **"kuv nyob zoo" is itself a dictionary entry** (`greetings-i-am-well`,
vocabulary.js), so the whole sentence came back as ONE chip. The step splits on
whitespace instead. Punctuation isn't handled yet: "Koj nyob licas?" would give
a `licas?` chip. Strip it when the first punctuated sentence is added.

### 1a. Words in this sentence (after Check)

Right or wrong, `checked` shows `<SentenceWords tokens={tokens} tone=…>`, the
Sentence Builder's own collapsible "Words in this sentence (n)" list, each row
linking to the dictionary. Quirk: the dictionary page it opens says "Back to the
sentences" (it reuses `?fromBuilder=1`). The back action itself is correct.

### 1b. Drag

Tap still works. Drag is a second way to do the same moves:

- **pool chip → dropped on the answer row:** placed **at the drop position**
- **placed chip → dropped inside the row:** reordered
- **placed chip → dropped outside the row:** back to the pool
- **anything else:** springs back

How: each chip is a `DraggableChip` with `Gesture.Race(pan, tap)` (moving 6px
turns a tap into a drag). Positions all come from `measureInWindow` (one
coordinate system). At pick-up, the chip and the answer row are measured; at
release, the drop point is the chip's start centre plus its translation. The
insert index comes from each placed chip's `onLayout`. The card is wrapped in a
`GestureHandlerRootView`, because `app/_layout.jsx` has none (same as
PageInfoModal).

**⚠️ Open:** untested on a phone inside the lesson's ScrollView. If a drag
scrolls the page instead, add `.activateAfterLongPress(150)` to the pan
(it's in the file header and in TODO).

### 1c. Contrast and size

The chips were `cream-100` on the `cream-50` card and barely showed. Now:
`bg-cream-200`, `border-2 border-b-4` (reads as a key), and `text-2xl`.
**Pool** chips: `border-cream-400` + `text-stone-900`. **Placed** chips:
`border-clay-600` + `text-clay-700`, so the answer row reads as yours. The
answer row's underline went `cream-200 → cream-400`. Static strings picked by a
ternary, never a style function.

---

## 2. Step panels slide in

`PracticeRunner.jsx`: `<Animated.View key={step.id} entering={SlideInRight.duration(260)}>`
around `<PracticeStep>`. Every step type, retries included (their id ends in
`~retry`). **Entering only, no `exiting`:** both panels would sit stacked in the
column during the animation and the page would jump. To flip the direction, use `SlideInLeft`.

---

## 3. The feedback sheet ("Correct! / Not quite + Continue" from the bottom)

Full guide: **`learning/feature-logic/feedback-sheet-guide.md`**.

| file | role |
|---|---|
| `src/components/practice/FeedbackSheet.jsx` | new. Draws and animates the sheet (`SlideInDown` / `SlideOutDown`, `key={step.id}`). Exports `answerFor(step)` |
| `PracticeRunner.jsx` | new optional `onFeedback` prop. Given → no inline bar/button; an effect hands up `{ step, result, last, onContinue }` (or `null`). `onContinue` calls `nextRef.current` so it's never a stale `next`. Adds a 200px spacer while answered. **Not given → the old inline bar, unchanged.** |
| `app/practice/[lessonId].jsx` | holds `feedback` state; renders `<FeedbackSheet feedback={finished ? null : feedback} />` as a sibling AFTER `</TabScreen>` |

**Decisions:**

- **Rendered by the screen, outside the ScrollView.** Absolute positioning inside
  a ScrollView scrolls with the content.
- **Not an RN `<Modal>`:** on this build a Modal's buttons render under the nav
  bar (LessonCompleteModal / PageInfoModal avoid it too), and a Modal would block
  the word list behind it. The sheet has no backdrop.
- **⚠️ It sits on top of the tab bar**, at `bottom: TAB_BAR_HEIGHT + max(insets.bottom, 8)`.
  The first version used `bottom: 0` and slid up **behind `GlobalTabBar`**, which
  floats over every screen and is drawn later at the root. The author couldn't see
  it ("right now can't see anything").
- Colours: green / red / cream panels via full class names in `PANEL`.

---

## 4. Review: marking no longer moves on, and a bigger Skip

`app/review.jsx`.

- **Learning / Known only mark the word now** (author: *"doesn't force users to go ahead
  once they press learning or known"*): `advanceOnKnown={false} advanceOnLearning={false}`.
  The learner stays on the card and moves on with → or Skip. The daily session
  (`app/words/session.jsx`) already stopped advancing on Learning on 2026-11-13.
  So **no caller advances on a mark any more**. The flags stay in `Flashcard.jsx`
  (comment updated) so either screen can turn it back on.
- **Skip:** `size="sm"` → `size="lg"`, in a `flex-1` wrapper so it fills the
  space between the arrows. It's now the main way forward.

---

## 5. Home: Phrase of the day → Vocab practice card

`app/(tabs)/index.jsx`. Author: *"archive phrase of the day, and make it so that
it goes into the Vocab speaking drills now."*

- **Archived:** the card, its `phrase` pick (pronoun phrases via `pickOfTheDay`),
  and the `allPhrases` / `getSpeakGroup` / `pickOfTheDay` imports.
- **In its slot, same footprint:** "Vocab practice · Pronouns". Title and blurb
  come from the learner's **next unfinished lesson that learners can open**
  (`topicLessons(practiceTopics[0]).filter(lessonIsReady)`, minus
  `completedLessons`) → `/practice/<id>`. When every lesson is done: "Practice
  again" → `/practice/topic/<id>`. Hidden while `SPEAK_ENABLED` is off, like the old card.
- Interpretation note: the request was read as "the card now leads into Vocab
  practice". If it meant moving the daily pronoun phrases INTO the practice
  lessons as content, that wasn't done.

---

## 6. Vocabulary page: the Drills list hidden

`src/components/vocabulary/VocabCategoryGrid.jsx`. The section **"Drills: Quizzes
with no word deck: alphabet, tones, grammar"** is commented out, along with the
`drills` memo and the `QuizChip` import that only it used. The quizzes themselves
(`/quiz/<id>`) are untouched and still open from anywhere else that links to them.

(The first reading, "drills in Words" = the Words hub tiles, was asked about
rather than guessed. The author pointed to this section.)

---

## 7. Unverified sentences: checked, already admin-only

The author asked to make sure non-admins can't see the "Unverified sentences"
card. **No change was needed.** It's gated twice:

- the card on `/words/sentences` renders only when `isAdmin(user)` (index.jsx:114)
- the route `/words/sentences/unverified` redirects non-admins
  (`SentenceBuilderRoute` in `[groupId].jsx`)

**Flagged, not changed:** path units with fewer than `FULL_SESSION_LENGTH` (7)
human sentences are topped up with unchecked AI sentences that learners DO see
(sentenceBuilder.js ~683). That was the author's 2026-09-28 ruling ("at least 7
sentences per unit"), so it was left alone.

---

## 8. Learn tab: paths only

`app/(tabs)/learn.jsx`. Author: *"reorganize everything … the learning section,
all the sections commented out and archived, and only the paths remain."*

- **Kept:** the Paths card (→ `/path`, "X of Y done").
- **Added:** "All paths, in order": `<PathList units={livePath()}>`, the same rows
  Home and `/path` use. Added so the tab isn't one button. Two lines to drop if
  only the card is wanted.
- **🗄️ Archived:** the "Learn · One step at a time" masthead and lessons-done
  bar, every Learn chapter (lesson cards + `PathUnitsFor`), the "All paths"
  footer card, and their imports and helper.
- The lesson screens (`/learn/[unitId]/…`) still exist; only the hub stopped listing them.

**Open question for the author:** Home's Explore list still has **Learn —
"Structured lessons, start to finish."** It now lands on a paths page and
duplicates the Paths entry above it. Comment it out or reword it?

---

## 9. Path steps unlock in order

Author: *"each are locked until the [previous] ones are completed … you cannot
complete the quiz until you review all the flashcards, cannot build sentence
until you complete the quiz."*

**The rule:** `stepLockedBy(unit, progress, key)` in `src/lib/pathProgress.js`
returns the earlier step blocking `key`, or `null`.

- Order = `STEPS`: Flashcards → Quiz → Sentences → Reading (Tones is still off).
- A step the unit can't run (`stepAvailability` false, "not ready yet") **never blocks**,
  the same rule `isUnitComplete` uses.
- A **done** step is always open (revisiting finished work).
- It only locks the ORDER. `stepsDone` is unchanged, so **no completed unit changes state**.

**Where it's applied (card AND destination, per the standing rule):**

| place | behaviour |
|---|---|
| unit screen `app/path/[unitId]/index.jsx` | locked row: 🔒 instead of the number, faded, "Finish <step> first.", not a link. Admins get through, with "Admin: a learner would need <step> first." |
| `app/quiz/[topicId].jsx` | `path-<unit>` quizzes redirect to the unit if the unit can't be entered or Quiz is locked. Other quizzes unaffected. |
| `app/words/sentences/[groupId].jsx` | same for `path-<unit>` groups and Sentences (inside `SentenceBuilderRoute`, hooks before the returns) |
| `app/path/[unitId]/reading.jsx` | redirects when Reading is locked |

**Side fix, deliberate:** the quiz and sentence routes **didn't check the
unit-level lock at all** before this (a deep link opened a locked unit's quiz).
They now call `canEnterUnit` too, as Flashcards and Reading already did.

Admins bypass everything (the 2026-09-25 "admin has access to the paths at all
times" rule). **To see the locks, test with a non-admin account or as a guest.**

---

## 10. Verification

- `eslint` on every touched file: clean (the only warning left is the pre-existing unused `Footer` on Home).
- `npx expo export --platform android`: bundles after each change.
- `stepLockedBy` run in Node against `u-greetings`:

  | state | flashcards | quiz | sentences | reading |
  |---|---|---|---|---|
  | fresh | open | ←flashcards | ←flashcards | ←flashcards |
  | all cards marked | open | open | ←quiz | ←quiz |
  | + quiz 90% | open | open | open | ←sentences |

  (Quiz scores store `accuracy`, read by `bestScoresByQuiz`. A test object with
  the wrong field looks like an unpassed quiz.)

**Not done: on-device checks.** Drag inside the scroll view, the sheet's position
above the tab bar on a real device, the chip contrast in dark mode, the step locks
as a non-admin.

---

## 10a. Core Verbs: word-by-word breakdowns removed from the meanings

Author: *"for verbs path, remove the obvious answers: (mloog = listen + nkauj =
song, music) etc. comment them out."*

14 entries in the `verbs` category (vocabulary.js ~4434–4502) had the
breakdown inside their `english` gloss, e.g. `'to listen to music (mloog = listen
+ nkauj = song, music)'`. In the path's flashcards and quiz that hands over the
answer: the Hmong words are spelled out in the English. Each is now the meaning
alone (`'to listen to music'`). The full original line is kept as a comment
directly above each one (`// Was (word-by-word breakdown gave the answer away …)`).

Done by a one-off script that touched only active lines with `category: 'verbs'`
and a `(… = …)` group in `english`. Checked after: 54 verbs words load, 0
breakdowns left, the Android bundle builds. `saib TV` was already commented out
and was left as it was.

**Flagged, not changed:** `nug lus` still reads `'to ask a question — ⚠️ check
the most natural usage for the dialect and context'`. That author's note is
inside the gloss, so learners see it. It needs your ruling on `nug lus`, then
the note can come out.

## 10b. Zong Vang story is free

`src/data/stories.js`: `'story-zong-vang'` added to `FREE_STORY_IDS` (author:
*"make zong vang story free"*). The content warning (StoryWarningModal) still
opens first; only the Pro wall after it is gone. The daily reading quota is
already off (`quotaApplies = false` in the story screen), so nothing else
gates it. Free stories are now **three**: Ntxawm's lock, the cat and the mouse,
and Zong Vang.

## 10c. Pictures in stories (built), and 9 clippings in Zong Vang

Author: *"need to add images for that story … do you remember the learning path?
keep it, update maybe a bit … add the images."* The source was the author's
research folder, `Documents\True Crime vids\zvang\` (62 images). Claude proposed
9; the author said *"add it."*

**The picture system** from `learning/reading/04-story-images-and-lightbox-guide.md`
(Parts A + B), built exactly to its three decisions:

1. **A picture is not a line.** `illustrations: [{ after, id, alt, caption, credit }]`
   on the story, so `paragraphs` stays sentences only (line counts, reveal-all,
   search and the token split all assume that).
2. **The `require()` lives in `src/data/storyImages.js`**, because stories.js is read
   by plain Node. A story naming an image the map lacks renders nothing and warns in dev.
3. **One lightbox, one state** (`viewing`) in the reader, like `defined`/WordModal.

New: `StoryImage.jsx` (real aspect ratio via `resolveAssetSource`, rounded wrapper,
caption + credit) and `ImageLightbox.jsx` (Modal on black: ✕ / tap / Android back,
`contain`, safe-area insets, the last-picture ref so it doesn't flash on close).
The reader's paragraph map now returns a keyed `Fragment` (paragraph + its pictures).
`scripts/check-reading.mjs` checks `after` is a real paragraph number, ids are unique,
and `alt` exists. Part C (pinch / swipe) is not built.

**The 9 images** (`assets/stories/story-zong-vang/`, JPEG, ≤1200px, 1.2 MB total):

| after ¶ | id | what |
|---|---|---|
| 2 | zong | portrait: the author's own edit of his school photo (chromatic aberration), not AI. Claude first guessed "AI-restored"; the author corrected it |
| 10 | begged | "Vang begged his attackers to let him go" |
| 22 | charged | "2 boys charged in ramp death had troubles" |
| 24 | separate-trial | "Separate trial sought in ramp death case" |
| 26 | father | Cher Yang Vang testifying (Patrick Ferron) |
| 31 | mother | Mai Chou Yang consoled after the verdict (Mike Brunette) |
| 36 | sentenced | "Teen-ager gets 50 years in ramp death" |
| 43 | crapeau-doc | Richard Crapeau's Wisconsin DOC offender record (photos 07/14/2021), added on the author's request |
| 43 | ninham-doc | Omer Ninham's Wisconsin DOC offender record (photos 01/09/2025), same |
| 47 | good-brother | "…described as good brother", **cropped** to remove the store ads below |
| 49 | kind-boy | "Victim described as 'a kind boy'" + "How to help family" |

**The mugshots** (added after, on the author's request) are Wisconsin Department of
Corrections offender-record pages (public record), under ¶43 ("According to records as
of 2026, Richard Crapeau is held at Racine … Omer Ninham … Fox Lake"). They're **cropped**
to name, description, photos and photo date; the prison mailing address and the region
agent's office address are cut off. 11 images in all, ~1.3 MB.

**Left out on purpose:** `death\charges.png` (a copy of `Begged.png`), the death-location
photo, the clippings describing the fall itself, their 1999 courtroom photos, and all
text cut-outs (some contain slurs).

**🐛 Bug, found by the author, fixed the same hour:** the story crashed on WEB with
*"Image.default.resolveAssetSource is not a function"*. The guide's step-5 snippet uses
`Image.resolveAssetSource`, which react-native-web doesn't have; the Android-only
export check couldn't catch it. `StoryImage.jsx` now reads the size with
`Asset.fromModule(source)` (expo-asset), falling back to `Image.getSize`. The web
export now builds. Lesson: check the web bundle too when touching shared components;
the author tests in the browser. The guide's status box warns about the snippet.

**⚠️ Open:** rights. Every clipping is a Green Bay Press-Gazette page, credited in the
app but not licensed. The clippings also show the two convicted boys' 1999 newspaper
photos (aged 14–15 then). Both are in TODO.

## 10d. Zong Vang: closing line, and first on Home

- **Closing line** (author: *"Nyob kaj siab, Zong Vang. turn this into mus zoo koj"*):
  now `Mus zoo koj, Zong Vang.` / *Go well, Zong Vang.* (`mus zoo` = go well, said to
  the one leaving). The old line is commented above it. The `nyob kaj siab` inside Seng
  Say's quoted court testimony (¶28) and its quiz question were left as they are.
- **Home's Today card suggests it first** (author: *"make sure Zong Vang's story is on
  the home page's story to read"*): `FEATURED_STORY_ID = 'story-zong-vang'` in
  `src/components/home/TodayCard.jsx`. It wins while unread; once read, the card falls
  back to the first unread readable story. The same edit fixed a stale rule: the card
  only checked the genre, not the per-story paywall (since 2026-09-28), so it could
  suggest a story that opens onto a paywall. It now uses `isStoryFree(s) || isPro` too.

## 10e. Finished units link to their full flashcards; vowel rows only play

**Paths → full flashcards** (author: *"paths … connect to the relevant flashcards
dedicated. See the full flashcards type of button once everything is completed"*):

- `unitFlashcardCategory(unit)` in `src/data/path.js`: the vocabulary category most
  of the unit's words come from. Not "the first listed": helper categories exist only
  so an explicit `words` list can reach a couple of entries (u-siab lists `verbs`).
  Checked for every live unit: all resolve to a real set, none missing.
- The unit screen's **Completed** card adds **"See the full <Set> flashcards · N"**
  (secondary button, under "Go to <next unit>"), **only when the unit is complete**.
  It opens `/vocabulary/<set>?mode=study&fromPath=<unit>`.
- `VocabList.jsx`: `?mode=study` opens straight into Study Mode (was always List), and
  `?fromPath` shows "← Back to <unit>" (`router.dismissTo`, like the lesson one).
- It's the WHOLE set (e.g. Verbs: 54 cards), not the unit's capped slice (16).
  Opening a set counts as one of a free user's daily vocabulary views, as any set does.

**Vowel pages** (author: *"for example vowel/a, whenever I press the vowel buttons it
links to the B tone … make it so that it no longer links to the tones, and only plays
the dedicated sound"*): `app/vowel/[letter].jsx`. Each of the eight tone rows was a
`<Link>` to `/tone/<marker>` wrapping its AudioButton, and the press could navigate
instead of (or as well as) playing. Rows are now plain Views; the speaker only plays that
row's syllable. The link, the row arrow and their imports are commented out with a
restore note. The tone pages are still reachable from Reference.

## 10f. "Choose the right one" as an extra row on every unit that has it

Author: *"We need to add the 'choose the right' as an additional thing within the
paths directly."* Before: a clay button INSIDE the unit's intro collapsible, and only
for pronouns (the one lesson with a multi-question practice step, per the 2026-10-20
"just for the pronoun" ruling, now widened by the author).

- `src/lib/pathIntro.js`: `unitIntro()` also returns `extraPractice`: the lesson's
  first practice step (multi-question preferred), every practice step id, a question
  count (`questions.length`, or 1 per single-question step), and the `?step=` link
  with `fromUnit`, so every exit returns to the unit.
- Unit screen: **"Extra practice"** heading + one row under the numbered steps
  (`ExtraPracticeRow`): ⚡ instead of a number, the step's own title ("Choose the right
  pronoun", "Yog or nyob?", "Which rau?" …), "Pick the right one · N questions ·
  optional", ✓ once all the lesson's practice steps are in `completedSteps`.
- **Not a path step:** not counted, not required, can't lock or re-lock anything.
- The old intro-card button is commented out (one door, not two).
- Units with no intro lesson, or whose lesson has no practice step, show nothing.

## 10g. Speak → letter practice: tiles and one combined card

Author: *"make the ui a bit better for the speak consonants"*. Scoped by asking (the
standing rule: a vague "make it better" means fix the irritant, don't restructure). The
author picked two: **"letter tiles look plain"** and **"letter card + recorder feel
disconnected"**. `app/speak/family/[familyId].jsx`, used by every consonant AND vowel family.

- **Tiles:** 60 → 68px min, `text-xl → text-2xl`, `rounded-lg`, `border-2 border-b-4`
  (a pressable key, like the Vocab practice chips). Default: cream-50 + cream-400 edge;
  practised: emerald-100 + emerald-500; current: clay-600 + clay-700 edge.
- **One card:** the letter (LetterCard) and the recorder (PronounceStep) are now one
  `shadow-warm` card, letter on top, a hairline, "NOW SAY IT", then the recorder for
  that letter. LetterCard lost its own background (the card supplies it).
- Everything else on the screen is unchanged. Old classes are kept as comments.

**Found and fixed while doing it: undefined colour shades.** The theme only defines
some shades (emerald 100/200/500/700/800/900; red 50/100/200/500/700/900), and a class
naming an undefined one compiles to NOTHING, silently. Fixed: `border-emerald-300`
(would-be tile edge), `text-red-800` (FeedbackSheet and the runner's inline bar, "We'll
come back to this one"), and `border-red-400` (PickStep's wrong-answer edge, which had
never shown). Pre-existing, not touched: this screen's rules-of-hooks lint errors from
`if (!SPEAK_ENABLED) return` above the hooks (a constant, so harmless at runtime).

## 10h. Quiz answer options: heavier type

Author: *"for the quizzes give the answer selections font weight higher."* Option text
is now `font-semibold` (and stone-900 where it was stone-800) in every place answers
are picked:

| where | was | now |
|---|---|---|
| `src/components/quiz/QuizEngine.jsx`, multiple choice (path quizzes, vocab quizzes) | text-sm text-stone-800 | text-sm font-semibold text-stone-900 |
| QuizEngine, matching, right column (left was already semibold) | same | same |
| `app/learn/[unitId]/[lessonId].jsx`, single-question checks | same | same |
| `app/reading/story/[storyId]/quiz.jsx`, story quizzes | font-medium | font-semibold |
| `src/components/practice/PracticeSteps.jsx`, PickStep, Hmong options | font-medium | font-semibold |

Left alone: options set in `font-serif`, which is already the bold face (Nunito Bold):
the lesson's multi-question "Choose the right pronoun" choices and PickStep's English
options. Pre-existing lint errors (unescaped `'` in text) in those files weren't touched.

## 10i. Crash on the phone: "Cannot find module ExpoPushTokenManager" + "useAuth must be inside AuthProvider"

Reported together by the author. **One cause, not two, and not from today's changes.**

`src/lib/reminders.js` (the daily reminder, 2026-11-13) did
`import * as Notifications from 'expo-notifications'` at the top. The dev build on the
phone predates that package, so its native half (`ExpoPushTokenManager`) is missing,
and the import throws at load. The chain: `app/_layout.jsx` → `CelebrationOverlay` →
`reminders.js` → throw. The **root layout** fails to load, screens render with no
providers, and the first `useAuth()` throws "must be inside AuthProvider".

**Fix:** `require('expo-notifications')` inside try/catch. If it's missing,
`REMINDERS_SUPPORTED = false`, and Settings and the celebration offer hide the
reminder (they already check `supported`, like the web build). `enableReminder`
returns "off" and `disableReminder` skips the cancel when there's no module. A new
EAS build brings the module back and reminders reappear with no code change.
Lesson: a native-module import at the top of anything the root layout reaches can
brick the whole app on an older build; load such modules defensively.

## 10j. Crash on the phone: AdMob's native module missing (Claude's 2026-11-19 change)

Pasted by the author from Metro:

```
ERROR  [Invariant Violation: TurboModuleRegistry.getEnforcing(...): 'RNGoogleMobileAdsModule'
        could not be found. Verify that a module by this name is registered in the native binary.]
ERROR  [TypeError: Cannot read property 'default' of undefined]
ERROR  [ErrorBoundary] [TypeError: Cannot read property 'default' of undefined]
```

**Cause, owned:** Claude set `ADS_ENABLED = true` on 2026-11-19 (§6 of the skeleton
note). In a DEV build `ads()` then loads AdMob (dev builds use test ads), but the dev
build on the phone predates `react-native-google-mobile-ads`, so its native module isn't
in the binary. The `require` was in try/catch, but AdMob's own code threw at the native
lookup, and the next line, `Ads.default().initialize()`, was **not** guarded. Both threw
**during render** (any screen calling `useAds()`: the practice/speak finish modal, the
sentence-builder wall), so the ErrorBoundary replaced those screens. The 19 Nov check
only ran `expo export`, which bundles JS and can't know what a given phone's binary contains.

**Fix (`src/lib/ads.js`):**
- before requiring AdMob, `nativeAdsPresent()` asks
  `TurboModuleRegistry.get('RNGoogleMobileAdsModule')` (the NON-throwing lookup;
  `getEnforcing` is the one that throws) or `NativeModules`;
- absent → `unavailable = true` for the session, `ads()` returns null, and every ad call
  already treats null as "no ad";
- `Ads.default().initialize()` is now inside try/catch too.

Ads stay ON in the code. On a build that includes AdMob they work unchanged. The phone
just needs a new EAS build to show test ads again.

**The pattern, twice today (§10i, §10j):** a native module added to package.json after
the phone's dev build was made, then loaded during startup or render, bricks screens on
that build. Load native modules defensively (check first, try/catch the first native
call), and make a new dev build whenever a native package is added.

## 10k. Every flashcard deck uses Review's Learning / Known buttons

Author: *"for the flashcards, make the mark learning / known buttons match how they
are in the review."* Review and the daily session already passed `bigMarks` (two
full-width, thumb-height buttons). Three decks still had the small centred pair and
now pass it too: the **path unit flashcards** (`app/path/[unitId]/flashcards.jsx`),
the vocabulary **Study Mode** (`src/components/vocabulary/VocabList.jsx`), and the
**Notebook** flashcards (`app/notebook/[tab].jsx`). Look only: what happens on
marking is each deck's own as before (the path deck still moves on after "Learning";
Review and the daily session don't). `bigMarks` stays a prop (default false). The
Flashcard.jsx header comment is updated.

## 10l. Story pictures: pinch to zoom in the lightbox

Author: *"can you make it so that people can zoom in on the images in light box."*
`src/components/reading/ImageLightbox.jsx`, built as the images guide's Part C:

| gesture | does |
|---|---|
| pinch | zoom 1×–4× (a little give past the limits, snaps back on release; at 1× it re-centres) |
| double-tap | 2.5×, or back to 1× if zoomed |
| drag while zoomed | look around |
| drag down at 1× | swipe to close past 120px; the black fades (1 → 0.4 over 300px), springs back if let go early |
| single tap (picture or black) | close; `Exclusive(doubleTap, singleTap)` makes it wait so a double-tap never closes |
| ✕ / Android back / Escape | close, as before |

How: three shared values (scale, translateX, translateY) plus their "saved at gesture
start" twins, one animated transform, `Race(Simultaneous(pinch, pan), Exclusive(doubleTap,
singleTap))`. `GestureHandlerRootView` is INSIDE the Modal (a separate native root; gestures
do nothing in a Modal on Android without one). The values reset whenever a new picture
opens. No new native dependency (gesture-handler + reanimated were already in the build,
used by PageInfoModal), so no rebuild is needed. The guide's status box says Part C is built.

## 10m. Comprehension step taps fixed; feedback sheet lifted

Author: *"for the vocab drills, make the continue buttons higher up on the screen …
the comprehension step, it's not working like how it's supposed to, tapping can't
check, can't tap move things back."*

- **Comprehension chips (Claude's bug, from the drag version in §1b).** Tap AND drag both
  ran through react-native-gesture-handler (`Race(pan, tap)` in a
  `GestureHandlerRootView`, inside the lesson's ScrollView). On the phone the taps never
  arrived: chips didn't move, the pool never emptied, so Check stayed disabled. The chip's
  classes were also on a Reanimated `Animated.View`, where NativeWind ignores className.
  **Rebuilt with nothing from gesture-handler:** tap = a plain `<Pressable onPress>` (the
  author's own Stage 3 code, which worked); drag = RN's `PanResponder` on a core
  `Animated.View` wrapper, claiming the touch only after 6px of movement (which cancels
  the press) and refusing to hand it to the ScrollView mid-drag. All classes are on the Pressable.
- **Feedback sheet:** now floats `LIFT` (28px) above the tab bar as an inset, rounded,
  shadowed card (it sat flush on the bar). `SHEET_CLEARANCE` (exported) keeps the
  runner's scroll spacer in step. Raise `LIFT` in FeedbackSheet.jsx to go higher.

## 10n. Pronouns: Kuv, Koj and Nws combined into one lesson, with placeholders

Author: *"combine the path for Kuv, Koj, and Nws, rename is first person pronouns, we
combine everything together. put in placeholder info, so it comes off as complete for
now … reuse the sentence from prior examples."*

- `src/data/vocabPractice.js`: ONE section **"First person pronouns"** holding ONE lesson,
  `vp-pron-singular` "Kuv, Koj, Nws" (15 steps), assembled from the three lessons' own
  steps by id (`stepOf`). Lessons Kuv / Koj / Nws stay defined, unused. The three-section
  layout is commented out in place.
- **Placeholders, reused recordings:** "Koj puas nyob zoo?" (greetings clip) stands in for
  "Koj nyob licas?"; "Nws yog" (yog-unit clip) for "Nws yog ib tus neeg lom zem." Every
  speak step now has audio, so `lessonIsReady` is true and **learners see it** (Koj and Nws
  were admin-only before). Both swaps are marked `PLACEHOLDER` with the restore line.
- New lesson id → earlier completion of `vp-pron-kuv` doesn't carry over (per-word right /
  wrong counts do: the `item` keys are unchanged).
- ⚠️ **Naming flag for the author:** the section is called "First person pronouns" as asked,
  but only Kuv is first person (Koj is second, Nws third). "Singular pronouns" (the
  content-plan's own name for this lesson) would be accurate. It's a one-word change.

## 10o. Learn tab title

`app/(tabs)/learn.jsx`: **"Learning Paths"** (font-serif 4xl) with **"Master Hmong grammar
and vocabulary."** under it, above the Paths card. The author's wording, as heading +
subtitle. No card around it (no-decorative-banners).

## 10p. Forgot password (code flow)

Author: *"please add the forgot password to the sign-in page."*

- **Login form** (`src/components/account/LoginForm.jsx`): a "Forgot password?" link under
  the password field. It carries the typed email to the next screen.
- **`app/forgot-password.jsx`** (new), two stages:
  1. email → "Send code"
  2. code + new password + confirm → "Set new password". This signs the user in and goes to
     `/account`. "Send a new code" and "Use a different email" are there too.
- The tab bar is hidden on it, like `/login`.
- **`AuthContext`**: `requestPasswordReset(email)` (`resetPasswordForEmail`) and
  `resetPasswordWithCode({ email, code, password })` (`verifyOtp` type `recovery`, then
  `updateUser({ password })`, then `hydrateProfile`). The Supabase stub client gained the
  three methods, so the app still runs without an env.
- **Why a code, not a link:** a reset link must open the app and be caught (deep linking;
  this client has `detectSessionInUrl: false`). A code works on phone and web with none of that.
- ⚠️ **One dashboard step for the author:** Supabase → Authentication → Email Templates →
  **Reset Password**: put the code in the email with `{{ .Token }}` (the default template
  only has a link, `{{ .ConfirmationURL }}`). Until then the email arrives with no code to type.

## 10q. Today's session: 10 words and a real finish screen; bigger hub tiles; solid Continue panel

- **10 words:** `SESSION_LIMIT` 25 → 10 (`src/context/ProgressContext.jsx`). It's the one
  constant the Words hub, the session, Home's due count and Review all read.
- **Finish screen** (`app/words/session.jsx`, `SessionDone`): the same composition as
  Review's finish (trophy zooming in, "Today's words complete", "Zoo heev!", the count
  large, a 🔥 streak pill, "Come back tomorrow for the next ten.", then Home / Back to Words).
  The old one-card `SessionEnd` still serves "All caught up."
- **Hmong Vocabulary Hub tiles** (`app/words/index.jsx`, `DrillTile`): p-3 → p-5, icon disc
  40 → 48px, title text-base → text-xl, blurb text-xs → text-sm, shadow-warm, list gap 2 → 3.
- **Continue panel:** solid again, not floating (author: *"cohesive and solid not floating"*).
  Full width, resting on the tab bar (`LIFT = 0`), `rounded-t-2xl border-t-2`. This reverses
  the floating card from §10m an hour earlier. `SHEET_CLEARANCE` = 200.
- Two older lint errors fixed in passing (unescaped `'` in "Today's words" and "you'd").

## 10r. Pronouns lesson: longer, mixed, with an introduction

Author: *"make the pronouns vocab a bit longer, add comprehension checker for koj, and
nws, and mix everything up. Additionally make the introduction block which briefly
explains everything."* (`src/data/vocabPractice.js`, `lessonSingular`)

- **Intro card `SINGULAR_INTRO`:** what pronouns are; Kuv / Koj / Nws (Nws is the same for
  a man or a woman); they never change form; what the lesson asks (hear and say, pick the
  meaning, build sentences, misses come back). English only, apart from the three words.
- **New steps:**
  - comprehension for Koj ("Koj puas nyob zoo?") and for Nws ("Nws yog"), using the same
    placeholder recordings, defined once in `KOJ_SENTENCE` / `NWS_SENTENCE`;
  - `pick-kuv-hm` (English → Hmong for Kuv, mirroring Koj's and Nws's).
- **Mixed order:** the words are interleaved throughout. 18 steps, 16 for learners (build +
  match stubs stay admin-only). It's still ready.
- **ComprehensionStep now strips punctuation from chips**, so "Koj puas nyob zoo?" gives
  `zoo`, not `zoo?`. Check compares the same tokens. This closes that TODO item.

## 10s. Speak steps: one recording passes

Author: *"if a user records something for the say it, it passes."* Asked which way it was
meant (a request, or a bug report that it passes too easily); answered: *"make it pass on
any recording."*

`src/components/practice/PracticeSteps.jsx`, `SpeakStep` (Vocab practice only; letter
practice's PronounceStep is untouched):
- The **first finished recording** calls `onResult(true)`, so the Continue sheet appears.
  There's no "I got it / Not quite" any more, and no `reps` count to reach first.
- Record stays enabled after passing ("Record again" = practice). Play mine and Compare still work.
- The self-check stays **only when the mic is blocked**, since there's nothing recorded to pass on.
- "Can't speak now" (null, skip) is unchanged.
- Consequence: a speak step can no longer be marked wrong, so speak steps no longer add
  "words to review". Pick and comprehension steps still do.

## 10t. Match is real; every recorded koj sentence gets a check; "hear the Hmong, build the English"

Author: *"Create a placeholder Match, add comprehension for any sentences recorded that
have nws, or koj, like how we did with Kuv nyob zoo"*, then *"hear the Hmong rebuild in
english … tapping on sentence gives brief definition of single word, for example, tapping
on kuv = me / i but only for me / i."*

- **Match (`MatchStep` in PracticeSteps.jsx):** two shuffled columns (Hmong | English). Tap
  one from each, in either order. Right pair → green and locked. Wrong → both flash red
  (450ms) and count as a miss. All matched → `onResult(misses === 0)`. `'match'` is in
  `IMPLEMENTED_TYPES`. The lesson's placeholder match has 5 pairs: Kuv, Koj, Nws, Koj yog, Nws yog.
- **Recorded koj sentences → comprehension (`KOJ_RECORDED` in vocabPractice.js):** all 9
  koj sentences that have a recording, with the wording verbatim from the file that owns each:
  - Koj yog
  - Koj nyob zoo
  - Zoo siab ntsib koj
  - Pom koj sai sai no
  - Koj xav tau pes tsawg?
  - Koj puas muaj luv nqi?
  - Koj puas ua pheej yig dua tau?
  - Koj puas txais tshev los yog nyiaj nawb?
  - Yog koj txo nqi, kuv yuav.

  **Nws:** "Nws yog" is the ONLY recorded nws sentence (it already had a check). "Nws tab
  tom ua noj.", "Nws yog leej twg?" etc. have `audio: ''` in speakLessons.js.
- **Hear the Hmong, build the English (`src/components/practice/TranslateStep.jsx`, new),**
  the `build` type with direction `hmong-english`:
  - the recording + the Hmong sentence, every word tappable;
  - a tap shows ONE short meaning under the sentence. The order of sources: the step's own
    `glosses`, then `SHORT_GLOSSES` (kuv = "I / me", koj = "you", nws = "he / she", only
    that, as asked), then the dictionary (`lookupWord`) trimmed to its first meaning;
  - English chips, tap to place or return, Check (case-insensitive, punctuation stripped).
  - Five such steps, all recorded, all with chip-clean English from the data: Kuv nyob zoo
    (I am well, English still marked confirm), Koj puas nyob zoo?, Zoo siab ntsib koj, Pom koj
    sai sai no, Koj puas muaj luv nqi?
  - `isImplemented(step)` (exported from PracticeSteps.jsx) replaces the runner's
    `IMPLEMENTED_TYPES` check, so learners get `build/hmong-english` while the other build
    directions stay admin-only stubs.
- **The lesson is now 32 steps** (31 for learners), ready, no duplicate ids. That's long for
  one sitting; splitting it into "words" and "in sentences" lessons is one array move if wanted.

## 10u. Pronouns intro: spaced, bold, and expanded from the original lesson

Author: *"REWRITE INTRODUCTION … space this out and bold it. Hmong has three for one
person: Kuv is I or me. Koj is you. Nws is he, she, they - the same word for a man or a
woman."* Then: *"use the definition from the original pronoun lesson to expand, these are
first person lessons etc."*

- **ConceptStep** (PracticeSteps.jsx) supports `**bold**` inside a line (`renderBold`) and
  `{ text, list: true }` lines (indented, larger, tighter spacing). Plain string lines get more space (mb-3).
- **`SINGULAR_INTRO.body`** is the author's three lines, each pronoun on its own bold list
  line, plus their role from `lessons/pronouns.js` ("First person: the person speaking" /
  "Second person: the one person being spoken to" / "Third person: one person or thing
  being talked about"). It opens with that lesson's first line and ends by naming the two-
  and three-or-more pronouns (**wb, neb, nkawd** / **peb, nej, lawv**) the series builds toward.
- Nws's example row now says "he / she / they", matching the author's line.

## 10v. Path flashcards: "Learning" stays on the card

Author: *"for paths make it so that when a user presses learning it doesn't move them to
the next."* `app/path/[unitId]/flashcards.jsx` now passes `advanceOnLearning={false}`.
Learning / Known only mark the word, and the learner moves on with the deck's own ← / →
buttons. That makes **every flashcard deck in the app** behave the same (Review, the daily
session, the path deck, Study Mode and the notebook): marking never moves on by itself.
Flashcard.jsx keeps both advance flags, so a screen can turn it back on.

## 10w. Sentence steps: Check is replaced by the translation + word list

- **Comprehension header** (author: *"Comprehend - Build the sentence that you can hear"*):
  a small "COMPREHEND" label over a bold "Build the sentence that you can hear." Was
  "Listen, then build what you hear".
- **After Check** (author: *"make the check button disappear, and be replaced by what the
  translation is in English and the words in this sentence … vice versa"*): the Check
  button is gone once pressed. In its place:
  - ComprehensionStep (build the Hmong) → "In English: <step.english>" + Words in this sentence
  - TranslateStep (build the English) → "In Hmong: <step.hmong>" + Words in this sentence
- New `src/components/practice/Translation.jsx` (a quiet cream row, renders nothing without
  text). `SentenceWords` got a `defaultOpen` prop; these two steps open it, while the sentence
  builder keeps it closed.
- `vocabPractice.js`: the three hand-written comprehension steps (kuv nyob zoo, the koj and
  nws placeholders) got `english`, copied from English already in the file. No new Hmong.
  "I am well" is still marked *confirm*.

## 10x. Consonants join Vocab Practice, in the author's order

The author's order: singular pronouns → single consonants → dual pronouns → double →
plural pronouns → triple → quadruple → consonant review → vowels (main vowels first) →
tones → tones with vowels / reading → yog. *"Vowels would be with tones … firstly introduce
main vowels, and then the tones and then tones and vowels."*

- **One topic.** Pronouns and consonants share the topic so the order holds. The title is
  now "Foundations" (id still `pronouns`, so no route changes). The pronoun section is
  renamed "Singular pronouns" (it was "First person pronouns").
- **Built: blocks 2, 4, 6, 7, 8** in the new `src/data/consonantPractice.js`, generated
  from reference.js `consonants` (same letters, hints and recordings as the Alphabet tab,
  no new Hmong).
  - Parts, grouped by sound: single 3 parts, double 4 (puff of air / quiet h- / nasal n- /
    the rest), triple 3, quadruple 1. To regroup, move letters in `PARTS`.
  - Each part: an intro card with every letter playable → hear-and-say per letter →
    "Which letter do you hear?" per letter.
  - Wrong options are look-alikes already taught (nph against ph, np, nth). Singles have
    no look-alikes, so they draw from the same part.
  - Review: 19 listening questions across all four groups, with distractors from the whole alphabet.
  - A dev-only warning fires if reference.js gains a consonant that isn't in a part.
- **PickStep** got `promptLang: 'audio'`: listen only, no prompt text, hero play button,
  optional `heading`.
- The topic screen's circle uses `lesson.badge` ("1", "2", "All", "✓") when a lesson has one.
- **Not built** (left as commented section slots in `practiceTopics`):
  - 3 Dual pronouns: `nkawd` has no recording.
  - 5 Plural pronouns: all three are recorded.
  - 9–12: vowels, tones, tones + vowels, yog.

## 10y. Consonants: "+ h" and "n +" explained on every letter

Author: *"with + h, it's the single consonant with a breath after; with n +, it's the single
consonant with a nasalized 'n' sound at the beginning of it. Write this for all."*

- `builtFrom()` in consonantPractice.js writes the line for every letter that fits:
  - ph → "p with a breath after"
  - np → "p with a nasal "n" sound at the beginning"
  - nph / ntsh → both
  - tsh / nts → the same rules on a double consonant
- The line shows beside each letter on the intro card and under it on the say-it card.
  Letters with no rule keep the "sounds like" hint.
- **Deliberately excluded:** hl, hm, hn, hml, hny (the h comes first, a quiet sound) and ny
  (its own sound, not n + y).
- The part intros are reworded to the author's words ("**+ h**: the single consonant with a
  breath after it"). The old notes are kept as comments.
- **Hand-written lines** (`EXPLAIN`, they win over the rules), from the author the same day:
  - hl / hm / hn: "sounds like "voiceless l": an l with an h breath, like breathing out "h"" (m, n likewise)
  - ml: "an m, kind of nasalized, running into the l"
  - pl: "a p followed by l"
  - ny: "a nasalized n"
  - ts: "sounds like "ch" in English, with a noticeable t before it"
  - tx: "sounds like "ts" in English, with the t coming first"
  - xy: "sounds like "sh-y", with the x coming first"
  - Still on "Listen, then copy it.": hml, hny.
- **Group intros** (`GROUP_INTRO`; author: *"these consonants often are sounds combined
  together … double: a nasalized n before or a breathy h after; triple: both; quad: both
  but with the more unique double"*). These sit on the first part's card of each group:
  - Double: the two patterns (n + p, p + h); hl, ny and ts are their own sounds.
  - Triple: nph = n + p + h, nts = n + ts, tsh = ts + h; hml and hny put the h in front.
  - Quadruple: nplh / ntsh / ntxh = n + pl / ts / tx + h. The quad part note is commented out
    because it repeated this.

## 10z. Consonants introduction (placeholder) + comprehension wording

- **Intro, PLACEHOLDER** (author: *"need an introduction … consonant + vowel + tone … Kuv =>
  K u v … write it placeholder for now … then we will introduce the first few singular
  consonants"*). There are four concept cards at the start of Single consonants Part 1
  (`CONSONANTS_INTRO` in consonantPractice.js):
  1. Consonants: the three parts, Kuv = K + u + v.
  2. In a sentence: Kuv nyob zoo broken word by word, plus nplooj and ntxhais as
     "more letters, one sound".
  3. The consonants: the counts (56 = 17 single + 22 double + 14 triple + 3 quadruple,
     computed from reference.js), why they matter, and "a letter at the end is the tone".
  4. Vowels and tones: briefly, "we'll learn them properly later".
- Then Part 1's own card: "Let's start with the first few single consonants", plus a
  warning. Reworded the same day to the author's version: RPA borrows English letters but
  can still confuse; **c** doesn't sound like an English c, while **k** does. The original
  "c is closer to a j" line is commented out.
- Condensed from lessons/hmong-word-structure.js and lessons/singular-consonants.js. No new
  Hmong: every word is already in the app, and the one sentence is the author's.
- **Comprehension heading**: "Build the sentence from what you can hear." (was "…that you
  can hear.", earlier the same day).

## 10aa. Translate step redesign, nyob in context, sentence details in the sheet

- **TranslateStep, Duolingo-style** (author: *"kinda like Duo Lingo … make the border
  bigger, definitions bigger too"*):
  - Layout: a "Write this in English" heading, then the speaker beside the Hmong sentence.
    The words are underlined and tappable.
  - Meanings show in a big bordered bubble (text-lg) under the sentence. It isn't a
    popover over the word, because Android draws those under later content.
  - Answer: two ruled lines.
  - Tiles: white with thick borders (2px, 5px along the bottom). A placed tile leaves a
    grey gap in the bank.
  - Check is full width and disappears once pressed. The old layout is kept as OLD_LAYOUT
    at the bottom of the file.
- **nyob = state of feeling** (author: *"nyob, in this context, for 'kuv nyob zoo' … means
  state of feeling"*):
  - `withContextGlosses` in vocabPractice.js gives every step with "nyob zoo" `glosses.nyob
    = "to be (a state of feeling): how you are"`. That's 8 steps in the pronouns lesson.
  - The tap bubble and "Words in this sentence" use it (SentenceWords has a new `glosses`
    prop). The dictionary's nyob ("to be located; to live; to stay") is unchanged.
- **Translation + words in the Correct / Not quite sheet** (author: *"put the correctness
  and words in this sentence directly within the correct! or incorrect modal … higher
  up"*):
  - For comprehension and translate steps, FeedbackSheet now shows "In English" / "In
    Hmong" and the open word list. The list scrolls inside the sheet past 230px.
  - So the sheet rises much higher, and `sheetClearance(step)` gives the runner matching
    scroll room.
  - The step cards no longer show them (§10w's in-card version is commented out).
  - "Answer:" on a wrong translate step now shows the English (it showed the Hmong).
  - **Later the same day:** the word list in the sheet now starts CLOSED. The author
    reported an error showing it open there (likely the Collapsible measuring its height
    inside the sheet's ScrollView). It opens with one tap. Was `defaultOpen`.

## 10ab. Dual + Plural pronoun lessons (blocks 3 and 5)

Author: *"add in the lessons for second, and third person pronouns"*, confirmed as the Dual
and Plural blocks of the course order. Both are now live in their slots (after Single
consonants and after Double consonants). Both are free (the whole topic is).

- **vp-pron-dual "Wb, Neb, Nkawd"** (10 steps):
  1. The intro.
  2. Hear and say wb and neb.
  3. Meaning picks for all three.
  4. English → Hmong picks, each against its one-person and three-or-more partners
     (you two → Koj / Neb / Nej / Wb).
  5. A 6-pair match with the singulars.
- **vp-pron-plural "Peb, Nej, Lawv"** (11 steps):
  1. The intro, ending with the full nine-pronoun table by person (first / second / third ×
     one / two / three or more).
  2. Hear and say all three.
  3. Picks both ways.
  4. A 6-pair match of dual against plural.
- **Intros are the author's words** from lessons/pronouns.js (the pronoun notes, "In English,
  we use 'we' whether…", "Wb and neb both refer to EXACTLY two people…").
- **Word-level only:** no recorded sentence in the app uses these six words, so there are no
  sentence steps yet.
- **nkawd has no recording**, so it has no speak step. A speak step without audio would hide
  the whole lesson. It's still in the intro, the picks and the match.

## 10ac. Reviews enlarged + Build-them final, Part 4 emphasis, Reference notes

- **Listening review split** (author: *"increase the final consonant review, and split it
  into 2 parts … consonant review would include everything"*). All 56 consonants, each once,
  in course order, halved:
  - Part 1 (`vp-cons-review`, old id kept): the singles + the first 11 doubles.
  - Part 2 (`vp-cons-review-2`): the rest.
  - The old 19-question sampler is commented out.
- **Final review, "Build them"** (`vp-cons-build`; author: *"a scrambled comprehension for
  every single, double, triple, quad, for once"*). Each of the 56 once: hear it, build it
  from its scrambled letters plus one decoy.
  - The decoy is the first of n / h / l / y / s / x the letter doesn't contain.
  - ComprehensionStep got LETTER MODE (`letters`, `decoys`, `heading`). Check now unlocks on
    `placed.length === tokens.length`, which is the same as before when there are no decoys.
  - FeedbackSheet skips the word list for letter steps and shows the consonant as the answer.
  - **Split per level, later the same day** (author: *"I asked for consonant review for each
    specific level, for example, single get their own consonant review with all
    consonants"*). It's now four lessons, `consonantBuildLessons`:
    - `vp-cons-build-single` (17), `-double` (22), `-triple` (14), `-quadruple` (3).
    - Every consonant of the level once, in a fixed mixed order.
    - Badges S / D / T / Q.
    - The one-lesson `vp-cons-build` is commented out.
  - **Then moved into their levels** (author: *"the consonant review for the specific
    consonant amounts will be within each consonant table, double review → in double as the
    final"*):
    - Each build review is the LAST lesson of its own section (`consonantBuildFor[group]`),
      with a ★ badge.
    - Consonant review keeps only the two listening parts.
- **Double Part 4 emphasis** (author: *"emphasis each letter; a nasalized 'n' coming before
  the 'y', noticeable 't'"*):
  - ny / ts / tx / xy now bold the letter to listen for, and Part 4 got a note saying so.
  - The intro card and the say-it card render `**bold**` in explanations now (renderBold).
- **Reference tiles** (author: *"include the descriptions I explained … into the reference
  for each word if it can fit"*): each consonant tile shows a tile-sized version under its
  sound line. Full sentences don't fit 100px tiles.
  - Rule ones: "nasal "n" + p + breath".
  - The author's: "nasal "n" before "y"".
  - `consonantNote()` in consonantPractice.js. Singles, hml and hny have none.
- **Documentation:** `notes/2026-11-22-foundations-course.md` (the reference record + teaching
  notes) and `learning/feature-logic/foundations-content-guide.md` (code walkthrough).

## 10ad. Vowels and tones (blocks 9–11), in Emily's voice

The author asked how to do vowels and tones (*"vowels no tones by themselves first … but idk
how to introduce the tones, one tone at a time … or tones scrambled together"*), then said
*"use emily's recordings"*. Built in the new `src/data/vowelTonePractice.js`:

- **Single vowels:** a e i / o u w, then a ★ build review.
- **Double vowels:** ai au aw / ee ia oo ua, then a ★ build review (decoy = a look-alike
  vowel letter).
- **Tones, on `a`:**
  1. level: mid, b, s
  2. moving: v, j
  3. tricky: m, g, d

  Each part's picks mix in every tone learned so far, and each new tone is asked twice.
  ★ all eight scrambled.
- **Tones on every vowel:** single and double vowels, two tones each, rotating; "which tone?"
  picks interleaved with build-the-syllable (decoy = a wrong tone letter). ★ every vowel once.
- **Audio:** Emily's for all 104 syllables (`VOWEL_TONE_AUDIO_FEMALE`, all in audioMap.js).
- **Reuse:** `seededShuffle` and `distractors` are now exported from consonantPractice.js
  for reuse.
- **Wording:** condensed from lessons/vowels.js and lessons/tones.js. The d tone's "pod (?)"
  example is skipped (unconfirmed).
- **Checks:** all 13 lessons have audio on every step, valid picks, unique ids, and are
  ready. Lint is clean; web and android build.

## 10ae. Vowel + tone builds: hear the two syllables side by side

Author: *"if someone builds ud instead of uv, they get it incorrect, the incorrect modal shows
side by side so the user can hear the differences between ud and uv, determined by the vowel
provided in the challenge, the same logic would apply if they got it correct."*

- **The data:** each vowel + tone build (`syllableBuild` in vowelTonePractice.js, 25 steps)
  carries `compare: { answer, trap }`. Each side has the syllable, its tone name and Emily's
  recording, all on the challenge's own vowel. The trap is the vowel + the decoy tone.
- **The panel** (FeedbackSheet `ComparePair`) shows two cards side by side, each with a play
  button:
  - Wrong: **Answer** (green) next to **You built** (red), for example uv vs ud. If what they
    built isn't a real syllable (letters out of order), the second card plays the trap
    instead, labelled with what they built.
  - Right: **You built** (green) next to **Not this one**, so they still hear the contrast.
  - The plain "Answer:" line is hidden for these steps (the cards show it). `sheetClearance`
    adds room for the cards.
- **Plumbing:**
  - `onResult` takes an optional second argument now: ComprehensionStep sends `{ built }`.
  - PracticeRunner keeps it as `detail` (first one wins, cleared on Continue) and hands it to
    the sheet.
  - Steps that don't send one are unchanged.

## 10af. Tones on every vowel × 4 parts; missed steps repeat until right

- **Four longer parts** (author: *"make tones on every vowel a bit longer with more content,
  and make it so that there is four of them"*). 12 vowels (all but the anchor a), three per
  part: e i o / u w ai / au aw ee / ia oo ua. 28 steps each. Per vowel:
  1. A card with it in all eight tones (playable).
  2. Say one syllable.
  3. Four "which tone?" picks (four different tones, rotating).
  4. Two syllable builds (with the side-by-side compare).
  5. NEW "which syllable do you hear?": same tone, look-alike vowels (ev / eev / uv / ov).

  ★ Build review unchanged. Ids vp-tone-vowels-1/-2 are reused; -3/-4 are new. The old
  two-part version is commented out.
- **Repeat until right** (author: *"if a user fails a step, we continue to repeat the step
  until they complete it, randomized with other steps they didn't complete; if it's just one,
  add a random redo step so there is variation"*). PracticeRunner `handleResult`:
  - EVERY wrong answer re-inserts a fresh copy (`~retryN`) at a random spot among the steps
    still to come, never straight next.
  - If nothing is left, a random other built, graded step from the lesson (`~redoN`, flagged
    `redo`) goes in first, then the missed one.
  - Only first tries count toward the score. "One more time" shows on retries, not redos.
    "We'll come back to this one" shows on every miss now.
  - `baseStepId()` strips the suffixes, so completion is saved under the original id.
  - Simulated with a learner missing one step 3× and another 1×: no immediate repeats, a redo
    before the last lone miss, and the lesson ends only once both are right.
  - Was: the first miss only, one copy appended at the end.

## 10ag. Speak → Alphabet: tone drills are now "one tone on every vowel"; vocab tone parts regrouped

- **Speak tab, Alphabet section, "The tones"** (author: *"for the eight tones within the
  alphabet drill, add the tones + vowels, and comment out the current tones. For each tone,
  have the user see the tone on every vowel … like in reference, but include the record /
  playback feature"*):
  - Eight new drills, one per tone, each with that tone on all 13 vowels (High → ab, eb, ib…
    aib, aub…). They use the consonant/vowel drill screen (`/speak/family/…`): tap a tile to
    hear it, "Hear it again", record, play back, compare. Both voices follow the voice toggle.
  - Data: `toneFamilies` in src/data/wordFamilies.js (kind `'tone'`, ids
    `family-tone-<slug>[-<vowel>]`), generated from reference.js tones and vowelToneAudio.js.
    All 104 have both voices.
  - The drill screen gets a `SyllableCard` for kind 'tone': **a** (vowel) + **b** (tone,
    "never said: it sets the pitch"), instead of "N letters, one sound". "Pick a syllable"
    and "every syllable" wording.
  - The old Cim-name drill (speak.js group 'speak-tones') is commented out on the Speak tab,
    along with `toneGroups`. The Alphabet count is now `wordFamilies.length`.
  - Reference → Tones' practice link now opens the new High tone drill (it opened the old
    drill).
  - Lint: the drill screen's 6 rules-of-hooks errors are PRE-EXISTING (the `SPEAK_ENABLED`
    early return), untouched.
- **Vocab "Tones on every vowel" regrouped by sound** (author: *"ai is not with the single
  vowels; do ai au aw, then ee ua oo ia"*, then *"move o into u, w, because o sounds similar
  to u and w, and put a back into e, i, because a sounds similar"*):
  - The parts are now **a e i** / **o u w** / **ai au aw** / **ee ua oo ia** (28 / 28 / 28 /
    37 steps). `a` joined the rotation.
  - Was: e i o / u w ai / au aw ee / ia oo ua.
- **Every tone keeps its Hmong name** (author: *"for every tone, still refer to them by their
  Hmong name too, for example, b high tone is still Cim Siab"*). The Cim name is reference.js
  `example2`.
  - Vocab tone lessons: `toneName()` = "High · Cim Siab" on example rows, say-it cards and the
    compare cards. Options read "ab (high, Cim Siab)". Tone lines read "High (b), Cim Siab".
    The tones intro explains the Cim names.
  - Speak tone drills: titles are "High tone (b) · Cim Siab", and the syllable card shows the
    Cim name beside the tone chip.

## 10ah. Every Foundations intro expanded (PLACEHOLDER, for the author to rewrite)

Author: *"make the introductions for everything a bit better, and explains everything, I will
fix it later, but will add to it."* Every intro card in the topic (55 cards) now says what
the lesson covers, why it matters, how to listen or say it, and what the steps will ask.

**Rules followed:**
- The author's lines are kept word for word (the pronoun definitions, the c / k warning, the
  + h / n + rules, the per-letter explanations). New lines sit around them.
- English only. Every Hmong word used was already in the app.
- Each addition is marked `// + 2026-11-22, the "explain everything" pass (PLACEHOLDER)` in
  the code, with "Was:" where a line was replaced.

**What changed:**
- **Consonants:**
  - The opening adds RPA ("ordinary Roman letters, very regular, so you can work out how to
    say a new word") and a new card, "How these lessons work" (levels → parts, meet / say /
    pick, ★ build reviews, misses come back).
  - Group intros add why it matters (p vs ph = different words), a how-to-hear tip (hand in
    front of your mouth for the breath; the n + hum starts in the nose), a say-it-slowly tip
    for triples, and an outline of the four double parts.
  - Each part ends with "In this part: …" and the three steps.
  - The listening reviews explain mixed wrong answers and "listen to the start and the end".
  - The build reviews explain how building works and why the extra letter is a trap.
- **Vowels:**
  - The intro adds what to listen for (some close to English, w has no English letter), why
    look-alikes are grouped, and the three steps.
  - The double-vowel opener adds "one smooth sound, many move", plus "In this part".
  - The build reviews explain how it works and the trap letter.
- **Tones:**
  - The intro adds why tones are hard for English speakers, a three-question listening
    guide (high / mid / low? flat / up / down? breathy?), humming along, and the plan.
  - Each part adds "play them one after another", why flat tones come first, how earlier
    tones are mixed in, and that each new tone comes up twice.
  - The review adds a warm-up and the easy-to-mix-up pairs (j / m, v / d, g).
- **Tones on every vowel:** why the part's vowels are together, how building works with the
  side-by-side compare, a per-vowel "same shapes as on a" line, and a review "two questions
  in one" line.
- **Pronouns:**
  - Singular: "why start here", plus the steps line updated (English building, tap a word,
    misses come back until right).
  - Dual: "how to choose" (how many? who's included?) and the kuv-for-two-people trap.
  - Plural: "find the row, then the column".

## 10ai. Build real words (2026-11-23)

The final Foundations block: recorded dictionary words built from consonant + vowel + tone
pieces, in four parts by consonant length (1, 2, 3, 4 letters). It includes no-consonant
words (wb, ob, ua) and mid-tone words (no correct tone piece), and Check is always on.
Full record: `notes/2026-11-23-build-real-words.md`.

## 11. Learning material written this session (for the author)

- `learning/feature-logic/vocab-practice-guide.md`: how Vocab Practice works and the comprehension step stage by stage (stages 1–4 now done by the author)
- `learning/feature-logic/feedback-sheet-guide.md`: the bottom sheet, in depth
- `learning/exercises/shelf-and-cart-exercise.js`: a runnable mini exercise for the chip logic (shelf = all chips, cart = placed, left = pool), no answers. `node learning/exercises/shelf-and-cart-exercise.js`

## Files touched

```
src/components/practice/ComprehensionStep.jsx   (rewritten around the author's stages 1–4)
src/components/practice/FeedbackSheet.jsx       (new)
src/components/practice/PracticeRunner.jsx      (slide-in, onFeedback, spacer)
app/practice/[lessonId].jsx                     (feedback state + sheet)
app/review.jsx                                  (no auto-advance, big Skip)
src/components/vocabulary/Flashcard.jsx         (comment only)
app/(tabs)/index.jsx                            (Phrase of the day → Vocab practice card)
src/components/vocabulary/VocabCategoryGrid.jsx (Drills list commented out)
app/(tabs)/learn.jsx                            (paths only)
src/lib/pathProgress.js                         (stepLockedBy)
app/path/[unitId]/index.jsx                     (locked step rows)
app/quiz/[topicId].jsx                          (path-quiz guard)
app/words/sentences/[groupId].jsx               (path-sentences guard)
app/path/[unitId]/reading.jsx                   (reading guard)
learning/…                                      (guides + exercise above)
src/data/vocabulary.js                          (14 verb glosses, originals commented above)
src/data/stories.js                             (Zong Vang free)
notes/2026-11-19-vocab-practice-skeleton.md     (§10 added), notes/TODO.md
```
