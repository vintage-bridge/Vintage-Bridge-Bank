import { json } from '@/lib/api'
import { getChallenge, setChallenge } from '@/lib/auth-challenge'
import { clientIp, issueFailureReply, reply, unexpectedReply } from '@/lib/auth-server'
import { getServerEnv } from '@/lib/env'
import { isOtpPurpose } from '@/lib/otp'
import { issueOtp } from '@/lib/otp-server'
import { createAdminClient } from '@/lib/supabase/admin'
import { normalizeEmail, validateEmail } from '@/lib/validation'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const rawEmail = typeof body?.email === 'string' ? body.email : ''
  const purpose = body?.purpose
  if (!isOtpPurpose(purpose)) return reply(400, 'Something went wrong. Please start again.')
  if (validateEmail(rawEmail)) return reply(400, 'Enter a valid email address.')
  const email = normalizeEmail(rawEmail)

  try {
    getServerEnv()
    // Only the browser that started this verification may request another code.
    const challenge = await getChallenge(purpose, email)
    if (!challenge) return reply(401, 'This verification has expired. Please start again.', 'no_challenge')

    // Nothing was sent originally (unknown or already-registered address): respond the
    // same way without sending, so the response never reveals whether an account exists.
    if (!challenge.userId) return json({ ok: true })

    const { data, error } = await createAdminClient().auth.admin.getUserById(challenge.userId)
    const user = data?.user
    const stillValid =
      !error && user && user.email?.toLowerCase() === email && (purpose === 'signup' ? !user.email_confirmed_at : Boolean(user.email_confirmed_at))
    if (!stillValid) return reply(401, 'This verification has expired. Please start again.', 'no_challenge')

    const result = await issueOtp({
      email,
      purpose,
      userId: user.id,
      userName: (user.user_metadata?.first_name as string | undefined)?.trim() || 'there',
      ip: clientIp(request),
    })
    const failure = issueFailureReply(result)
    if (result.status !== 'sent') return failure ?? reply(500, 'We could not send your code. Please try again.')

    await setChallenge({ ...challenge, otpId: result.otpId })
    return json({ ok: true })
  } catch (error) {
    return unexpectedReply(error, 'resend-otp')
  }
}
