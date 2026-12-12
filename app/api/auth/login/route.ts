import { json } from '@/lib/api'
import { setChallenge } from '@/lib/auth-challenge'
import { clientIp, issueFailureReply, reply, unexpectedReply } from '@/lib/auth-server'
import { getServerEnv } from '@/lib/env'
import { findAuthUserByEmail, issueOtp } from '@/lib/otp-server'
import { createStatelessClient } from '@/lib/supabase/stateless'
import { normalizeEmail, validateEmail } from '@/lib/validation'

export const runtime = 'nodejs'

/**
 * Step 1 of sign-in: check the password, then email a one-time code through EmailJS.
 * No session cookie is issued here; /api/auth/verify-otp creates the session.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const { email: rawEmail, password, remember } = body ?? {}
  if (typeof rawEmail !== 'string' || typeof password !== 'string' || !password || password.length > 256) {
    return reply(400, 'Enter your email and password.')
  }
  if (validateEmail(rawEmail)) return reply(400, 'Enter a valid email address.')
  const email = normalizeEmail(rawEmail)

  try {
    getServerEnv()
    const supabase = createStatelessClient()
    if (!supabase) throw new Error('supabase_unavailable')

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    let unverified = error?.code === 'email_not_confirmed'

    if (error && !unverified) {
      if (error.code === 'invalid_credentials') {
        return reply(401, "That email and password don't match our records.", 'invalid_credentials')
      }
      if (error.status === 429) return reply(429, 'Too many sign-in attempts. Please wait a few minutes and try again.', 'rate_limited')
      console.error('[login] Password check failed:', error.code, error.status)
      return reply(500, 'We could not sign you in because of an unexpected problem. Please try again.', 'unavailable')
    }

    if (data.session) {
      // The password-only session is revoked immediately; it never reaches the browser.
      if (!data.user?.email_confirmed_at) unverified = true
      const { error: signOutError } = await supabase.auth.signOut({ scope: 'local' })
      if (signOutError) console.error('[login] Could not revoke interim session:', signOutError.code)
    }

    const user = await findAuthUserByEmail(email)
    if (!user) return reply(401, "That email and password don't match our records.", 'invalid_credentials')

    const purpose = unverified ? 'signup' : 'login'
    const result = await issueOtp({
      email,
      purpose,
      userId: user.id,
      userName: user.firstName ?? 'there',
      ip: clientIp(request),
    })
    const failure = issueFailureReply(result)
    if (result.status !== 'sent') return failure ?? reply(500, 'We could not send your code. Please try again.')

    await setChallenge({ purpose, email, userId: user.id, otpId: result.otpId, remember: remember === true })

    if (unverified) {
      return reply(403, 'Your email address isn’t verified yet. We’ve sent you a new 6-digit code.', 'email_not_confirmed')
    }
    return json({ ok: true, status: 'otp_required' })
  } catch (error) {
    return unexpectedReply(error, 'login')
  }
}
