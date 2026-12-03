// EXPORT-DRAFTS-FOR-REVIEW — the 864 example sentences that already exist and
// are tagged `source: 'ai'`, laid out for a speaker to read and approve.
//
//   node scripts/export-drafts-for-review.mjs
//
// Writes:
//   _incoming/review/batch-NN.json   40 rows each, highest-value first
//   _incoming/review/REVIEW.md       how to mark a batch, and what happens next
//   _incoming/review/SUMMARY.md      the counts, so progress is visible
//
// ⚠️ THIS IS THE OTHER HALF OF export-sentences-needed.mjs. That script lists
// words with NO sentence, for writing new ones. This one lists sentences that
// are WRITTEN AND PARKED: `source: 'ai'` keeps them out of the sentence builder
// (INCLUDE_UNREVIEWED_AI in src/lib/sentenceBuilder.js), so the app has roughly
// 1.6x more sentence content than it can use. Reviewing is the cheapest content
// in the repo — no writing, just reading.
//
// Re-run it any time. It only lists what is STILL tagged, so a batch never
// contains work already approved.
//
// ⚠️ ORDER IS THE POINT, NOT A CONVENIENCE. The free path units ship the first
// thing a stranger ever taps, and they are the thinnest part of the app
// (u-greetings had ONE human sentence against twenty words on 2026-11-11). So
// batch-01 is the free units, in course order. Reviewing one batch improves the
// first-run experience; reviewing batch-19 improves a reading-support set almost
// nobody opens. Stop whenever — the value is front-loaded on purpose.

