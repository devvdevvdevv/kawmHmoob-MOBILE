# Reviewing a batch

Each row is an example sentence that already exists in `src/data/vocabulary.js`
and is tagged `source: 'ai'`. That tag is the only thing keeping it out of the
sentence builder.

Open `batch-01.json` and set `"ok"` on each row:

| `ok` | meaning |
|---|---|
| `true` | the sentence is correct — approve it as written |
| `false` | it is wrong — leave it parked as a draft, do not ship it |
| `null` | not looked at yet (the default) — skipped, come back to it |

To FIX a sentence rather than reject it, edit `hmong` and/or `english` in place
and set `"ok": true`. The importer writes your text and treats it as yours.

Then:

```bash
node scripts/approve-sentences.mjs _incoming/review/batch-01.json          # dry run
node scripts/approve-sentences.mjs _incoming/review/batch-01.json --write  # apply
```

Approving a row does two things to that entry in `src/data/vocabulary.js`:
it deletes `source: 'ai'`, and it removes `'unreviewed'` from `tags` if present.
Nothing else on the entry is touched.

## Why the order is what it is

batch-01 is the FREE path units, in course order — the first thing a stranger
taps, and the thinnest part of the app. Reading support comes last; it is the
reader's dictionary rather than a deck, so a mistake there reaches fewer people.
The value is front-loaded, so stopping after two batches is a real win, not an
unfinished job.

## Re-running

`node scripts/export-drafts-for-review.mjs` rebuilds the batches from whatever
is still tagged, so approved work never reappears. It deletes the previous
`batch-*.json` files, so finish or copy a batch before re-running.
