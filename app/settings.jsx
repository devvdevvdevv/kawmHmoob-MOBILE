// import { useState } from 'react'  ← unused since 2026-11-13: it only held the two dead toggles
import { View, Text, Pressable, Linking, Platform, Share } from 'react-native'
import { Link } from 'expo-router'
import Constants from 'expo-constants'
import { useAuth } from '../src/context/AuthContext.jsx'
import TabScreen from '../src/components/TabScreen.jsx'
import Picker from '../src/components/ui/Picker.jsx'
import Button from '../src/components/ui/Button.jsx'
import { isAdmin } from '../src/lib/admin.js'
import { useQuizPrefs, DIRECTION_OPTIONS } from '../src/lib/quizPrefs.js'
import { dialectOptions, DIALECT_NOTE } from '../src/data/dialects.js'
import { useReadingPrefs, TEXT_SIZES } from '../src/lib/readingPrefs.js'
import { useVoicePrefs, VOICES } from '../src/lib/voicePrefs.js'
import Icon from '../src/components/ui/Icon.jsx'
import Eyebrow from '../src/components/ui/Eyebrow.jsx'
import { PLAY_STORE_URL, APP_STORE_URL, BLOG_URL, SOCIAL_LINKS } from '../src/data/links.js'
// ⚠️ NO '.js' — reminders.web.js must win on web (see reminders.js header).
import { useReminder, REMINDER_HOURS, openSystemSettings } from '../src/lib/reminders'


// ⚠️ CARD BORDER REMOVED HERE — 2026-08-29. The 1px cream hairline
// (`border` + `border-cream-200`) read too dark on cream; shadow-warm and the
// background contrast do the separating now.
//
// A className is a STRING — one class inside it cannot be commented out, so the
// token was deleted and this note is the record.
// TO RESTORE: re-add those two classes to the card classNames below.
// ⚠️ THE LIST MOVED — 2026-09-12. It was copied into four files and they had
// already drifted: onboarding offered Dananshan, this did not. src/data/dialects.js
// is the one source, and it carries the database-constraint warning too.

