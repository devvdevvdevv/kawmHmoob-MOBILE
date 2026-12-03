import {vowels, consonants, tones} from '../../src/data/alphabet.js'



const CONSONANTS = [
    "c","d","f","h","k","l","m","n","p","q","r","s","t","v","x","y","z",
    "ch","dh","hl","hm","hn","kh","ml","nc","nk","np","nq","nr","nt","ny","ph","pl","qh","rh","th","ts","tx","xy",
    "hml","hny","nch","nkh","nph","npl","nqh","nrh","nth","nts","ntx","txh","tsh","plh",
    "nplh","ntsh","ntxh",
]




const tones = []




function findVowels(vowels){

    const vowelsList = []

    for (i in vowels){
        vowelsList.push(i.letter)

    }

    return vowelsList


}

