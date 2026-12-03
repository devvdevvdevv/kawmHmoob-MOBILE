// DAILY REMINDER — one local notification a day. Added 2026-11-13.
//
// The author chose "build the daily reminder now" (the plan is in
// notes/2026-11-13-devibe-pass-ads-and-product-plans.md §3b, and the older detailed
// entry under "Decisions taken 2026-09-09" in notes/TODO.md).
//
// ⚠️ LOCAL ONLY — scheduled on the phone, no server, no push token. The OS keeps a
// DAILY trigger across app restarts; nothing has to re-schedule it on launch.
//
// ⚠️ THE COPY IS STATIC, ON PURPOSE. A repeating notification's text is fixed when
// it is scheduled, so it cannot say "3 words due" — that number would be days
// stale by the time it fires. It says what a few minutes are for, and does not
// nag about a streak.
//
// ⚠️ PERMISSION IS ASKED ONLY WHEN THE LEARNER TURNS THIS ON — from Settings, or
// the one-time offer on the first finished lesson (CelebrationOverlay). Never at
// launch: a cold prompt is the one most often refused, and on Android 13+
// (POST_NOTIFICATIONS) a refusal cannot be re-asked from inside the app.
//
// ⚠️ NATIVE MODULE. expo-notifications ships in the next EAS build. reminders.web.js
// is the web build; import this file WITHOUT '.js' so Metro can pick that one
// (the same trap ads.js hit — see its header).

import { useCallback, useEffect, useState } from 'react'
import { Platform, Linking } from 'react-native'
import { loadJSON, saveJSON } from './storage.js'

// ⚠️ LOADED DEFENSIVELY — 2026-11-22. Was: `import * as Notifications from 'expo-notifications'`.
//
// On a dev build made BEFORE expo-notifications was added, its native half isn't
// there, and importing it throws at load: "Cannot find native module
// 'ExpoPushTokenManager'". This file is imported by CelebrationOverlay, which the
// ROOT layout imports, so that one throw took the whole root layout down, and screens
// then rendered with no providers around them: "useAuth must be inside AuthProvider".
// (Both errors were reported together by the author on 2026-11-22.)
//
// Now: require it inside try/catch. Missing native module → Notifications is null →
// REMINDERS_SUPPORTED is false → Settings and the celebration offer hide the reminder
// (they already check `supported`, as the web build does). A new EAS build includes the
// module and everything works again with no code change.
let Notifications = null
try {
  Notifications = require('expo-notifications')
} catch (e) {
  if (__DEV__) console.warn('[reminder] expo-notifications unavailable in this build; reminders hidden.', e?.message)
}

export const REMINDERS_SUPPORTED = Boolean(Notifications)

const KEY = 'kawmhmoob.reminder'
const CHANNEL = 'daily-reminder'

// `offered` = the one-time "remind me daily?" button has been shown already.
export const DEFAULT_REMINDER = { enabled: false, hour: 19, minute: 0, id: null, offered: false, denied: false }

// The choices Settings offers. Whole hours, 7am–10pm: a reminder at 3am helps nobody.
export const REMINDER_HOURS = Array.from({ length: 16 }, (_, i) => {
  const h = i + 7
  const label = `${((h + 11) % 12) + 1}:00 ${h < 12 ? 'am' : 'pm'}`
  return { value: h, label }
})

const CONTENT = {
  title: 'KawmHmong',
  body: 'A few minutes of Hmong today keeps your words fresh.',
}

let handlerSet = false
function ensureHandler() {
  if (handlerSet) return
  handlerSet = true
  // If the reminder fires while the app is open, still show it — quietly.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })
}

async function read() {
  return { ...DEFAULT_REMINDER, ...((await loadJSON(KEY, null)) || {}) }
}
async function write(patch) {
  const next = { ...(await read()), ...patch }
  await saveJSON(KEY, next)
  return next
}

async function ensurePermission() {
  const current = await Notifications.getPermissionsAsync()
  if (current.granted) return true
  if (current.canAskAgain === false) return false
  const asked = await Notifications.requestPermissionsAsync()
  return Boolean(asked.granted)
}

/** Turn the reminder on at hour:minute (replacing any earlier one). */
export async function enableReminder(hour = DEFAULT_REMINDER.hour, minute = 0) {
  // No native module in this build (see the top of the file): stay off, never throw.
  if (!Notifications) return write({ enabled: false })
  ensureHandler()
  if (Platform.OS === 'android') {
    // A channel must exist before an Android 8+ notification can be shown.
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Daily reminder',
      importance: Notifications.AndroidImportance.DEFAULT,
    })
  }
  if (!(await ensurePermission())) {
    return write({ enabled: false, offered: true, denied: true })
  }
  const prev = await read()
  if (prev.id) {
    try { await Notifications.cancelScheduledNotificationAsync(prev.id) } catch {}
  }
  const id = await Notifications.scheduleNotificationAsync({
    content: CONTENT,
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL },
  })
  return write({ enabled: true, hour, minute, id, offered: true, denied: false })
}

/** Turn the reminder off. Keeps the chosen time for next time. */
export async function disableReminder() {
  const prev = await read()
  if (prev.id && Notifications) {
    try { await Notifications.cancelScheduledNotificationAsync(prev.id) } catch {}
  }
  return write({ enabled: false, id: null })
}

/** Record that the one-time offer was shown, whatever the answer. */
export function markReminderOffered() {
  return write({ offered: true })
}

/** The phone's own settings page for this app — the only way back from a refusal. */
export function openSystemSettings() {
  return Linking.openSettings()
}

/**
 * The reminder, for a screen. `busy` is true while a change is being applied, so a
 * double tap cannot schedule two.
 */
export function useReminder() {
  const [reminder, setReminder] = useState(null) // null until loaded
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    read().then((r) => { if (active) setReminder(r) })
    return () => { active = false }
  }, [])

  const run = useCallback(async (fn) => {
    setBusy(true)
    try {
      setReminder(await fn())
    } catch (e) {
      console.warn('[reminder] change failed', e)
    } finally {
      setBusy(false)
    }
  }, [])

  return {
    supported: REMINDERS_SUPPORTED,
    reminder,
    busy,
    setEnabled: (on) => run(() => (on ? enableReminder(reminder?.hour, reminder?.minute) : disableReminder())),
    setHour: (hour) => run(() => (reminder?.enabled ? enableReminder(hour, 0) : write({ hour, minute: 0 }))),
    markOffered: () => run(markReminderOffered),
  }
}
