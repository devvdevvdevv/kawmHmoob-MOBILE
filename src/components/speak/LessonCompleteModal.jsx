import { useEffect, useState } from 'react' // the practice-pool question (2026-11-25)
import { View, Text, Pressable, StyleSheet, ScrollView } from 'react-native'
import Animated, { FadeIn, FadeInUp } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../../context/ThemeContext.jsx'
import { THEME_TOKENS } from '../../lib/themes.js'
import Confetti from '../common/Confetti.jsx'
import Icon from '../ui/Icon.jsx'
// ⚠️ NO '.js' ON THIS IMPORT, unlike the rest of the repo — 2026-11-13. An explicit
// extension makes Metro load ads.js on web too, skipping ads.web.js, and the AdMob
// package cannot bundle for web (it broke `expo export --platform web`).
import { useAds } from '../../lib/ads'

// Shown when a Speak lesson's last step is completed.
//
// Differs from the shared CelebrationOverlay (used by the Learn module) because
// that one offers a SINGLE action. A finished Speak lesson has three sensible
// next moves — redo it, start another lesson, or leave — and which one the
// learner wants is genuinely unknown. Redo matters here in a way it doesn't for
// Learn: pronunciation improves by repetition, so "again" is often the RIGHT
// choice rather than a failure state.
//
// ⚠️ NOT a React Native <Modal>. Same reason as PageInfoModal: on this build a
// Modal's buttons render under the system nav bar. This is a plain absolute-fill
// overlay with a high elevation/zIndex — the proven pattern.
// See notes/2026-08-06-header-page-info-button.md.
//
// ⚠️ Static style OBJECTS only, never style FUNCTIONS — NativeWind drops the
// function form on native and the element renders invisible.
// See notes/2026-08-06-nativewind-drops-function-style-invisible-buttons.md.

