import {vowels, consonants, tones} from '../src/data/alphabet.js'

import {writeFileSync, mkdirSync} from 'fs'


const CONSONANTS = [
    "c","d","f","h","k","l","m","n","p","q","r","s","t","v","x","y","z",
    "ch","dh","hl","hm","hn","kh","ml","nc","nk","np","nq","nr","nt","ny","ph","pl","qh","rh","th","ts","tx","xy",
    "hml","hny","nch","nkh","nph","npl","nqh","nrh","nth","nts","ntx","txh","tsh","plh",
    "nplh","ntsh","ntxh",
]






function findVowels(vowels){

    const vowelsList = []

    for (i in vowels){
        vowelsList.push(i.letter)

    }

    return vowelsList


}


function createWord(consonants, vowels, tones){

    const consoonantsList = consonants.map(c => c.letter)

    consoonantsList.unshift("")

    const vowelsList = vowels.map(v => v.letter)

    const tonesList = tones.map(t => t.marker)

    const wordList= []

    // One timestamp for the whole run (not one per word): every entry from the
    // same run shares it, so you can tell batches apart later.
    const createdAt = new Date().toISOString()



    for (const i of consoonantsList){

        for (const j of vowelsList){

            for (const k of tonesList){

                // Look up the full tone object whose marker matches k ("b" → { marker: 'b', name: 'High', … }).
                // .find takes a FUNCTION that answers "is this the one?" for each item.
                // `?.name`: safety — if nothing matched, give undefined instead of crashing.
                const tone = tones.find(t => t.marker === k)

                const word = i + j + k

                // Was (2026-12-04, flat version):
                // wordList.push({id:`syl-${i + j + k}`, consonant:i , vowel: j, tone: k,  word: i + j + k, toneName: tones.find(k.name), source:"generated", variants:[], compounds:[], register: null, isWord:null, meanings:[], inDictionary:null, dialect:null, frequency: null, examples:[], status: "todo", annotator:null,  confidence: null, notes:""});

                // Grouped into sections, so each group of people only touches its own part:
                //   form       → filled by this script, never edited by hand
                //   lexical    → filled by Hmong-speaking annotators
                //   audio      → filled when recordings exist (speech training)
                //   provenance → where it came from, for buyers and audits
                //   annotation → workflow + quality tracking
                wordList.push({
                    id: `syl-${word}`,
                    schemaVersion: 1,      // bump when the shape changes, so old files can be migrated
                    word,                  // shorthand for word: word
                    language: "hmn",       // ISO 639 code for Hmong; standard in datasets

                    // ── FORM: how it is spelled and pronounced (script-filled) ──
                    form: {
                        consonant: i,                  // "" = starts with a vowel
                        vowel: j,
                        toneMarker: k,                 // "" = mid tone (no letter)
                        toneName: tone?.name ?? null,  // "High", "Mid-rising", …
                        syllableCount: 1,              // base words are one syllable; compounds later = 2+
                        ipa: null,                     // pronunciation in IPA, for speech/TTS models
                    },

                    // ── LEXICAL: is it a word, and what does it mean (annotator-filled) ──
                    lexical: {
                        isWord: null,       // null = not checked · true = real word · false = not a word
                        senses: [],         // ONE object per meaning — see the sense shape at the bottom of this file
                        variants: [],       // other spellings/dialect forms: aub ↔ dev
                        compounds: [],      // joined words it appears in: phoojywg, menyuam
                        dialect: null,      // "white" | "green" | "both"
                        register: null,     // "everyday" | "formal" | "ritual" | "slang"
                        frequency: null,    // "common" | "uncommon" | "rare" | "archaic"
                        loanword: null,     // null | { from: "lao" | "thai" | "chinese" | "english" | …, original: "" }
                    },

                    // ── AUDIO: for speech-recognition / TTS training ──
                    audio: {
                        files: [],          // [{ path, speaker, gender, ageRange, dialect }]
                    },

                    // ── PROVENANCE: where this came from (buyers ask first) ──
                    provenance: {
                        source: "generated",   // "generated" | "dictionary" | "story" | …
                        generator: "scripts/every-word.mjs",
                        createdAt,
                        inDictionary: null,    // fill by script: is it in vocabulary.js?
                        dictionaryIds: [],     // the vocabulary.js ids it matches (one per sense)
                        license: null,         // decide before selling: who owns it, what buyers may do
                    },

                    // ── ANNOTATION: workflow + quality ──
                    annotation: {
                        status: "todo",        // "todo" → "done" → "reviewed" | "disputed"
                        annotators: [],        // [{ id, labelledAt }] — more than one = agreement can be measured
                        reviewedBy: null,
                        confidence: null,      // "high" | "medium" | "low"
                        flags: [],             // ["needs-native-check", "offensive", "uncertain-tone", …]
                        notes: "",
                    },
                });

            }

        }
    }

    return wordList    
    


   
};


// // createWord(consonants, vowels, tones) // extra call — line below already runs it and keeps the result


const words = createWord(consonants, vowels, tones)

mkdirSync('src/datasets', {recursive: true})
writeFileSync('src/datasets/hmongSyllables.json', JSON.stringify(words, null, 2))



// ── SENSE SHAPE: what goes inside lexical.senses (one object per meaning) ──
// rau has three meanings → three of these in its senses list.
// Annotators add them; the script leaves senses empty.
//
// {
//     senseId:    "syl-rau-1",       // word id + meaning number
//     gloss:      "six",             // short English meaning
//     definition: "",                // longer explanation, if the gloss isn't enough
//     pos:        "number",          // noun | verb | adjective | adverb | classifier | number |
//                                    // pronoun | preposition | particle | conjunction | interjection
//     category:   "numbers",         // context: family, buildings, food… (match vocabulary.js categories)
//     classifier: null,              // nouns only: "tus" | "lub" | "daim" | …
//     examples:   [{ hmong: "", english: "", source: "author" }],   // source: "author" | "ai" | "corpus"
//     notes:      "",                // rulings/traps for THIS meaning
// }



console.log(`Saved ${words.length} words`)