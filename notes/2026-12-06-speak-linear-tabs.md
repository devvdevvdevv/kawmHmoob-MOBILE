# Speak: numbered steps + Continue (2026-12-06)

**Asked:** *"make the speak section have a more linear UI … structured and the user can identify where to go"*. Of three proposals, the author picked **"numbered tabs, but with a more better learning-ish UI"**. No restructure: same screen, same tabs, same cards. All in `app/(tabs)/speak.jsx`.

## The problem it fixes
On 2026-11-26 Speak was set to open on **Vocab** ("the more linear order"). But the tab bar still read **Conversations · Vocab · Alphabet**, so it opened on the middle tab, and nothing said what order to go in.

## What changed
1. **The tab bar is the order:** `1 · Vocab` → `2 · Alphabet` → `3 · Conversations`.
   - Ids are unchanged, so `?tab=tones` deep links still work.
   - The old array is kept as `TABS_BEFORE_2026_12_06`.
   - The tab counts were dropped: "1 · Vocab 9" read as two numbers fighting. `counts` is kept for a restore.
2. **A Continue card** above the tabs:
   - "CONTINUE · STEP 1 VOCAB / Pronouns", with the step number in a clay circle;
   - it opens the first unfinished, open card, in step order;
   - it's hidden once everything open is done.

   A plain card in the hub style, not a banner.
3. **A step header** at the top of each tab: "STEP 2 OF 3", the name, what it's for, and a progress bar with "4 of 20 done" / "Step complete ✓". It replaces the first `SectionHeading` in Vocab and Conversations (both kept in comments). In Alphabet, the step header sits above the existing Tones / Consonants / Vowels headings.
4. **An "Up next" tag** under the title of the first open, unfinished card in each tab. One per tab. Cards keep their footprint.

## How "done" and "Up next" are worked out
`stepItems` in `Speak()` is derived, not stored, from the same progress the cards already read:
- **Vocab:** a topic is done when every lesson the viewer can open is finished. Empty topics are skipped, as `PracticeTopicCard` hides them.
- **Alphabet:** tones, then consonants, then vowels (the tab's order). A family is done when every letter is practised. These are raw word ids, the same as `FamilyCard`.
- **Conversations:** `categoryProgress` done === total.
- **Locked (Pro) items are never "Up next" or Continue.** Pointing a free learner at a paywall isn't "where to go".

## Not done (on purpose)
- **No "Next step →" button at the bottom of each tab.** `TabScreen` has no way to scroll back to the top, so switching tabs from the bottom would land the learner mid-page. Continue covers "where next".
- **The page intro and the voice toggle are unchanged.**

## Checked
- `npx eslint "app/(tabs)/speak.jsx"`: clean.
- `npx expo export --platform web`: builds.
- **Not looked at by hand yet.**

## Open
- [ ] **Look at it on web and on the phone:**
  - the tab bar with the longer labels (it scrolls sideways);
  - the Continue card as a new user and as a part-way user;
  - the Up next tag on each tab;
  - "Step complete ✓".
- [ ] **Author:** rewrite the three step blurbs (`STEPS`) in your own words if wanted.
- [ ] If you'd rather Speak opened on the **step that has the Continue item** instead of always Vocab, that's a small follow-up.