export default function Settings() {
  const { user, updateProfile } = useAuth()
  // ⚠️ THE TWO TOGGLES THESE FED DID NOTHING — commented out 2026-11-13. Local state,
  // never saved, never read anywhere else: they reset every visit and changed no
  // behaviour. A switch that does nothing is a bug, not a setting.
  // TO RESTORE (only once something reads them):
  // const [showTones, setShowTones] = useState(true)
  // const [audioOn, setAudioOn] = useState(false)
  const { prefs, setPref } = useQuizPrefs()
  const { prefs: readingPrefs, setPref: setReadingPref } = useReadingPrefs()
  const { voice, setVoice } = useVoicePrefs()

  return (
    <TabScreen>
      <Text className="font-serif text-4xl text-stone-900 mb-6">Settings</Text>

      {/* ── REORGANISED 2026-11-13 (author): account first and smaller, then General,
          Notifications, Reach us, Follow us, About. Every existing setting is kept;
          only its place changed, plus the two dead toggles commented out above. */}
      <AccountRow user={user} />

      <Eyebrow className="mb-2">General</Eyebrow>
      <View className="gap-4">
        <Field label="Dialect" hint={DIALECT_NOTE}>
          <Picker
            value={user.dialectPreference}
            onChange={(v) => {
              updateProfile({ dialectPreference: v }).catch((e) =>
                console.warn('[profile] could not save dialect', e)
              )
            }}
            options={dialectOptions()}
          />
        </Field>

        {/* Quizzes auto-start on open — there is no pre-quiz screen to choose a
            direction on, so it lives here and is remembered. Quizzes whose data
            only works one way (Tone Drill) ignore this; see `reversible` in
            src/data/quizzes.js. */}
        <Field
          label="Quiz direction"
          hint="Which side of a word the quiz shows you. The ⚙ inside any quiz has this and the rest."
        >
          <Picker
            value={prefs.direction}
            onChange={(v) => setPref('direction', v)}
            options={DIRECTION_OPTIONS}
          />
        </Field>

        {/* The same preference as the A / A buttons at the top of every story.
            Picker only reads `value` and `label`, so TEXT_SIZES passes straight
            in — the size numbers riding along on each step are ignored here. */}
        <Field
          label="Story text size"
          hint="How big the Hmong is set in Readings. The A / A buttons above any story change it too."
        >
          <Picker
            value={readingPrefs.textSize}
            onChange={(v) => setReadingPref('textSize', v)}
            options={TEXT_SIZES}
          />
        </Field>

        {/* 2026-10-25 — the same shared preference as the Voice switch on Reference,
            the tone and vowel pages, lessons, quizzes and Speak; change it in any one
            place and every other follows. */}
        <Field
          label="Recording voice"
          hint="Which speaker you hear on letters, tones and syllables, and in Speak. Clips with only one recording play that one."
        >
          <Picker value={voice} onChange={setVoice} options={VOICES} />
        </Field>

        {/* Dead toggles — see the note on their state above. TO RESTORE:
        <Toggle
          label="Show tone markers"
          hint="Display tone consonants in lessons."
          checked={showTones}
          onChange={setShowTones}
        />
        <Toggle
          label="Audio playback"
          hint="Play pronunciation audio when available."
          checked={audioOn}
          onChange={setAudioOn}
        /> */}
      </View>

      <ReminderSection />

      <ReachUs />

      <FollowUs />

      <Eyebrow className="mb-2 mt-8">About</Eyebrow>
      <View className="gap-4">
        {/* ⚠️ THE OLD ACCOUNT CARD — replaced by AccountRow at the top, 2026-11-13
            (author: "Account info (smaller) -> navigates to the main account").
            /account handles guests too (ProfilePage offers sign-in), which is where the
            drawer already sends them. TO RESTORE:
        <View className="rounded-md bg-cream-50 p-5">
          <Text className="text-sm font-semibold text-stone-800 mb-3">Account</Text>
          {user.isGuest ? (
            <View className="flex-row gap-2">
              <Link href="/login" asChild><Button variant="ghost">Log In</Button></Link>
              <Link href="/register" asChild><Button>Register</Button></Link>
            </View>
          ) : (
            <Link href="/account" asChild><Button variant="secondary">Manage Account</Button></Link>
          )}
        </View>
        */}

        {/* The dedication and the speaker-population page. It sits under
            Account rather than at the top because it is the thing you read once,
            not the thing you came to Settings to change. */}
        <View className="rounded-md bg-cream-50 p-5">
          <Text className="text-sm font-semibold text-stone-800 mb-1">About</Text>
          <Text className="text-xs text-stone-600 mb-3">
            Why this app exists, and who speaks Hmong.
          </Text>
          <Link href="/about" asChild>
            <Button variant="ghost">About KawmHmong</Button>
          </Link>
          {/* ⚠️ READ FROM THE CONFIG, NOT TYPED. A hardcoded "1.0" is true for
              exactly one release and then quietly lies — and a version stamp
              that lies is worse than none, because it is the first thing a bug
              report quotes. `version` comes from app.json.
              KawmHmoob is the official name (KawmHmong is what users see
              elsewhere); About explains the pair. */}
          <Text className="text-xs text-stone-500 mt-3">
            KawmHmoob {Constants.expoConfig?.version || '1.0.0'}
          </Text>
        </View>

        {/* Admin-only entry to the dev tools. This is just the DOORWAY — /dev and
            /spike are guarded by AdminGate themselves, because a deep link walks
            straight past a hidden menu item. */}
        {isAdmin(user) && (
          <View className="rounded-md bg-cream-50 p-5">
            <Text className="text-sm font-semibold text-stone-800 mb-1">Dev tools</Text>
            <Text className="text-xs text-stone-600 mb-3">
              QA harnesses and throwaway spikes. Not visible to normal accounts.
            </Text>
            <Link href="/dev" asChild><Button variant="ghost">🛠️ Open dev tools</Button></Link>
          </View>
        )}
      </View>
    </TabScreen>
  )
}

// ── 2026-11-13 ─────────────────────────────────────────────────────────────

// The account, as one compact row. Tapping it opens /account for everyone — guests
// included, the same place the drawer's identity row sends them.
function AccountRow({ user }) {
  const name = user.isGuest ? 'Guest' : (user.displayName || `@${user.username}`)
  // Same initial rule as the drawer (DrawerHost.jsx).
  const initial = (user.displayName || user.username || 'G').trim().charAt(0).toUpperCase() || 'G'
  return (
    <Link href="/account" asChild>
      <Pressable className="rounded-md bg-cream-50 flex-row items-center gap-3 px-4 py-3 mb-8 active:bg-cream-200">
        <View className="h-9 w-9 rounded-full bg-clay-600 items-center justify-center">
          <Text className="font-serif text-base text-cream-50">{initial}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-sm font-semibold text-stone-900" numberOfLines={1}>{name}</Text>
          <Text className="text-xs text-stone-600">
            {user.isGuest ? 'Log in or create an account' : 'Manage account'}
          </Text>
        </View>
        <Icon name="arrowRight" size={16} tone="muted" />
      </Pressable>
    </Link>
  )
}