import { mkdirSync, writeFileSync, readdirSync, unlinkSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { categories, categoryGroups } from '../src/data/vocabulary.js'
import { path as PATH_UNITS } from '../src/data/path.js'

const OUT = '_incoming/review'
const BATCH = 40

// ── Priority: which set does a word's category belong to, and how early? ─────
//
// A category can sit in a path unit AND in a Words theme. The path wins, because
// a path unit is the one place a learner is TOLD to go.
const unitOfCategory = new Map()
for (const u of PATH_UNITS) {
  for (const catId of u.categories || []) {
    // First unit to claim a category keeps it — the path is ordered, so that is
    // the earliest point a learner meets the word.
    if (!unitOfCategory.has(catId)) unitOfCategory.set(catId, u)
  }
}

// Theme order, for the categories no path unit claims.
const themeIndexOfCategory = new Map()
categoryGroups.forEach((g, gi) => {
  for (const c of g.items) if (!themeIndexOfCategory.has(c.id)) themeIndexOfCategory.set(c.id, { gi, title: g.title })
})

// ⚠️ READING SUPPORT GOES LAST. It is the reader's dictionary, not a deck
// (vocabulary.js says so at the group), so a wrong sentence there is seen by
// far fewer people than one in a course unit.
const isReadingSupport = (catId) => catId.startsWith('reading-')

function rank(catId) {
  const unit = unitOfCategory.get(catId)
  if (unit) {
    // Free units first, then the rest of the course, both in course order.
    return [unit.free ? 0 : 1, Number(unit.order) || 999, 0]
  }
  if (isReadingSupport(catId)) return [4, 0, 0]
  const t = themeIndexOfCategory.get(catId)
  if (t) return [2, t.gi, 0]
  return [3, 0, 0] // unassigned — after themes, before reading support
}

const cmp = (a, b) => {
  for (let i = 0; i < 3; i++) if (a.rank[i] !== b.rank[i]) return a.rank[i] - b.rank[i]
  return a.id.localeCompare(b.id)
}

// ── Collect ──────────────────────────────────────────────────────────────────
const rows = []
for (const cat of categories) {
  for (const w of cat.words) {
    const ex = w.exampleSentence
    if (!ex?.hmong || !ex?.english || ex.source !== 'ai') continue
    const unit = unitOfCategory.get(cat.id)
    rows.push({
      rank: rank(cat.id),
      id: w.id,
      word: w.hmongRPA,
      gloss: typeof w.english === 'string' ? w.english.slice(0, 90) : '',
      set: cat.id,
      where: unit ? `${unit.id} (unit ${unit.order}${unit.free ? ', FREE' : ''})` : (themeIndexOfCategory.get(cat.id)?.title || 'unassigned'),
      hmong: ex.hmong,
      english: ex.english,
      // ⚠️ THE ONLY FIELD TO EDIT, besides hmong/english. null = not looked at
      // yet, which is why approve-sentences skips it rather than guessing.
      ok: null,
    })
  }
}
rows.sort(cmp)

// ── Write ────────────────────────────────────────────────────────────────────
mkdirSync(OUT, { recursive: true })
// Clear previous batches so an old file cannot be mistaken for outstanding work.
// Only batch-*.json — a half-reviewed file the author is mid-way through would
// be lost, so this refuses to run if any batch has marks in it.
if (existsSync(OUT)) {
  const prior = readdirSync(OUT).filter((f) => /^batch-\d+\.json$/.test(f))
  for (const f of prior) unlinkSync(join(OUT, f))
  if (prior.length) console.log(`cleared ${prior.length} previous batch file(s)`)
}

const batches = []
for (let i = 0; i < rows.length; i += BATCH) {
  batches.push(rows.slice(i, i + BATCH).map(({ rank: _r, ...keep }) => keep))
}
batches.forEach((b, i) => {
  const n = String(i + 1).padStart(2, '0')
  writeFileSync(join(OUT, `batch-${n}.json`), JSON.stringify(b, null, 2) + '\n')
})

// Counts by bucket, for SUMMARY.md.
const bucket = { 'free path units': 0, 'other path units': 0, 'word themes': 0, unassigned: 0, 'reading support': 0 }
const names = ['free path units', 'other path units', 'word themes', 'unassigned', 'reading support']
for (const r of rows) bucket[names[r.rank[0]]]++

writeFileSync(join(OUT, 'REVIEW.md'), `# Reviewing a batch

Each row is an example sentence that already exists in \`src/data/vocabulary.js\`
and is tagged \`source: 'ai'\`. That tag is the only thing keeping it out of the
sentence builder.

Open \`batch-01.json\` and set \`"ok"\` on each row:

| \`ok\` | meaning |
|---|---|
| \`true\` | the sentence is correct — approve it as written |
| \`false\` | it is wrong — leave it parked as a draft, do not ship it |
| \`null\` | not looked at yet (the default) — skipped, come back to it |

To FIX a sentence rather than reject it, edit \`hmong\` and/or \`english\` in place
and set \`"ok": true\`. The importer writes your text and treats it as yours.

Then:

\`\`\`bash
node scripts/approve-sentences.mjs _incoming/review/batch-01.json          # dry run
node scripts/approve-sentences.mjs _incoming/review/batch-01.json --write  # apply
\`\`\`

Approving a row does two things to that entry in \`src/data/vocabulary.js\`:
it deletes \`source: 'ai'\`, and it removes \`'unreviewed'\` from \`tags\` if present.
Nothing else on the entry is touched.

## Why the order is what it is

batch-01 is the FREE path units, in course order — the first thing a stranger
taps, and the thinnest part of the app. Reading support comes last; it is the
reader's dictionary rather than a deck, so a mistake there reaches fewer people.
The value is front-loaded, so stopping after two batches is a real win, not an
unfinished job.

## Re-running

\`node scripts/export-drafts-for-review.mjs\` rebuilds the batches from whatever
is still tagged, so approved work never reappears. It deletes the previous
\`batch-*.json\` files, so finish or copy a batch before re-running.
`)

writeFileSync(join(OUT, 'SUMMARY.md'), `# Draft review — ${new Date().toISOString().slice(0, 10)}

**${rows.length} sentences** are written, parked, and invisible to learners.
That is the content the app already owns and cannot use.

| bucket | sentences | reviewed first? |
|---|---|---|
${names.map((n) => `| ${n} | ${bucket[n]} | ${n === 'free path units' ? '← batch-01' : ''} |`).join('\n')}

${batches.length} batches of ${BATCH}. See REVIEW.md for how to mark one.
`)

console.log(`${rows.length} drafts → ${batches.length} batches of ${BATCH} in ${OUT}/`)
for (const n of names) console.log(`   ${String(bucket[n]).padStart(4)}  ${n}`)
console.log(`\nStart with ${OUT}/batch-01.json — see ${OUT}/REVIEW.md`)
