import { json } from '@/lib/api'
import { setChallenge } from '@/lib/auth-challenge'
import { clientIp, issueFailureReply, reply, unexpectedReply } from '@/lib/auth-server'
import { getServerEnv } from '@/lib/env'
import { findAuthUserByEmail, issueOtp } from '@/lib/otp-server'
import { normalizeEmail, validateEmail } from '@/lib/validation'

export const runtime = 'nodejs'

/**
 * Emails a recovery code through EmailJS. The response is identical whether or not the
 * address is registered; a code is only generated for verified accounts.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null
  const rawEmail = typeof body?.email === 'string' ? body.email : ''
  if (validateEmail(rawEmail)) return reply(400, 'Enter a valid email address.')
  const email = normalizeEmail(rawEmail)

  try {
    getServerEnv()
    const user = await findAuthUserByEmail(email)

    if (!user?.confirmed) {
      await setChallenge({ purpose: 'recovery', email, userId: null, otpId: null, remember: false })
      return json({ ok: true })
    }

    const result = await issueOtp({
      email,
      purpose: 'recovery',
      userId: user.id,
      userName: user.firstName ?? 'there',
      ip: clientIp(request),
    })
    const failure = issueFailureReply(result)
    if (result.status !== 'sent') return failure ?? reply(500, 'We could not send your code. Please try again.')

    await setChallenge({ purpose: 'recovery', email, userId: user.id, otpId: result.otpId, remember: false })
    return json({ ok: true })
  } catch (error) {
    return unexpectedReply(error, 'forgot-password')
  }
}
