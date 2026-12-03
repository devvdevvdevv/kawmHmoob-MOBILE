// APPROVE-SENTENCES — mark reviewed example sentences as the author's, in
// src/data/vocabulary.js.
//
//   node scripts/approve-sentences.mjs _incoming/review/batch-01.json          dry run
//   node scripts/approve-sentences.mjs _incoming/review/batch-01.json --write  apply
//
// Input: a batch from export-drafts-for-review.mjs, with `ok` set per row.
//   ok: true   → approve. Deletes `source: 'ai'` and drops the 'unreviewed' tag.
//   ok: false  → rejected. Left parked as a draft, reported, NOT deleted.
//   ok: null   → not reviewed. Skipped silently-ish (counted in the summary).
//
// Editing `hmong` / `english` in the batch and setting ok:true writes that text
// and approves it — a fix and an approval in one pass.
//
// ⚠️ THE MIRROR OF import-sentences.mjs, WHICH TAGS. That script writes new AI
// sentences and stamps every one `source: 'ai'`. This one removes the stamp. The
// tag is the entire gate on the sentence builder (INCLUDE_UNREVIEWED_AI in
// src/lib/sentenceBuilder.js), so removing it ships the sentence to learners —
// which is why this refuses every ambiguous case instead of guessing.
//
// ⚠️ WHAT IT REFUSES, and each refusal names the row:
//   · an id that appears zero times, or more than once, in vocabulary.js
//   · an entry with no `source: 'ai'` (already approved, or never a draft)
//   · an entry whose `source: 'ai'` cannot be pinned to exactly ONE line
//   · an exampleSentence literal it cannot parse back out of the source
// Nothing is written unless every approved row resolves. A partial write across
// a data file this size is worse than a failed run.

import { readFileSync, writeFileSync } from 'node:fs'

const [, , batchPath, ...flags] = process.argv
const WRITE = flags.includes('--write')
if (!batchPath) {
  console.error('usage: node scripts/approve-sentences.mjs <batch.json> [--write]')
  process.exit(1)
}

const VOCAB = 'src/data/vocabulary.js'
const src = readFileSync(VOCAB, 'utf8')
const nl = src.includes('\r\n') ? '\r\n' : '\n'
const lines = src.split(nl)
const rows = JSON.parse(readFileSync(batchPath, 'utf8'))

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Emitting a JS single-quoted string: backslash first, then the quote.
const q = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"

