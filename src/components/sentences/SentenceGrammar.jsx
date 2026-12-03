import {View, Text, Pressable} from 'react-native';

// "GRAMMAR IN THIS SENTENCE" — a closed drop-down in the builder's result panel (2026-12-02).
// Lists the grammar concepts a sentence uses, each linking to that concept's own drill.
//   conceptsOf(hmong)  → the concept ids, e.g. ['gp-classifiers', 'gp-pointers', 'gp-describing']
//   GRAMMAR_CONCEPTS   → every concept as { id, title, blurb }
//   filter             → keep the concepts whose id is on this sentence's list
// Shown only AFTER Check: some blurbs name words ("Tus, lub, cov"), which would hint at the answer.
// Docs: notes/2026-12-02-sentence-builder-feedback.md

// import {useState} from 'react'; // unused — Collapsible keeps its own open/closed state

import {Link} from 'expo-router';

import Collapsible from '../common/Collapsible.jsx'

import Icon from '../ui/Icon.jsx'

import {conceptsOf, GRAMMAR_CONCEPTS} from '../../lib/sentenceBuilder.js'


// CONCEPT → PATH UNIT (2026-12-03, author: "link to the paths").
// A lookup object: grammar concept id (left) → the path unit that teaches it (right).
//   CONCEPT_UNIT['gp-pointers']   → 'u-this-that'  → link goes to /path/u-this-that
//   CONCEPT_UNIT['gp-direction']  → undefined      → title shows with no link
// Claude matched these by unit title (src/data/path.js). Change any that are wrong.
// Commented-out lines = no clear unit yet; uncomment and fill in to give them a link.
const CONCEPT_UNIT = {
    'gp-classifiers': 'u-classifiers',
    'gp-pronouns':    'u-pronouns',
    'gp-location':    'u-location',
    'gp-tau':         'u-tau',
    'gp-yog':         'u-yog',
    'gp-negation':    'u-negation',
    'gp-commands':    'u-negation',     // "Not & Don't" covers tsis txhob
    'gp-numbers':     'u-numbers',
    'gp-family':      'u-family',
    'gp-time':        'u-day-frames',   // "Yesterday & Tomorrow": naghmo, tagkis
    'gp-pointers':    'u-this-that',
    'gp-describing':  'u-adjectives',
    'gp-questions':   'u-questions',
    'gp-connectors':  'u-conjunctions',
    'gp-particles':   'u-particles',
    // 'gp-direction': '',   // mus / tuaj / los: no unit found
    // 'gp-aspect':    '',   // lawm + tau: maybe u-tense? check
    // 'gp-to-be':     '',   // all four "to be" words: split across u-yog, u-hu-ua, u-nyob, u-muaj
    // 'gp-wanting':   '',   // xav / yuav: no unit found
    // 'gp-yesno':     '',   // maybe u-questions or u-answers? check
}


export default function SentenceGrammar({hmong}){


    // const [hintCount, setHintCount] = useState(0);

    

    const grammar = GRAMMAR_CONCEPTS

    const concepts = conceptsOf(hmong)

    const grammarConcepts = grammar.filter((c) => concepts.includes(c.id))




    // No concepts in this sentence → draw nothing. The return leaves SentenceGrammar itself.
    if (grammarConcepts.length === 0) {
        return null
    }



    return (

 


        // w-full: the result panel is `items-center`, which shrinks a child to its content —
        // without it the card is only as wide as its title and the blurbs squeeze into a column.
        <View className="w-full mt-4 mb-4 rounded-md bg-cream-50 px-4 py-2">

            {/* Title stays the size you picked (text-lg); only darker, to sit above the concepts.
                Was: titleClassName="text-lg font-semibold text-stone-700" */}
            <Collapsible title="Grammar in this sentence" titleClassName="text-lg font-semibold text-stone-900" defaultOpen={false}>
            
                {
                    // UI pass 2026-12-02 (author: "make the ui … a bit better"). Same card, same
                    // footprint. Before, every line was text-lg stone-700, so the titles and blurbs
                    // ran together. Now there's a hierarchy: title dark + semibold, blurb smaller +
                    // softer, and a thin line between concepts (not above the first). Whole class
                    // strings in the ternary, never `border-${x}` (NativeWind needs static names).
                    // Was: <View key={concept.id} className="mb-2">
                    grammarConcepts.map((concept, index) => {

                        // 'u-this-that', or undefined when the concept has no unit in the map.
                        const unitId = CONCEPT_UNIT[concept.id]

                        return (
                            <View key={concept.id} className={index === 0 ? 'py-2' : 'py-2 border-t border-cream-300'}>


                                {/* Has a unit → the title links to that path unit, with an arrow.
                                    No unit → just the title (no arrow, nothing to tap).
                                    asChild: the Pressable becomes the link, so the title and the
                                    arrow icon can sit side by side in a row. */}
                                {unitId ? (
                                    <Link href={`/path/${unitId}`} asChild>
                                        <Pressable
                                            className="flex-row items-center self-start active:opacity-70"
                                            accessibilityRole="link"
                                            accessibilityLabel={`Go to the ${concept.title} unit`}
                                        >
                                            {/* was: text-lg text-stone-700 font-semibold mr-1 */}
                                            <Text className="text-base font-semibold text-stone-900 mr-1.5">{concept.title}</Text>
                                            <Icon name="arrowRight" size={16} tone="accent" />
                                        </Pressable>
                                    </Link>
                                ) : (
                                    <Text className="text-base font-semibold text-stone-900">{concept.title}</Text>
                                )}
                                {/* Was (2026-12-02 → 12-03): linked to the drill instead of the path.
                                <Link href={`/words/sentences/${concept.id}`} asChild> … </Link> */}
                                {/* Was (2026-12-02): /grammar/<id> has no screen, so the link went nowhere.
                                <Link href={`/grammar/${concept.id}`} className="text-lg text-stone-700 font-semibold">
                                    <Text className="text-lg text-stone-700 font-semibold">{concept.title}</Text>
                                    <Text className="text-lg text-stone-700">{` >`}</Text>
                                </Link> */}
                                {/* was: text-lg text-stone-700 */}
                                <Text className="text-sm font-medium text-stone-600 leading-snug mt-0.5">{concept.blurb}</Text>
                                

                                {/* <Text className="text-lg font-semibold text-stone-700">{concept.title}</Text>
                                <Text className="text-lg text-stone-700">{concept.blurb}</Text> */}

                            </View>


                        )


                    })
                }
            
            
            </Collapsible>

            



        </View>




    );




}