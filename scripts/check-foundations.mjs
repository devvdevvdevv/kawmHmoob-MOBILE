// CHECK FOUNDATIONS — every Vocab Practice lesson, the checks Claude ran by hand while
// building the course (2026-11-22 → 25), saved so the author can re-run them after any edit.
//
//   node scripts/check-foundations.mjs
//
// For every lesson in every topic (src/data/vocabPractice.js → practiceTopics) it checks:
//   • step ids are unique inside the lesson (the runner and progress keys need that)
//   • every pick's answer is one of its options, and options don't repeat
//   • every speak / pick / comprehension / wordbuild step has audio
//   • every compare card (vowel + tone builds) has audio on both sides
//   • every wordbuild's answer pieces are among its options, 4 distinct per row
//   • the lesson is visible to learners (lessonIsReady: no speak step without audio)
//   • every audio path is in src/lib/audioMap.js (otherwise it can't play)
// Prints one line per lesson and exits 1 if anything is wrong.
//
// Node can't resolve this app's extensionless imports in some files, but vocabPractice and
// everything it pulls in (consonant / vowel-tone / word-build data, reference, vocabulary)
// use explicit .js paths, so a plain dynamic import works.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const m = await import(pathToFileURL(path.join(root, 'src/data/vocabPractice.js')).href)
const audioMap = fs.readFileSync(path.join(root, 'src/lib/audioMap.js'), 'utf8')

const AUDIO_TYPES = ['speak', 'pick', 'comprehension', 'wordbuild']
const inMap = (a) => audioMap.includes(String(a).replace(/^\/?assets\/audio\//, ''))

let problems = 0
let lessons = 0
let steps = 0
for (const topic of m.practiceTopics) {
  console.log(`\n${topic.title}`)
  for (const section of topic.sections) {
    console.log(`  ${section.title}`)
    for (const l of section.lessons) {
      lessons++
      const issues = []
      const st = l.steps || []
      steps += st.length
      const dup = st.map((s) => s.id).filter((id, i, a) => a.indexOf(id) !== i)
      if (dup.length) issues.push(`duplicate ids ${[...new Set(dup)].join(', ')}`)
      for (const s of st) {
        if (s.type === 'pick') {
          if (!s.options?.includes(s.answer)) issues.push(`${s.id}: answer not in options`)
          if (new Set(s.options).size !== s.options?.length) issues.push(`${s.id}: repeated option`)
        }
        // Audio: required where the learner must hear something. A pick can legitimately be
        // text-only (English → Hmong), so only audio-mode picks require it.
        const needsAudio = AUDIO_TYPES.includes(s.type) && (s.type !== 'pick' || s.promptLang === 'audio')
        if (needsAudio && !s.audio) issues.push(`${s.id}: no audio`)
        if (s.audio && !inMap(s.audio)) issues.push(`${s.id}: audio not in audioMap (${s.audio})`)
        if (s.compare) {
          for (const side of ['answer', 'trap']) {
            const a = s.compare[side]?.audio
            if (!a) issues.push(`${s.id}: compare ${side} has no audio`)
            else if (!inMap(a)) issues.push(`${s.id}: compare ${side} audio not in audioMap`)
          }
        }
        if (s.type === 'wordbuild') {
          s.pieces.forEach((p, i) => { if (!s.options[s.kinds[i]]?.includes(p)) issues.push(`${s.id}: piece "${p}" missing from ${s.kinds[i]} options`) })
          for (const k of ['consonant', 'vowel', 'tone']) {
            const o = s.options[k] || []
            if (o.length !== 4 || new Set(o).size !== 4) issues.push(`${s.id}: ${k} row is not 4 distinct options`)
          }
          // The pieces' own sounds (2026-11-25): every consonant, vowel and vowel + tone option.
          for (const [group, map] of Object.entries(s.sounds || {})) {
            for (const [key, a] of Object.entries(map)) {
              if (!a) issues.push(`${s.id}: no ${group} sound for "${key}"`)
              else if (!inMap(a)) issues.push(`${s.id}: ${group} sound for "${key}" not in audioMap`)
            }
          }
          if (!s.sounds) issues.push(`${s.id}: no piece sounds`)
        }
      }
      if (!m.lessonIsReady(l)) issues.push('hidden from learners (a speak step has no audio)')
      problems += issues.length
      console.log(`    ${issues.length ? '✗' : '✓'} ${String(l.badge || '').padEnd(4)} ${l.title}  (${st.length} steps)`)
      issues.slice(0, 8).forEach((x) => console.log(`        - ${x}`))
      if (issues.length > 8) console.log(`        … and ${issues.length - 8} more`)
    }
  }
}
console.log(`\n${lessons} lessons, ${steps} steps, ${problems} problem${problems === 1 ? '' : 's'}.`)
process.exit(problems ? 1 : 0)
