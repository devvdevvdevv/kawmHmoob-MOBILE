import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase.js'

// Auth + profile via Supabase. Same external API as the web version — only
// the session storage adapter (AsyncStorage) differs, and that's configured
// in src/lib/supabase.js.

const AuthContext = createContext(null)

const guestUser = {
  id: 'guest',
  username: 'guest',
  displayName: 'Guest',
  email: '',
  dialectPreference: 'white',
  joinedAt: null,
  isGuest: true,
}

function rowToUser(row) {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    email: row.email,
    dialectPreference: row.dialect_preference,
    joinedAt: row.joined_at,
    onboardedAt: row.onboarded_at,
    isGuest: false,
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(guestUser)
  const [loading, setLoading] = useState(true)

  const hydrateProfile = useCallback(async (uid) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .single()
    if (error || !data) {
      setUser(guestUser)
      return null
    }
    const next = rowToUser(data)
    setUser(next)
    return next
  }, [])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      const session = data?.session
      if (session) hydrateProfile(session.user.id).finally(() => setLoading(false))
      else { setUser(guestUser); setLoading(false) }
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      if (session) hydrateProfile(session.user.id)
      else setUser(guestUser)
    })

    return () => {
      active = false
      sub?.subscription?.unsubscribe?.()
    }
  }, [hydrateProfile])

  const login = useCallback(async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
    return hydrateProfile(data.user.id)
  }, [hydrateProfile])

  // ── FORGOT PASSWORD — 2026-11-22 (author: "please add the forgot password to the
  // sign-in page"). A CODE flow, not a link: Supabase emails a 6-digit code, the learner
  // types it here with a new password, and is signed in. A reset LINK would have to
  // open the app and be caught there (deep linking; this client has
  // detectSessionInUrl: false), which a code avoids on phone and web alike.
  // ⚠️ NEEDS ONE DASHBOARD CHANGE: Supabase → Authentication → Email Templates →
  // "Reset Password" must include {{ .Token }} (the code). Its default template only
  // has a link. See notes/2026-11-22-practice-polish-and-reorganisation.md §10p.

  /** Email a reset code. Resolves even for an unknown address (Supabase doesn't say). */
  const requestPasswordReset = useCallback(async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(String(email).trim())
    if (error) throw error
  }, [])

  /** Check the emailed code, set the new password, and sign in. */
  const resetPasswordWithCode = useCallback(async ({ email, code, password }) => {
    const { data, error } = await supabase.auth.verifyOtp({
      email: String(email).trim(),
      token: String(code).trim(),
      type: 'recovery',
    })
    if (error) throw error
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) throw updateError
    const uid = data?.user?.id || data?.session?.user?.id
    return uid ? hydrateProfile(uid) : null
  }, [hydrateProfile])

  const register = useCallback(async ({ email, password, username, displayName, dialectPreference }) => {
    // Pass the profile fields as sign-up METADATA so the DB trigger
    // (handle_new_user) creates the profile row with them, atomically.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          username,
          display_name: displayName || '',
          dialect_preference: dialectPreference || 'white',
        },
      },
    })
    if (error) throw error

    const uid = data.user?.id
    if (!uid) throw new Error('Sign-up succeeded but no user id was returned')

    // The trigger already inserted the profile, so a plain .insert() here throws
    // "duplicate key value violates unique constraint profiles_pkey". UPSERT
    // instead, and only when we actually have a session (RLS on the row needs
    // auth.uid() === id).
    if (data.session) {
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(
          { id: uid, username, display_name: displayName || '', email, dialect_preference: dialectPreference || 'white' },
          { onConflict: 'id' }
        )
      if (profileError) throw profileError
      return hydrateProfile(uid)
    }

    // Email confirmation is on → no session yet. The trigger populated the row
    // from the metadata above, so there's nothing else to write right now.
    return { pendingConfirmation: true, email }
  }, [hydrateProfile])

  const logout = useCallback(async () => {
    // Never reject: signOut can error when there's no session (guest / already
    // signed out) or offline. Logging out must ALWAYS land you at the guest state,
    // so swallow any error and reset regardless. (An unhandled reject here showed
    // up as "Uncaught (in promise) Not authenticated".)
    try { await supabase.auth.signOut() } catch {}
    setUser(guestUser)
  }, [])

  const updateProfile = useCallback(async (patch) => {
    const { data: sessData } = await supabase.auth.getSession()
    const uid = sessData?.session?.user?.id
    if (!uid) {
      // No session — a guest, or a session that expired out from under us. There's
      // no server row to write (RLS would reject it anyway), so apply the patch to
      // LOCAL state only. This makes e.g. the Settings dialect Picker work for
      // guests instead of throwing an uncaught "Not authenticated". Server-only
      // fields (onboardedAt, age, etc.) simply don't persist without an account.
      const localFields = {}
      if (patch.username !== undefined) localFields.username = patch.username
      if (patch.displayName !== undefined) localFields.displayName = patch.displayName
      if (patch.email !== undefined) localFields.email = patch.email
      if (patch.dialectPreference !== undefined) localFields.dialectPreference = patch.dialectPreference
      let next = null
      setUser((u) => (next = { ...u, ...localFields }))
      return next
    }

    const dbPatch = {}
    if (patch.username !== undefined) dbPatch.username = patch.username
    if (patch.displayName !== undefined) dbPatch.display_name = patch.displayName
    if (patch.email !== undefined) dbPatch.email = patch.email
    if (patch.dialectPreference !== undefined) dbPatch.dialect_preference = patch.dialectPreference
    // Optional onboarding metadata (same columns as the web app's profiles table).
    if (patch.ageRange !== undefined) dbPatch.age_range = patch.ageRange
    if (patch.gender !== undefined) dbPatch.gender = patch.gender
    if (patch.ethnicity !== undefined) dbPatch.ethnicity = patch.ethnicity
    if (patch.hmongRelationship !== undefined) dbPatch.hmong_relationship = patch.hmongRelationship
    if (patch.region !== undefined) dbPatch.region = patch.region
    if (patch.onboardedAt !== undefined) dbPatch.onboarded_at = patch.onboardedAt

    const { data, error } = await supabase
      .from('profiles')
      .update(dbPatch)
      .eq('id', uid)
      .select()
      .single()
    if (error) throw error

    const next = rowToUser(data)
    setUser(next)
    return next
  }, [])

  // Permanently delete the signed-in user's account + data. Client SDKs can't
  // delete an auth user directly (needs the service role), so this calls a
  // server-side RPC you create ONCE in Supabase (SQL Editor):
  //
  //   create or replace function public.delete_user() returns void
  //   language sql security definer set search_path = '' as $$
  //     delete from auth.users where id = auth.uid();
  //   $$;
  //   grant execute on function public.delete_user() to authenticated;
  //
  // `profiles`/`progress` have `on delete cascade` on auth.users, so they clean up.
  // After it succeeds we sign out and fall back to guest.
  const deleteAccount = useCallback(async () => {
    const { data: sessData } = await supabase.auth.getSession()
    const uid = sessData?.session?.user?.id
    if (!uid) { setUser(guestUser); return } // guest / no session → nothing to delete
    const { error } = await supabase.rpc('delete_user')
    if (error) throw error
    try { await supabase.auth.signOut() } catch {}
    setUser(guestUser)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, deleteAccount, requestPasswordReset, resetPasswordWithCode }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
