// DAILY REMINDER — the web build: not supported. Added 2026-11-13.
//
// expo-notifications' local scheduling is a phone feature; on web the reminder rows
// hide themselves (useReminder().supported === false). A separate file, not a
// Platform check, so Metro never bundles the native module for web — the same
// reason as ads.web.js. Keep the exported names in step with reminders.js.

export const REMINDERS_SUPPORTED = false
export const DEFAULT_REMINDER = { enabled: false, hour: 19, minute: 0, id: null, offered: true, denied: false }
export const REMINDER_HOURS = []

export async function enableReminder() { return DEFAULT_REMINDER }
export async function disableReminder() { return DEFAULT_REMINDER }
export async function markReminderOffered() { return DEFAULT_REMINDER }
export async function openSystemSettings() {}

export function useReminder() {
  return {
    supported: false,
    reminder: DEFAULT_REMINDER,
    busy: false,
    setEnabled: () => {},
    setHour: () => {},
    markOffered: () => {},
  }
}