/** Pull `key: 'value'` pairs out of an object literal's inner text, in order. */
function parseLiteral(inner) {
  const out = []
  const re = /(\w+)\s*:\s*'((?:[^'\\]|\\.)*)'/g
  let m
  while ((m = re.exec(inner))) out.push([m[1], m[2].replace(/\\'/g, "'").replace(/\\\\/g, '\\')])
  return out
}

const approved = []
const rejected = []
const unreviewed = []
const problems = []

for (const row of rows) {
  if (row.ok === false) { rejected.push(row); continue }
  if (row.ok !== true) { unreviewed.push(row); continue }

  // ── Locate the entry ──────────────────────────────────────────────────────
  const idRe = new RegExp(`\\bid:\\s*'${esc(row.id)}'`)
  const hits = []
  lines.forEach((l, i) => { if (idRe.test(l)) hits.push(i) })
  if (hits.length !== 1) {
    problems.push(`${row.id}: id appears ${hits.length}× in ${VOCAB} (need exactly 1)`)
    continue
  }
  const at = hits[0]

  // The exampleSentence may be on the id's own line (one-line entry) or a few
  // lines below it (multi-line entry). Scan forward only as far as the NEXT
  // entry, so a neighbour's draft can never be edited by mistake.
  const candidates = []
  if (/source:\s*'ai'/.test(lines[at])) {
    candidates.push(at)
  } else {
    for (let i = at + 1; i < Math.min(lines.length, at + 16); i++) {
      if (/\bid:\s*'/.test(lines[i])) break
      if (/source:\s*'ai'/.test(lines[i])) candidates.push(i)
    }
  }
  if (candidates.length !== 1) {
    problems.push(`${row.id}: found ${candidates.length} \`source: 'ai'\` lines for this entry (need exactly 1)`)
    continue
  }
  const exLine = candidates[0]

  // ── Rewrite the exampleSentence literal ───────────────────────────────────
  const m = lines[exLine].match(/exampleSentence:\s*\{([^}]*)\}/)
  if (!m) {
    problems.push(`${row.id}: line ${exLine + 1} has source:'ai' but no parseable exampleSentence literal`)
    continue
  }
  const pairs = parseLiteral(m[1])
  const get = (k) => (pairs.find((p) => p[0] === k) || [])[1]
  const before = { hmong: get('hmong'), english: get('english') }
  if (before.hmong === undefined || before.english === undefined) {
    problems.push(`${row.id}: exampleSentence is missing hmong or english`)
    continue
  }

  // Keep every key except `source`, in its original order; apply the author's
  // edits if the batch text differs from the file.
  const kept = pairs
    .filter(([k]) => k !== 'source')
    .map(([k, v]) => [k, k === 'hmong' ? row.hmong : k === 'english' ? row.english : v])
  const rebuilt = `exampleSentence: { ${kept.map(([k, v]) => `${k}: ${q(v)}`).join(', ')} }`
  lines[exLine] = lines[exLine].replace(m[0], rebuilt)

  // ── Drop the 'unreviewed' tag, if the entry carries one ───────────────────
  // Same scan window. The tag and the sentence may be on different lines.
  let taggedAt = -1
  for (let i = at; i < Math.min(lines.length, at + 16); i++) {
    if (i > at && /\bid:\s*'/.test(lines[i])) break
    if (/tags:\s*\[/.test(lines[i]) && /'unreviewed'/.test(lines[i])) { taggedAt = i; break }
  }
  if (taggedAt >= 0) {
    lines[taggedAt] = lines[taggedAt]
      .replace(/,\s*'unreviewed'/, '')
      .replace(/'unreviewed'\s*,\s*/, '')
      .replace(/\[\s*'unreviewed'\s*\]/, '[]')
  }

  approved.push({
    id: row.id,
    line: exLine + 1,
    edited: before.hmong !== row.hmong || before.english !== row.english,
    before,
    after: { hmong: row.hmong, english: row.english },
    untagged: taggedAt >= 0,
  })
}

// ── Report ───────────────────────────────────────────────────────────────────
console.log(`${batchPath}: ${rows.length} rows`)
console.log(`  approve   ${String(approved.length).padStart(4)}`)
console.log(`  reject    ${String(rejected.length).padStart(4)}  (left parked as drafts)`)
console.log(`  untouched ${String(unreviewed.length).padStart(4)}  (ok: null — not reviewed yet)`)
if (problems.length) {
  console.log(`\n⚠️ ${problems.length} ROW(S) COULD NOT BE RESOLVED — nothing will be written:`)
  for (const p of problems) console.log('   ' + p)
  process.exit(1)
}

const edits = approved.filter((a) => a.edited)
if (edits.length) {
  console.log(`\n${edits.length} sentence(s) rewritten by the reviewer:`)
  for (const a of edits) {
    console.log(`   ${a.id}`)
    console.log(`     was: ${a.before.hmong}  /  ${a.before.english}`)
    console.log(`     now: ${a.after.hmong}  /  ${a.after.english}`)
  }
}
const untagged = approved.filter((a) => a.untagged).length
if (untagged) console.log(`\n'unreviewed' tag removed from ${untagged} entr${untagged === 1 ? 'y' : 'ies'}.`)

if (!WRITE) {
  console.log('\ndry run — nothing written. Pass --write to apply.')
  process.exit(0)
}

// ── Write, then verify the count moved by exactly the amount expected ────────
const out = lines.join(nl)
const countAI = (s) => (s.match(/source:\s*'ai'/g) || []).length
const was = countAI(src)
const now = countAI(out)
if (was - now !== approved.length) {
  console.error(`\n✗ REFUSING TO WRITE: expected source:'ai' to drop by ${approved.length} (${was} → ${was - approved.length}), got ${now}.`)
  process.exit(1)
}
writeFileSync(VOCAB, out)
console.log(`\n✅ written. source:'ai' ${was} → ${now}.`)
console.log('Next: node scripts/check-vocabulary.mjs   then re-run the export to rebuild the batches.')
