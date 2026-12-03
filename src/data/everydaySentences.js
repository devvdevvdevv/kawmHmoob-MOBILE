// EVERYDAY SENTENCES — the author's own, for "Build by grammar". Added 2026-11-26.
//
// Author: "a sentence is provided in English, something complicated that uses different Hmong
// grammar concepts but is an everyday phrase that the user has to build, e.g. how old is your
// dog? is this yours? do you want anything? can you give that to me?"
//
// ⚠️ WRITE THE HMONG YOURSELF (or have a speaker check it). Claude does not add Hmong here; these
// count as REVIEWED sentences and go straight to learners.
//
// HOW IT WORKS: every sentence here joins the sentence builder's pool (allSentenceExercises in
// src/lib/sentenceBuilder.js). Its grammar is read from its own words, so "Koj tus aub muaj pes
// tsawg xyoo?" is automatically tagged Pronouns + Classifiers + Numbers + Question Words + Time,
// and shows up under every combination of those in Build by grammar, and in "Everything, mixed".
// No tagging to do by hand.
//
// FORMAT: one object per sentence. Keep it 3–9 words (the builder's chip range; longer ones are
// skipped). `id` must be unique and is a progress key, so don't rename it once it's live.
//
//   { id: 'ev-dog-age', english: 'How old is your dog?', hmong: '…your Hmong here…' },
//
// Ideas the author listed (fill in the Hmong):
//   How old is your dog?   ·   Is this yours?   ·   Do you want anything?   ·   Can you give that to me?
export const EVERYDAY_SENTENCES = [
  // { id: 'ev-dog-age', english: 'How old is your dog?', hmong: '' },
]
