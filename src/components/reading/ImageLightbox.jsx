import { useEffect, useRef } from 'react'
import { Modal, View, Text, Pressable, useWindowDimensions } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler'
import Animated, { useSharedValue, useAnimatedStyle, withTiming, runOnJS, interpolate, Extrapolation } from 'react-native-reanimated'

// THE LIGHTBOX — one story picture, full screen on black. Added 2026-11-22.
// Guide: learning/reading/04-story-images-and-lightbox-guide.md (Parts B + C).
//
// ── ZOOM — 2026-11-22 (author: "make it so that people can zoom in on the images in
// light box"). Built as the guide's Part C lays out:
//   pinch          zoom, 1×–4× (snaps back into range on release)
//   double-tap     zoom to 2.5×, or back to 1× if already zoomed
//   drag, zoomed   look around the picture
//   drag down, 1×  swipe to close (past 120px), the backdrop fading as it goes
//   single tap     close (waits to be sure it isn't the first tap of a double-tap)
// Plus the ✕ and Android back, as before.
//
// Everything the picture does comes from THREE numbers (scale, translateX, translateY);
// gestures only change numbers and one animated style follows. Gesture callbacks run on
// the UI thread, so calling React (onClose) goes through runOnJS.
//
// ⚠️ GestureHandlerRootView INSIDE the Modal: a Modal is a separate native root, and
// on Android gestures inside one do nothing without their own root view.
// ⚠️ LITERAL COLOURS, NOT THEMED CLASSES: themed classes resolve to transparent inside
// a Modal (see useSheetPalette / WordSheet.jsx). Black in every theme on purpose.
// ⚠️ style, not className, on Animated.View (NativeWind ignores className there).

const MIN = 1
const MAX = 4
const DOUBLE_TAP_ZOOM = 2.5
const CLOSE_DRAG = 120 // px down, at 1×, to close
const SNAP = { duration: 200 }

export default function ImageLightbox({ image, onClose }) {
  const { width, height } = useWindowDimensions() // updates on rotate; Dimensions.get wouldn't
  const insets = useSafeAreaInsets()

  // ⚠️ THE FLASH ON CLOSE (guide Part B, step 3): keep DRAWING the last picture while
  // the fade-out runs; only `visible` reads the live value.
  const last = useRef(null)
  if (image) last.current = image
  const shown = image ?? last.current

  // ── The three numbers, and where each gesture started from ────────────────
  const scale = useSharedValue(1)
  const savedScale = useSharedValue(1)
  const tx = useSharedValue(0)
  const ty = useSharedValue(0)
  const savedTx = useSharedValue(0)
  const savedTy = useSharedValue(0)

  // ⚠️ RESET PER PICTURE (guide trap): otherwise picture #2 opens zoomed and off to the
  // side because picture #1 was left that way. No animation: it should just BE at rest.
  useEffect(() => {
    if (!image) return
    scale.value = 1
    savedScale.value = 1
    tx.value = 0
    ty.value = 0
    savedTx.value = 0
    savedTy.value = 0
  }, [image, scale, savedScale, tx, ty, savedTx, savedTy])

  const close = () => onClose?.()

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.max(0.8, Math.min(MAX + 0.5, savedScale.value * e.scale)) // a little give past the limits
    })
    .onEnd(() => {
      const next = Math.max(MIN, Math.min(MAX, scale.value))
      scale.value = withTiming(next, SNAP)
      savedScale.value = next
      if (next === MIN) {
        // Back at 1×: re-centre.
        tx.value = withTiming(0, SNAP)
        ty.value = withTiming(0, SNAP)
        savedTx.value = 0
        savedTy.value = 0
      }
    })

  // One drag, two meanings, decided by the scale at the time.
  const pan = Gesture.Pan()
    .averageTouches(true)
    .onUpdate((e) => {
      if (savedScale.value > MIN) {
        tx.value = savedTx.value + e.translationX
        ty.value = savedTy.value + e.translationY
      } else {
        ty.value = Math.max(0, e.translationY) // swipe-to-close: downward only
      }
    })
    .onEnd((e) => {
      if (savedScale.value > MIN) {
        savedTx.value = tx.value
        savedTy.value = ty.value
      } else if (e.translationY > CLOSE_DRAG) {
        runOnJS(close)()
      } else {
        ty.value = withTiming(0, SNAP)
      }
    })

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((_e, success) => {
      if (!success) return
      const zoomIn = savedScale.value <= MIN
      const next = zoomIn ? DOUBLE_TAP_ZOOM : MIN
      scale.value = withTiming(next, SNAP)
      savedScale.value = next
      tx.value = withTiming(0, SNAP)
      ty.value = withTiming(0, SNAP)
      savedTx.value = 0
      savedTy.value = 0
    })

  const singleTap = Gesture.Tap().onEnd((_e, success) => {
    if (success) runOnJS(close)()
  })

  // Exclusive: the double-tap wins, and the single tap WAITS to be sure. Without it the
  // first tap of every double-tap would close the lightbox (the guide's warning).
  const taps = Gesture.Exclusive(doubleTap, singleTap)
  const moves = Gesture.Simultaneous(pinch, pan) // pinch and drag at the same time
  const all = Gesture.Race(moves, taps)

  const pictureStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: scale.value }],
  }))
  // The black fades as you swipe down (only at 1×, when a drag means "close").
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: savedScale.value > MIN ? 1 : interpolate(ty.value, [0, 300], [1, 0.4], Extrapolation.CLAMP),
  }))

  return (
    <Modal
      visible={image != null}
      transparent
      animationType="fade"
      statusBarTranslucent // the black covers the status bar on Android
      onRequestClose={onClose} // this IS Android back (and Escape on web)
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* The backdrop: its own animated layer so it can fade on swipe-down. */}
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.94)' }, backdropStyle]}
        />

        {/* The picture, under ALL the gestures. The detector covers the whole screen, so a
            tap on the black closes too (this replaces Part B's backdrop Pressable).
            pointerEvents="none" is gone: the gestures need the touches. */}
        <GestureDetector gesture={all}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View style={pictureStyle}>
              {shown?.source ? (
                <Animated.Image
                  source={shown.source}
                  resizeMode="contain"
                  accessibilityLabel={shown.alt}
                  accessibilityHint="Pinch or double-tap to zoom. Swipe down or tap to close."
                  style={{ width, height: height * 0.78 }}
                />
              ) : null}
            </Animated.View>
          </View>
        </GestureDetector>

        {/* Caption + credit, above the system bar. Not touchable, so gestures pass through. */}
        {shown?.caption || shown?.credit ? (
          <View pointerEvents="none" style={{ position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 20 }}>
            {shown.caption ? (
              <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 15, lineHeight: 21 }}>{shown.caption}</Text>
            ) : null}
            {shown.credit ? (
              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 4 }}>{shown.credit}</Text>
            ) : null}
          </View>
        ) : null}

        {/* The ✕, below the status bar / notch. Above the detector, so it always works. */}
        <Pressable
          onPress={onClose}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Close picture"
          style={{
            position: 'absolute', top: insets.top + 12, right: 16,
            width: 40, height: 40, borderRadius: 20,
            alignItems: 'center', justifyContent: 'center',
            backgroundColor: 'rgba(255,255,255,0.14)',
          }}
        >
          <Text style={{ color: 'rgba(255,255,255,0.92)', fontSize: 20, fontWeight: '600', lineHeight: 22 }}>✕</Text>
        </Pressable>
      </GestureHandlerRootView>
    </Modal>
  )
}
