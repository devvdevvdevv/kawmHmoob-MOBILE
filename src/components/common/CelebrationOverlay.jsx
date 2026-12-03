import { View, Text, Pressable, StyleSheet } from 'react-native'
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated'
import { useTheme } from '../../context/ThemeContext.jsx'
import { THEME_TOKENS } from '../../lib/themes.js'
import { useCelebration } from '../../context/CelebrationContext.jsx'
import Confetti from './Confetti.jsx'
import Icon from '../ui/Icon.jsx'
// ⚠️ NO '.js' ON THIS IMPORT, unlike the rest of the repo — 2026-11-13. An explicit
// extension makes Metro load ads.js on web too, skipping ads.web.js, and the AdMob
// package cannot bundle for web (it broke `expo export --platform web`).
import { useAds } from '../../lib/ads'
// ⚠️ NO '.js' — reminders.web.js must win on web (see reminders.js header).
import { useReminder } from '../../lib/reminders'
import { useState } from 'react'

// Rendered ONCE at the root (in ThemedShell, AFTER the header/tab bar) so it sits
// on top of everything and fills the whole viewport — fixing the earlier problems
// where the in-screen version was under the floating bars and clipped to the right.
// Confetti is in the normal tree (not a Modal) so it animates cleanly.
export default function CelebrationOverlay() {
  const { celebration, dismiss } = useCelebration()
  const { theme } = useTheme()
  // A hook, so above the early return.
  const { noteCompletion } = useAds()
  // ⚠️ THE ONE-TIME REMINDER OFFER — 2026-11-13. The first finished lesson or story
  // is when a daily reminder makes sense to someone: they have just seen what the
  // few minutes are for. Asked here, once, rather than at launch (see reminders.js:
  // a cold permission prompt is the one most often refused). Hooks above the return.
  const { supported: remindersOk, reminder, busy: reminderBusy, setEnabled: setReminder, markOffered } = useReminder()
  const [acceptedReminder, setAcceptedReminder] = useState(false)

  if (!celebration) return null

  // ⚠️ OPT-IN, NOT OPT-OUT — 2026-11-13. Only a caller that passes `adBreak: true`
  // (a finished learn lesson, a finished story quiz) can lead to an interstitial.
  // This overlay ALSO congratulates a Pro purchase; opt-out would mean one missed
  // check puts an ad in front of someone who just paid to remove them.
  // Only on a real completion (the same opt-in as ads — never the Pro purchase), only
  // if it was never offered, and never to someone who already has it on.
  const offerReminder = Boolean(
    celebration.adBreak && remindersOk && reminder && !reminder.offered && !reminder.enabled
  )
  const close = () => {
    if (celebration.adBreak) noteCompletion()
    // Shown once means offered, whatever the answer.
    if (offerReminder) markOffered()
    dismiss()
  }

  const t = THEME_TOKENS[theme] || THEME_TOKENS.light
  const cardBg = `rgb(${t['--c-cream-50']})`
  const border = `rgb(${t['--c-cream-200']})`
  const titleColor = `rgb(${t['--c-stone-900']})`
  const bodyColor = `rgb(${t['--c-stone-700']})`
  const primaryBg = `rgb(${t['--c-clay-600']})`
  const primaryText = `rgb(${t['--c-cream-50']})`
  const ghostText = `rgb(${t['--c-stone-800']})`

  const done = () => {
    const cb = celebration.onDone
    close()
    if (cb) cb()
  }

  return (
    <Animated.View
      // Backdrop fades in; the card rises. Two motions so the dim reads as
      // 'the app receded' and the card as 'this arrived'.
      entering={FadeIn.duration(180)}
      style={[
        StyleSheet.absoluteFill,
        { backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 9999, elevation: 9999 },
      ]}
    >
      {/* full-viewport confetti behind the card */}
      <Confetti />

      <View style={{ width: '100%', maxWidth: 420, backgroundColor: cardBg, borderColor: border, borderWidth: 2, borderRadius: 18, padding: 28, alignItems: 'center' }}>
        {/* Close — dismisses WITHOUT running onDone (stay put instead of navigating). */}
        <Pressable
          onPress={close}
          hitSlop={12}
          style={{ position: 'absolute', top: 12, right: 12, zIndex: 10, width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
        >
          <Text style={{ color: ghostText, fontSize: 24, fontWeight: '600', lineHeight: 24 }}>×</Text>
        </Pressable>

        {/* Was: <Text style={{ fontSize: 56, marginBottom: 8 }}>🎉</Text> — the app's own
            trophy icon since 2026-11-13; a 56px emoji read as generated. */}
        <View style={{ marginBottom: 12 }}>
          <Icon name="trophy" size={44} tone="accent" />
        </View>
        {/* ⚠️ OVERRIDABLE SINCE 2026-09-30 — `body` and `cta` already were, and
            this being the one hardcoded line meant the Pro purchase was
            congratulated with "Lesson complete!". Buying a subscription is not
            completing a lesson, and the mismatch undercut the one moment the
            app most needs to feel deliberate.
            Default unchanged, so every lesson caller keeps the copy it had. */}
        <Text className="font-serif" style={{ color: titleColor, fontSize: 26, fontWeight: '700', marginBottom: 10, textAlign: 'center' }}>
          {celebration.heading || 'Lesson complete!'}
        </Text>
        <Text style={{ color: bodyColor, fontSize: 16, lineHeight: 24, textAlign: 'center', marginBottom: 24 }}>
          {celebration.body || `You’ve successfully completed “${celebration.title}.”`}
        </Text>
        <Pressable
          onPress={done}
          style={{ minHeight: 50, paddingHorizontal: 28, borderRadius: 10, backgroundColor: primaryBg, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' }}
        >
          <Text style={{ color: primaryText, fontSize: 16, fontWeight: '700' }}>
            {celebration.cta || 'Back to lessons'}
          </Text>
        </Pressable>

        {/* Quiet, under the main button — a choice, not a second call to action. */}
        {offerReminder && (
          <Pressable
            onPress={() => { if (!reminderBusy) { setAcceptedReminder(true); setReminder(true) } }}
            hitSlop={8}
            style={{ marginTop: 14, paddingVertical: 6, alignSelf: 'center' }}
          >
            <Text style={{ color: ghostText, fontSize: 14, fontWeight: '600' }}>
              {reminderBusy ? 'Setting it up…' : 'Remind me to practise daily'}
            </Text>
          </Pressable>
        )}
        {acceptedReminder && reminder && !reminderBusy && (
          <Text style={{ color: bodyColor, fontSize: 13, marginTop: 12, textAlign: 'center' }}>
            {reminder.enabled
              ? 'Daily reminder on at 7:00 pm. Change it in Settings.'
              : 'Notifications are off for KawmHmong. You can turn them on in your phone settings.'}
          </Text>
        )}
      </View>
    </Animated.View>
  )
}
