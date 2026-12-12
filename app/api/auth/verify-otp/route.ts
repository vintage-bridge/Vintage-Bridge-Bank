import { json } from '@/lib/api'
import { clearChallenge, getChallenge, setRememberPreference } from '@/lib/auth-challenge'
import { createSessionForEmail, reply, unexpectedReply } from '@/lib/auth-server'
import { getServerEnv } from '@/lib/env'
import { isOtpPurpose } from '@/lib/otp'
import { verifyOtp } from '@/lib/otp-server'
import { createAdminClient } from '@/lib/supabase/admin'
import { normalizeEmail, validateEmail, validateVerificationCode } from '@/lib/validation'

export const runtime = 'nodejs'

const INVALID = 'This code is no longer valid. Use the code from your most recent email, or request a new one.'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const rawEmail = typeof body?.email === 'string' ? body.email : ''
  const token = typeof body?.token === 'string' ? body.token.trim() : ''
  const purpose = body?.purpose

  if (!isOtpPurpose(purpose)) return reply(400, 'Something went wrong. Please start again.')
  if (validateEmail(rawEmail)) return reply(400, 'Enter a valid email address.')
  const codeProblem = validateVerificationCode(token)
  if (codeProblem) return reply(400, codeProblem, 'invalid_code')
  const email = normalizeEmail(rawEmail)

  try {
    getServerEnv()
    const challenge = await getChallenge(purpose, email)
    if (!challenge) {
      return reply(401, 'This verification has expired. Please start again.', 'no_challenge')
    }
    if (!challenge.otpId || !challenge.userId) return reply(400, INVALID, 'invalid_code')

    const result = await verifyOtp({ otpId: challenge.otpId, email, purpose, code: token })
    switch (result.status) {
      case 'incorrect':
        return reply(
          400,
          `That code is incorrect. You have ${result.attemptsLeft} ${result.attemptsLeft === 1 ? 'attempt' : 'attempts'} left.`,
          'invalid_code',
        )
      case 'locked':
        return reply(400, 'Too many incorrect attempts. Request a new code to continue.', 'invalid_code')
      case 'expired':
        return reply(400, 'This code has expired. Request a new one to continue.', 'invalid_code')
      case 'used':
        return reply(400, 'This code has already been used. Request a new one if you still need it.', 'invalid_code')
      case 'invalid':
        return reply(400, INVALID, 'invalid_code')
    }

    if (result.userId !== challenge.userId) return reply(400, INVALID, 'invalid_code')

    if (purpose === 'signup') {
      const { error } = await createAdminClient().auth.admin.updateUserById(challenge.userId, { email_confirm: true })
      if (error) {
        console.error('[verify-otp] Could not confirm email:', error.code, error.status)
        return reply(500, 'Your code was correct, but we couldn’t finish verifying your account. Please sign in to try again.')
      }
    }

    await createSessionForEmail(email, challenge.remember)
    await clearChallenge()
    await setRememberPreference(challenge.remember)
    return json({ ok: true })
  } catch (error) {
    return unexpectedReply(error, 'verify-otp')
  }
}
