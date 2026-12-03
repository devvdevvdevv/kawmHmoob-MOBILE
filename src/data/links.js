// LINKS — every outside address the app points at, in one place. Added 2026-11-13.
//
// Settings reads this for "Reach us" and "Follow us". The author chose "build now,
// links later", so most entries are EMPTY — and ⚠️ AN EMPTY URL HIDES ITS ROW.
// Nothing half-built ships: fill in a URL here and the row appears, no other edit.
// If every social link is empty, the whole "Follow us" section stays hidden.

// The Play listing. Derived from the package name in app.json (com.kawmhmoob.app),
// so it is right the moment the app is live there.
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.kawmhmoob.app'

// Not on the App Store yet (no iOS release; EXPO_PUBLIC_RC_API_KEY_IOS is unset).
// On iOS "Write a review" hides until this is filled in.
export const APP_STORE_URL = ''

// e.g. 'https://kawmhmoob.com/blog' — hidden until set.
export const BLOG_URL = ''

// Order here is the order on screen. Paste a full https:// URL into `url`.
export const SOCIAL_LINKS = [
  { id: 'instagram', label: 'Instagram', url: '' },
  { id: 'tiktok', label: 'TikTok', url: '' },
  { id: 'facebook', label: 'Facebook', url: '' },
  { id: 'youtube', label: 'YouTube', url: '' },
]
