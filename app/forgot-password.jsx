import { useState } from 'react'
import { View, Text, TextInput, Pressable } from 'react-native'
import { Link, useRouter, useLocalSearchParams } from 'expo-router'
import TabScreen from '../src/components/TabScreen.jsx'
import Button from '../src/components/ui/Button.jsx'
import PasswordField from '../src/components/ui/PasswordField.jsx'
import { useAuth } from '../src/context/AuthContext.jsx'

// FORGOT PASSWORD — 2026-11-22 (author: "please add the forgot password to the sign-in
// page"). Opened from "Forgot password?" on the login form.
//
// Two stages on one screen:
//   1. EMAIL  → requestPasswordReset(email): Supabase emails a 6-digit code.
//   2. CODE   → resetPasswordWithCode({ email, code, password }): checks the code, sets
//               the new password, signs in, and goes to the account page.
// A code, not a link, on purpose (see AuthContext): no deep linking needed.
// ⚠️ The Supabase "Reset Password" email template must include {{ .Token }}.
//
// Same look as LoginForm: one cream card, the same field and error styles.

const MIN_PASSWORD = 6 // Supabase's default minimum

export default function ForgotPasswordScreen() {
  const router = useRouter()
  const { email: emailParam } = useLocalSearchParams()
  const { requestPasswordReset, resetPasswordWithCode } = useAuth()

  const [stage, setStage] = useState('email') // 'email' | 'code'
  const [email, setEmail] = useState(typeof emailParam === 'string' ? emailParam : '')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [info, setInfo] = useState(null)

  const sendCode = async () => {
    if (!email.trim() || busy) return
    setBusy(true)
    setError(null)
    try {
      await requestPasswordReset(email)
      setStage('code')
      // Supabase doesn't reveal whether the address has an account, so neither do we.
      setInfo(`If ${email.trim()} has an account, a code is on its way. Check your inbox (and spam).`)
    } catch (err) {
      setError(err?.message || 'Could not send the code. Try again in a minute.')
    } finally {
      setBusy(false)
    }
  }

  const reset = async () => {
    if (busy) return
    if (!code.trim()) return setError('Enter the code from the email.')
    if (password.length < MIN_PASSWORD) return setError(`The new password needs at least ${MIN_PASSWORD} characters.`)
    if (password !== confirm) return setError('The two passwords don’t match.')
    setBusy(true)
    setError(null)
    try {
      await resetPasswordWithCode({ email, code, password })
      router.replace('/account')
    } catch (err) {
      setError(err?.message || 'That code didn’t work. Check it, or send a new one.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <TabScreen>
      <View className="max-w-md w-full self-center">
        <Text className="font-serif text-4xl text-stone-900 mb-2 text-center">Forgot password</Text>
        <Text className="text-sm font-medium text-stone-600 mb-6 text-center">
          {stage === 'email'
            ? 'Enter your email and we’ll send you a code to set a new password.'
            : 'Enter the code from the email and choose a new password.'}
        </Text>

        <View className="rounded-md bg-cream-50 p-6 gap-4">
          {stage === 'email' ? (
            <>
              <Field label="Email" value={email} onChange={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" />
              {error ? <ErrorBox text={error} /> : null}
              <Button onPress={sendCode} disabled={busy || !email.trim()} className="w-full">
                {busy ? 'Sending…' : 'Send code'}
              </Button>
            </>
          ) : (
            <>
              {info ? (
                <View className="rounded bg-emerald-100 px-3 py-2">
                  <Text className="text-sm text-emerald-900">{info}</Text>
                </View>
              ) : null}
              <Field
                label="Code"
                value={code}
                onChange={setCode}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                textContentType="oneTimeCode"
                maxLength={10}
              />
              <PasswordField label="New password" value={password} onChange={setPassword} />
              <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} />
              {error ? <ErrorBox text={error} /> : null}
              <Button onPress={reset} disabled={busy} className="w-full">
                {busy ? 'Saving…' : 'Set new password'}
              </Button>
              <View className="flex-row justify-center gap-4">
                <Pressable onPress={sendCode} disabled={busy}>
                  <Text className="text-sm text-clay-700 underline">Send a new code</Text>
                </Pressable>
                <Pressable onPress={() => { setStage('email'); setError(null); setInfo(null) }}>
                  <Text className="text-sm text-clay-700 underline">Use a different email</Text>
                </Pressable>
              </View>
            </>
          )}

          <View className="flex-row justify-center gap-1">
            <Text className="text-sm font-medium text-stone-600">Remembered it?</Text>
            <Link href="/login" asChild>
              <Pressable><Text className="text-sm text-clay-700 underline">Log in</Text></Pressable>
            </Link>
          </View>
        </View>
      </View>
    </TabScreen>
  )
}

function ErrorBox({ text }) {
  return (
    <View className="rounded bg-red-100 px-3 py-2">
      <Text className="text-sm text-red-900">{text}</Text>
    </View>
  )
}

// The login form's Field, same classes.
function Field({ label, value, onChange, ...rest }) {
  return (
    <View>
      <Text className="text-sm font-semibold text-stone-800 mb-1.5">{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        className="w-full rounded border border-cream-300 bg-cream-50 px-3 py-2 text-sm text-stone-900"
        {...rest}
      />
    </View>
  )
}
