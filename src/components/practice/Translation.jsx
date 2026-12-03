import { View, Text } from 'react-native'

// THE SENTENCE IN THE OTHER LANGUAGE — 2026-11-22 (author: "when it's complete, make the
// check button disappear, and be replaced by what the translation is in English … the
// same would work when it's translate the sentence into English, vice versa").
//
// Shown where the Check button was, once a sentence step is checked:
//   ComprehensionStep (hear Hmong, build Hmong) → label "In English", text = step.english
//   TranslateStep     (hear Hmong, build English) → label "In Hmong",  text = step.hmong
// Nothing renders when the step has no text for it (some placeholder steps).
// A quiet row in the card's own colours, not a banner. Static classNames only.
export default function Translation({ label, text }) {
  if (!text) return null
  return (
    <View className="rounded-md bg-cream-100 border border-cream-300 px-4 py-3">
      <Text className="text-xs uppercase tracking-wider text-stone-500 mb-1">{label}</Text>
      <Text className="text-lg font-semibold text-stone-900">{text}</Text>
    </View>
  )
}
