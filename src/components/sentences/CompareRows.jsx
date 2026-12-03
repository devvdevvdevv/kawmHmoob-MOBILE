import { View, Text } from 'react-native';
// 2026-12-02: switched to the LCS version. Same [{ text, ok }] shape, so nothing else here changed.
// Why: compareBuild checks slot by slot, so ONE missing word shifts every word after it into the
// wrong slot and they all go red; and it loops over the ANSWER's length, so pressing Check early
// made blank tiles. compareBuildLcs matches words in order and loops over what was PLACED.
// TO GO BACK: import compareBuild instead and call it on the `marks` line.
import { compareBuildLcs } from '../../lib/sentenceBuilder.js';
import {norm } from '../../lib/grammarHints.js';

// The tile border, same as the builder's chips (TILE in app/words/sentences/[groupId].jsx).
const TILE = { borderWidth: 2, borderBottomWidth: 5 };

export default function CompareRows({ placed, tokens , culprits}) {
    const marks = compareBuildLcs(placed, tokens); // was: compareBuild(placed, tokens)

    return (
        <View className="w-full">
            <Text className="text-xs text-center font-semibold uppercase text-stone-500 mb-2">You built</Text>

            {/* The row: tiles side by side, wrapping onto a new line when full. */}
            <View className="flex-row flex-wrap gap-2 justify-center mb-4">
                {marks.map((item, index) => {



                    const isCulprit = culprits.some((c) => norm(c) === norm(item.text))

                    return (

                        

                        <View
                            key={index}
                            style={TILE}
                            className={item.ok ? 'rounded-xl px-3 py-1.5 bg-emerald-50 border-emerald-500' : 'rounded-xl px-3 py-1.5 bg-red-50 border-red-500'}
                        >

                            <Text className={item.ok ? 'text-base font-semibold text-emerald-800' : 'text-base font-semibold text-red-700'}>
                                {item.ok ? '' : '✗ '}{item.text}
                            </Text>

                            { isCulprit && <Text className={item.ok ? 'text-xs font-semibold text-emerald-800' : 'text-xs font-semibold text-red-700'}>
                                Rule 
                            </Text>


                            }



                        </View>


                    );
            
                })}
            </View>
        </View>
    );
}
