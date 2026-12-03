# Reference ↔ Foundations links, as footnotes (2026-11-25)

Author: *"we need to connect the reference to the Foundations, and vice versa, but do it in a
way where they do not interject, only as reference, like 'See entire alphabet' and 'Practise
pronunciation and understand the differences'."*

Both are **quiet text links** (small, clay, underlined), placed where they don't compete with
anything: no cards, no buttons, no banners.

| From | Where | Link | Goes to |
|---|---|---|---|
| Foundations topic screen (`app/practice/topic/[topicId].jsx`) | under the heading of every alphabet section (Single / Double / Triple / Quadruple consonants, Consonant review, Single / Double vowels, Tones, Tones on every vowel) | **See the entire alphabet →** | the matching Reference tab: `/reference?tab=consonants`, `vowels` or `tones` (`referenceTabFor()`) |
| Reference (`app/(tabs)/reference.jsx`) | at the very end of the Consonants, Vowels and Tones tabs | **Practise pronunciation and understand the differences →** | the Foundations topic (`/practice/topic/pronouns`), via `FoundationsLink()` |

- **Not on:** pronoun or word sections in Foundations, or the Grammar / Search tabs in Reference.

## Later the same day: one alphabet card + the Speak link
**The author asked how to connect Speak → Alphabet with Foundations.** Claude's view: keep them
separate. The Alphabet tab is a free **pronunciation lab**; Foundations is the **guided course**.
They already share their letters and recordings, so they only need to know about each other.
The author then said: *"yes add that, … for the alphabet though please make the nav button a
single button at the top of the foundations and make the UI better."*

- **The alphabet card at the top of Foundations** (`AlphabetCard` in
  `app/practice/topic/[topicId].jsx`). One card titled "THE ALPHABET", with two halves side by
  side:
  - 📖 **Full alphabet**, "Every letter and tone, to look up" → `/reference?tab=consonants`
  - 🎤 **Pronunciation lab**, "Say any letter freely, record, compare" → `/speak?tab=tones`
    (the Alphabet tab)

  It replaces the per-section "See the entire alphabet →" links, which are **commented out**
  (`referenceTabFor` kept for a restore).
- **Speak → Alphabet → Foundations:** a footnote at the very end of the Alphabet tab, "Learn
  them step by step, with listening checks →", opening `/practice/topic/pronouns`.
- **The Speak screen opens a tab from `?tab=`** (new, like Reference), which is how the lab half
  lands on Alphabet.
- **Checks:** lint is clean; web and android build. Not looked at on the phone.
- **Unchanged:** the existing "Practise saying…" Speak rows on Reference.
- **Checks:** lint is clean; web and android build. Not looked at on the phone.