// One tappable line in Reach us / Follow us. Each is its own small card, like the
// fields above — no hairline dividers (removed app-wide 2026-08-29: too dark on cream).
function LinkRow({ label, sub, onPress, href }) {
  const row = (
    <Pressable onPress={onPress} className="rounded-md bg-cream-50 flex-row items-center px-4 py-3.5 active:bg-cream-200">
      <View className="flex-1">
        <Text className="text-sm font-semibold text-stone-800">{label}</Text>
        {sub ? <Text className="text-xs text-stone-600">{sub}</Text> : null}
      </View>
      <Icon name="arrowRight" size={16} tone="muted" />
    </Pressable>
  )
  return href ? <Link href={href} asChild>{row}</Link> : row
}

// The daily reminder. The whole section hides on web (reminders.web.js).
function ReminderSection() {
  const { supported, reminder, busy, setEnabled, setHour } = useReminder()
  if (!supported || !reminder) return null
  return (
    <>
      <Eyebrow className="mb-2 mt-8">Notifications</Eyebrow>
      <View className="gap-4">
        <Toggle
          label="Daily reminder"
          hint="One notification a day to come back and practise."
          checked={reminder.enabled}
          onChange={(on) => { if (!busy) setEnabled(on) }}
        />
        {reminder.enabled && (
          <Field label="Reminder time">
            <Picker value={reminder.hour} onChange={setHour} options={REMINDER_HOURS} />
          </Field>
        )}
        {/* After a refusal the app cannot ask again — only the phone's settings can. */}
        {reminder.denied && !reminder.enabled && (
          <View className="rounded-md bg-cream-50 p-5">
            <Text className="text-xs text-stone-600 mb-3">
              {"Notifications are off for KawmHmong in your phone's settings. Turn them on there, then switch the reminder on again."}
            </Text>
            <Button variant="ghost" onPress={openSystemSettings}>Open phone settings</Button>
          </View>
        )}
      </View>
    </>
  )
}

// Feedback, a review, sharing, the blog. Rows whose link is empty in
// src/data/links.js do not render.
function ReachUs() {
  const storeUrl = Platform.OS === 'ios' ? APP_STORE_URL : PLAY_STORE_URL
  const share = () => {
    Share.share({ message: `I'm learning Hmong with KawmHmong: ${PLAY_STORE_URL}` }).catch(() => {})
  }
  return (
    <>
      <Eyebrow className="mb-2 mt-8">Reach us</Eyebrow>
      <View className="gap-2">
        {/* The real form (it confirms "sent"), with the email address as its fallback. */}
        <LinkRow href="/contact" label="Send feedback" sub="Tell us what is wrong, or just say hello." />
        {storeUrl ? (
          <LinkRow label="Write a review" sub="On the Play Store." onPress={() => Linking.openURL(storeUrl)} />
        ) : null}
        <LinkRow label="Share KawmHmong" sub="Send the app to someone learning Hmong." onPress={share} />
        {BLOG_URL ? (
          <LinkRow label="Read our blog" onPress={() => Linking.openURL(BLOG_URL)} />
        ) : null}
      </View>
    </>
  )
}

// Social links. The section is hidden until at least one URL is filled in.
function FollowUs() {
  const links = SOCIAL_LINKS.filter((l) => l.url)
  if (links.length === 0) return null
  return (
    <>
      <Eyebrow className="mb-2 mt-8">Follow us</Eyebrow>
      <View className="gap-2">
        {links.map((l) => (
          <LinkRow key={l.id} label={l.label} onPress={() => Linking.openURL(l.url)} />
        ))}
      </View>
    </>
  )
}

function Field({ label, hint, children }) {
  return (
    <View className="rounded-md bg-cream-50 p-5">
      <Text className="text-sm font-semibold text-stone-800">{label}</Text>
      {hint && <Text className="text-xs text-stone-600 mb-2">{hint}</Text>}
      {children}
    </View>
  )
}

function Toggle({ label, hint, checked, onChange }) {
  return (
    <View className="rounded-md bg-cream-50 flex-row items-start justify-between p-5">
      <View className="flex-1">
        <Text className="text-sm font-semibold text-stone-800">{label}</Text>
        {hint && <Text className="text-xs text-stone-600">{hint}</Text>}
      </View>
      <Pressable
        onPress={() => onChange(!checked)}
        className={`h-6 w-11 rounded-full ${checked ? 'bg-clay-600' : 'bg-cream-300'}`}
      >
        <View
          className="absolute top-0.5 h-5 w-5 rounded-full bg-cream-50 shadow-warm"
          style={{ left: checked ? 20 : 2 }}
        />
      </Pressable>
    </View>
  )
}
