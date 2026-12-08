# 2026-12-07: Phase 1 release blockers, the 🤖 half cleared

PLAN.md Phase 1. After this, **all 8 checks pass** (`check-vocabulary`, `check-splits`,
`check-path`, `check-reading`, `check-undefined-refs`, `check-theme`, `check-notes`,
`convert-audio --check`), plus lint on the edited files and `npx expo export --platform web`.
Re-run them all right before the EAS build.

The day before: notes/2026-12-06-audio-wav-to-mp3.md (the WAVs are out of the bundle).

## Decisions (author, 2026-12-07)

| Question | Answer |
|---|---|
| Days & Months: which weekday names? | **Formal only** |
| Classifiers / Common Nouns over the 20 cap | **Claude proposes, author approves** (approved below) |
| Unverified AI path sentences (You & Me, Time & Days, Daily Life, Questions) | **Author reviews them before release.** Not labelled or gated. |
| The ~1,112 Claude-written dictionary entries | **Label them** (not hide, not wait for a review) |
| check-theme's rounded-xl hits | **Exempt chips, fix the card** |

## 1. check-path: 9 problems → 0 (src/data/path.js)

- **`u-calendar`:** all **7** weekdays were broken, not just Thu–Sun as PLAN said. The
  dictionary split each weekday into `days-of-week-<day>-formal` and `-infomal`, so the
  plain `days-of-week-monday` etc. no longer existed. The unit now lists the `-formal` ids:
  7 weekdays + 12 months = 19 words. The old line is commented in place.
  - ⚠️ Not fixed, flagged: the informal ids are spelled **`-infomal`** (typo). Renaming them
    would change progress keys, so they're left alone.
  - ⚠️ Not fixed, flagged: several formal entries carry "(formal)" inside `hmongRPA`
    (`Zwj Hli (formal)`), so learners see it as part of the Hmong. Friday's (`Zwj Kuab`)
    doesn't. Worth a cleanup pass.
- **`u-classifiers` 24 → 20:** an explicit `words` list. Left out (commented in place):
  **tais, poom, rooj, tsev**, the four with no audio, so the path has no silent cards. They
  stay in the dictionary and the Classifiers study set.
- **`u-common-nouns` 22 → 20:** left out **phiaj, hom phiaj**, the only two with no classifier
  in their gloss. ⚠️ `common-nouns` is a PATH-ONLY category, so these two are now not shown
  anywhere. Uncomment them to restore.

## 2. Dictionary "unreviewed" label (src/components/vocabulary/WordDetail.jsx)

- Claude-written entries already carry `tags: [..., 'unreviewed']` (TODO.md "1112 dictionary
  entries…"). Until now the only sign was the raw word "unreviewed" in the Tags field.
- Now: one plain line under the status badge, **"Not yet checked by a native speaker."**
  It's not a banner (standing rule: no decorative banners).
- `unreviewed` is filtered out of the Tags field, since the line says it in words.
- **Reviewing a word = delete its `'unreviewed'` tag.** The line disappears on its own.
- Only the word page shows it. Flashcards, search results and VocabList don't.

## 3. check-notes: 3 failing claims, the CLAIMS were stale (scripts/check-notes.mjs)

The three 2026-09-09 claims ("Learn hoists visibleUnits", "renders from visibleUnits", "has a
progress bar") read the live Learn hub, which the author archived 2026-11-22 ("only the paths
remain"). The script masks comments, so the archived code looked missing. Following the
script's own rule (fix whichever is wrong, never delete a claim), the claims now check:
- the hoisted `visibleUnits` is kept, commented out, for restore;
- the archived chapters still render from `visibleUnits` when restored;
- Learn renders `<PathList` (paths only).

The old claim text is kept in a comment above them.

## 4. check-theme: 14 problems → 0

- **Chips exempt** (scripts/check-theme.mjs). A line counts as a chip if it has
  `style={TILE}` or pill padding (`px-3`/`px-4` with `py-1.5`/`py-2`/`py-2.5`). 11 hits were
  chips: the sentence builder, translate, word-build, the writing spelling tiles. They keep
  `rounded-xl`, with no visual change.
- **Two real cards → `rounded-md`** (a small visible change):
  - FeedbackSheet's CompareCard (the two boxes after a tone answer);
  - TranslateStep's meaning bubble.
- **mix.jsx:** the inactive preview box's `border-cream-200` hairline became
  `border-transparent`. `border-2` is kept so the box doesn't shift when it turns green.
- Hardcoded-hex warnings (admin-users, ToneCurve) aren't fatal and were left as they are.

## Phase 1: what's left (all 🧑)

1. Review the unverified path sentences.
2. Ads, if they're on: AdMob account and IDs, EEA/UK consent, the Play "Contains ads" and
   Data safety declarations (needed even with ads off, because AdMob ships in the build).
3. Supabase: `{{ .Token }}` in the Reset Password email template.
4. Commit everything.
5. Bump `app.json` `version` past 1.0.0.
6. New EAS build.
7. Test Pro in airplane mode.
8. Play Console: Data safety, content rating, the $4.99 price, the 12-tester / 14-day closed
   test.
