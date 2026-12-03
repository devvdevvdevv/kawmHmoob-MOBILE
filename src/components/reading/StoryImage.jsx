import { useEffect, useState } from 'react'
import { View, Text, Pressable, Image } from 'react-native'
import { Asset } from 'expo-asset'

// ONE PICTURE INSIDE A STORY — between paragraphs, at its real shape, tappable.
// Added 2026-11-22. Guide: learning/reading/04-story-images-and-lightbox-guide.md
// (Part A, step 5).
//
// `pic` = one entry of a story's `illustrations` plus its bundled `source`:
//   { id, after, alt, caption?, credit?, source }
// `onOpen` opens the reader's ONE lightbox (Decision 3: the state lives in the
// reader, not here).

// The picture's width / height, or null if it can't be known synchronously.
//
// ⚠️ NOT Image.resolveAssetSource — 2026-11-22. That's what the guide suggests, and
// it exists on iOS/Android but NOT in react-native-web: on the web build the
// reader crashed with "Image.default.resolveAssetSource is not a function" (the
// author tests in the browser). expo-asset's Asset.fromModule reads the same
// bundled size on every platform (useAudio.js already uses it).
function knownRatio(source) {
  try {
    const { width, height } = Asset.fromModule(source)
    return width && height ? width / height : null
  } catch {
    return null
  }
}

export default function StoryImage({ pic, onOpen }) {
  // <Image> has no size of its own: with no height it renders at ZERO height,
  // silently. Width is the column; height comes from the file's own proportions.
  const [ratio, setRatio] = useState(() => knownRatio(pic.source) ?? 4 / 3) // 4:3 = fallback

  // Belt and braces: if the size wasn't known up front, ask the image itself
  // once it has a URL (works on web and native). Cancelled if the picture changes.
  useEffect(() => {
    if (knownRatio(pic.source)) return
    let alive = true
    let uri = null
    try { uri = Asset.fromModule(pic.source).uri } catch { uri = null }
    if (uri) {
      Image.getSize(uri, (w, h) => { if (alive && w && h) setRatio(w / h) }, () => {})
    }
    return () => { alive = false }
  }, [pic.source])

  return (
    <View>
      {/* ⚠️ rounded + overflow-hidden on the WRAPPER: borderRadius on an Android
          <Image> alone doesn't always clip. Static className only (a function
          style renders invisible on native here); active:opacity-80 = feedback. */}
      <Pressable
        onPress={onOpen}
        accessibilityRole="imagebutton"
        accessibilityLabel={pic.alt}
        accessibilityHint="Opens the picture full screen"
        className="rounded-lg overflow-hidden bg-cream-200 active:opacity-80"
      >
        <Image source={pic.source} resizeMode="cover" style={{ width: '100%', aspectRatio: ratio }} />
      </Pressable>

      {/* Caption + credit: the EnglishGloss voice (sans, small, muted) so it reads
          as support for the story, not part of it. */}
      {pic.caption ? (
        <Text className="font-sans text-sm text-stone-600 mt-2 leading-5">{pic.caption}</Text>
      ) : null}
      {pic.credit ? (
        <Text className="font-sans text-[11px] text-stone-500 mt-0.5">{pic.credit}</Text>
      ) : null}
    </View>
  )
}
