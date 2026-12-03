import { useEffect, useRef, useState } from 'react'
import { Text } from 'react-native'
import Animated, { FadeInUp, FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../../context/ThemeContext.jsx'
import { THEME_TOKENS } from '../../lib/themes.js'
import { onXpGain } from '../../lib/xpEvents.js'
import Icon from '../ui/Icon.jsx'

// XP TOAST — a small "+12 XP" that rises in near the top and fades. 2026-11-13.
//
// The author asked for points on the path to be visible ("show points as they
// land"). Every XP gain in the app goes through ProgressContext, so this shows
// all of them — a path step, a finished unit, a word marked Known, a quiz.
//
// ⚠️ GAINS INSIDE ONE WINDOW ARE ADDED UP. Finishing a unit's last step pays the
// step (+2) and, a moment later, the unit (+10, PathRewards). Two toasts in a row
// reads as a glitch; one "+12 XP" reads as the reward.
//
// ⚠️ DELIBERATELY SMALL. A pill, no confetti, no sound, never blocks a tap
// (pointerEvents="none"). The 2026-11-13 de-vibe pass removed exactly the kind of
// celebration that would make this loud. Root-mounted, like CelebrationOverlay.
//
// ⚠️ Styles are objects from THEME_TOKENS, not className — NativeWind drops
// className on a Reanimated.View (the story reader's EnglishGloss note).

const SHOW_MS = 1600
const MERGE_MS = 700

export default function XpToast() {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  const [shown, setShown] = useState(null) // { amount, key } | null
  const pending = useRef(0)
  const mergeTimer = useRef(null)
  const hideTimer = useRef(null)

  useEffect(() => {
    const off = onXpGain((amount) => {
      pending.current += amount
      clearTimeout(mergeTimer.current)
      mergeTimer.current = setTimeout(() => {
        const total = pending.current
        pending.current = 0
        setShown({ amount: total, key: Date.now() })
        clearTimeout(hideTimer.current)
        hideTimer.current = setTimeout(() => setShown(null), SHOW_MS)
      }, MERGE_MS)
    })
    return () => {
      off()
      clearTimeout(mergeTimer.current)
      clearTimeout(hideTimer.current)
    }
  }, [])

  if (!shown) return null
  const t = THEME_TOKENS[theme] || THEME_TOKENS.light

  return (
    <Animated.View
      key={shown.key}
      entering={FadeInUp.duration(220)}
      exiting={FadeOut.duration(200)}
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: insets.top + 64,
        alignSelf: 'center',
        zIndex: 9000,
        elevation: 9000,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: 999,
        backgroundColor: `rgb(${t['--c-cream-50']})`,
        borderWidth: 1,
        borderColor: `rgb(${t['--c-cream-200']})`,
      }}
    >
      <Icon name="star" size={15} tone="accent" />
      <Text style={{ color: `rgb(${t['--c-stone-900']})`, fontSize: 14, fontWeight: '700' }}>
        +{shown.amount} XP
      </Text>
    </Animated.View>
  )
}