export default function LessonCompleteModal({
  visible,
  lessonTitle,
  stats,          // { attempted, total, label? } — label overrides the default line
  nextLesson,     // { id, title } | null
  onRedo,
  onNextLesson,
  onExit,
  struggles,      // [{ group, label, items: [{ item, label, count }] }] — optional (2026-11-25)
  onAddToPool,    // called when the learner taps "Add to my pool" — optional (2026-11-25)
}) {
  const insets = useSafeAreaInsets()
  const { theme } = useTheme()
  // The pool question's answer: null (not answered) | 'added' | 'declined'. Reset each time
  // the modal opens, so a redo's finish asks again. Hooks above the early return.
  const [poolChoice, setPoolChoice] = useState(null)
  useEffect(() => { if (visible) setPoolChoice(null) }, [visible])
  // 2026-11-13: leaving a finished Speak lesson is a completion boundary. Hooks
  // above the early return.
  const { noteCompletion } = useAds()
  const exit = () => { noteCompletion(); onExit?.() }
  const next = () => { noteCompletion(); onNextLesson?.() }

  if (!visible) return null

  const t = THEME_TOKENS[theme] || THEME_TOKENS.light
  const cardBg = `rgb(${t['--c-cream-50']})`
  const border = `rgb(${t['--c-cream-200']})`
  const titleColor = `rgb(${t['--c-stone-900']})`
  const bodyColor = `rgb(${t['--c-stone-700']})`
  const mutedColor = `rgb(${t['--c-stone-500'] || t['--c-stone-700']})`
  const primaryBg = `rgb(${t['--c-clay-600']})`
  const primaryText = `rgb(${t['--c-cream-50']})`
  const ghostText = `rgb(${t['--c-stone-800']})`
  const chipBg = `rgb(${t['--c-cream-100']})`

  return (
    <Animated.View
      // Backdrop fades; the card rises. Two separate motions so the dim reads as
      // "the app receded" and the card as "this arrived".
      // ⚠️ style, never className — NativeWind does not process className on
      // Animated.View. See learning/concepts/nativewind-classname-on-third-party.md
      entering={FadeIn.duration(180)}
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: 'rgba(0,0,0,0.55)',
          alignItems: 'center',
          justifyContent: 'center',
          paddingTop: insets.top + 24,
          paddingBottom: insets.bottom + 24,
          paddingHorizontal: 24,
          zIndex: 9999,
          elevation: 9999,
        },
      ]}
    >
      {/* Full-viewport confetti behind the card. Not a Modal, so it animates in
          the normal tree. */}
      <Confetti />

      <Animated.View
        // Card rises while the backdrop fades — 40ms behind it, so the dim lands
        // first and the card arrives ON something rather than with it.
        entering={FadeInUp.duration(260).delay(40)}
        style={{
          width: '100%',
          maxWidth: 420,
          backgroundColor: cardBg,
          borderColor: border,
          borderWidth: 2,
          borderRadius: 18,
          padding: 24,
          position: 'relative',
        }}
      >
        {/* Always-visible close — leaves without choosing a next action. */}
        <Pressable
          onPress={exit}
          hitSlop={12}
          style={{
            position: 'absolute',
            top: 8,
            right: 8,
            zIndex: 10,
            width: 36,
            height: 36,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ color: ghostText, fontSize: 26, fontWeight: '600', lineHeight: 26 }}>
            ×
          </Text>
        </Pressable>

        {/* flexShrink:1 on the scroll body + flexShrink:0 on the footer is the
            rule from notes/2026-08-06 — without it the buttons get pushed off
            the bottom edge on device while looking fine on web. */}
        {/* maxHeight 280 → 380 (2026-11-25): room for the "You struggled with" card. */}
        <ScrollView style={{ maxHeight: 380, flexShrink: 1 }} showsVerticalScrollIndicator={false}>
          {/* Was: <Text style={{ fontSize: 52, textAlign: 'center', marginBottom: 6 }}>🎉</Text>
              — the trophy icon since 2026-11-13. */}
          <View style={{ alignItems: 'center', marginBottom: 10 }}>
            <Icon name="trophy" size={44} tone="accent" />
          </View>
          <Text
            className="font-serif"
            style={{
              color: titleColor,
              fontSize: 24,
              fontWeight: '700',
              marginBottom: 8,
              textAlign: 'center',
              paddingHorizontal: 20,
            }}
          >
            Lesson complete!
          </Text>
          <Text
            style={{
              color: bodyColor,
              fontSize: 15,
              lineHeight: 22,
              textAlign: 'center',
              marginBottom: 16,
            }}
          >
            You finished “{lessonTitle}.”
          </Text>

          {stats?.total ? (
            <View
              style={{
                backgroundColor: chipBg,
                borderColor: border,
                borderWidth: 1,
                borderRadius: 10,
                paddingVertical: 10,
                paddingHorizontal: 14,
                marginBottom: 4,
              }}
            >
              <Text style={{ color: bodyColor, fontSize: 13, textAlign: 'center' }}>
                {/* `stats.label` added 2026-11-19 so Vocab Practice can reuse this
                    modal (and its ad) with its own wording. Was the line below only. */}
                {stats.label || `${stats.attempted} of ${stats.total} speaking steps recorded`}
              </Text>
              {/* Deliberately NOT a grade. It reports what happened; it does not
                  judge it. Repetition is the goal, not a high score. */}
            </View>
          ) : null}

          {/* ── WHAT YOU STRUGGLED WITH — 2026-11-25 (author: "if a user fails a part more
              than twice in a related group, e.g. ag, as, log that at the lesson complete …
              ask if the user would want to add that to the dedicated practice pool").
              `struggles` = struggleGroups(tally.fails) from PracticeRunner: groups missed
              more than twice, each with the items missed. Optional: Speak lessons don't pass
              it and see nothing new. */}
          {struggles?.length > 0 ? (
            <View
              style={{
                marginTop: 12,
                borderColor: border,
                borderWidth: 1,
                borderRadius: 10,
                padding: 12,
                backgroundColor: chipBg,
              }}
            >
              <Text style={{ color: titleColor, fontSize: 15, fontWeight: '700', marginBottom: 6 }}>
                You struggled with
              </Text>
              {struggles.map((g) => (
                <View key={g.group} style={{ marginBottom: 6 }}>
                  <Text style={{ color: bodyColor, fontSize: 13, fontWeight: '600', marginBottom: 4 }}>
                    {g.label}
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {g.items.map((x) => (
                      <View key={x.item} style={{ borderColor: border, borderWidth: 1, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 10, backgroundColor: cardBg }}>
                        <Text style={{ color: titleColor, fontSize: 14, fontWeight: '600' }}>
                          {x.label}{x.count > 1 ? `  ×${x.count}` : ''}
                        </Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
              {poolChoice === 'added' ? (
                <Text style={{ color: bodyColor, fontSize: 13, fontWeight: '600', marginTop: 6 }}>
                  ✓ Added to your practice pool
                </Text>
              ) : poolChoice === 'declined' ? null : (
                <>
                  <Text style={{ color: bodyColor, fontSize: 13, marginTop: 4, marginBottom: 8 }}>
                    Add these to your practice pool to work on them later?
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <Pressable
                      onPress={() => { onAddToPool?.(); setPoolChoice('added') }}
                      accessibilityRole="button"
                      style={{ flex: 1, minHeight: 42, borderRadius: 10, backgroundColor: primaryBg, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Text style={{ color: primaryText, fontSize: 14, fontWeight: '700' }}>Add to my pool</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => setPoolChoice('declined')}
                      accessibilityRole="button"
                      style={{ flex: 1, minHeight: 42, borderRadius: 10, borderColor: border, borderWidth: 1, alignItems: 'center', justifyContent: 'center' }}
                    >
                      <Text style={{ color: ghostText, fontSize: 14, fontWeight: '600' }}>Not now</Text>
                    </Pressable>
                  </View>
                </>
              )}
            </View>
          ) : null}
        </ScrollView>

        <View style={{ flexShrink: 0, marginTop: 18, gap: 10 }}>
          {/* REDO FIRST, deliberately. For pronunciation, going again is usually
              the most valuable next action — not a consolation prize. */}
          <Pressable
            onPress={onRedo}
            style={{
              minHeight: 50,
              borderRadius: 10,
              backgroundColor: primaryBg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: primaryText, fontSize: 16, fontWeight: '700' }}>
              Practise again
            </Text>
          </Pressable>

          {nextLesson ? (
            <Pressable
              onPress={next}
              style={{
                minHeight: 50,
                borderRadius: 10,
                backgroundColor: chipBg,
                borderColor: border,
                borderWidth: 1,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 12,
              }}
            >
              <Text
                style={{ color: ghostText, fontSize: 15, fontWeight: '600' }}
                numberOfLines={1}
              >
                Next: {nextLesson.title}
              </Text>
            </Pressable>
          ) : null}

          <Pressable
            onPress={exit}
            style={{
              minHeight: 44,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: mutedColor, fontSize: 14, fontWeight: '600' }}>
              All lessons
            </Text>
          </Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  )
}
