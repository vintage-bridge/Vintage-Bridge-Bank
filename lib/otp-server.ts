import 'server-only'
import { createHmac, randomInt } from 'node:crypto'
import { EmailServiceError, sendVerificationEmail } from '@/lib/email/emailjs'
import { getServerEnv } from '@/lib/env'
import {
  OTP_MAX_ATTEMPTS,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_TTL_MINUTES,
  type OtpPurpose,
} from '@/lib/otp'
import { createAdminClient } from '@/lib/supabase/admin'

function hmac(input: string) {
  return createHmac('sha256', getServerEnv().otpHashSecret).update(input).digest('hex')
}

export function generateOtpCode() {
  return randomInt(0, 1_000_000).toString().padStart(6, '0')
}

function hashOtp(email: string, purpose: OtpPurpose, code: string) {
  return hmac(`otp:${purpose}:${email}:${code}`)
}

export function hashIp(ip: string | null) {
  return ip ? hmac(`ip:${ip}`) : null
}

export interface AuthUserLookup {
  id: string
  confirmed: boolean
  firstName: string | null
}

export async function findAuthUserByEmail(email: string): Promise<AuthUserLookup | null> {
  const { data, error } = await createAdminClient().rpc('get_auth_user_by_email', { p_email: email })
  if (error) {
    console.error('[otp] User lookup failed:', error.code)
    throw new Error('lookup_failed')
  }
  const row = (data as { id: string; email_confirmed_at: string | null; first_name: string | null }[] | null)?.[0]
  return row ? { id: row.id, confirmed: Boolean(row.email_confirmed_at), firstName: row.first_name } : null
}

export type IssueResult =
  | { status: 'sent'; otpId: string }
  | { status: 'cooldown'; retryAfterSeconds: number }
  | { status: 'rate_limited' }
  | { status: 'email_failed' }

/**
 * Generates a code, stores only its HMAC, retires any previous code for the same
 * purpose, then emails it. If EmailJS fails the stored code is removed so the user
 * can retry immediately, and the caller is told the truth.
 */
export async function issueOtp(params: {
  email: string
  purpose: OtpPurpose
  userId: string
  userName: string
  ip: string | null
}): Promise<IssueResult> {
  const admin = createAdminClient()
  const code = generateOtpCode()

  const { data, error } = await admin.rpc('issue_auth_otp', {
    p_email: params.email,
    p_purpose: params.purpose,
    p_user_id: params.userId,
    p_code_hash: hashOtp(params.email, params.purpose, code),
    p_ip_hash: hashIp(params.ip),
    p_ttl_seconds: OTP_TTL_MINUTES * 60,
    p_cooldown_seconds: OTP_RESEND_COOLDOWN_SECONDS,
    p_max_attempts: OTP_MAX_ATTEMPTS,
  })
  if (error) {
    console.error('[otp] issue_auth_otp failed:', error.code)
    throw new Error('issue_failed')
  }

  const row = (data as { status: string; otp_id: string | null; retry_after_seconds: number }[] | null)?.[0]
  if (row?.status === 'cooldown') return { status: 'cooldown', retryAfterSeconds: row.retry_after_seconds }
  if (row?.status === 'rate_limited') return { status: 'rate_limited' }
  if (row?.status !== 'ok' || !row.otp_id) throw new Error('issue_failed')

  try {
    await sendVerificationEmail({
      toEmail: params.email,
      userName: params.userName,
      verificationCode: code,
      expirationMinutes: OTP_TTL_MINUTES,
    })
  } catch (err) {
    await admin.from('auth_otp_codes').delete().eq('id', row.otp_id)
    if (err instanceof EmailServiceError) return { status: 'email_failed' }
    throw err
  }

  return { status: 'sent', otpId: row.otp_id }
}

export type VerifyStatus = 'ok' | 'incorrect' | 'locked' | 'expired' | 'used' | 'invalid'

export async function verifyOtp(params: { otpId: string; email: string; purpose: OtpPurpose; code: string }) {
  const { data, error } = await createAdminClient().rpc('verify_auth_otp', {
    p_otp_id: params.otpId,
    p_email: params.email,
    p_purpose: params.purpose,
    p_code_hash: hashOtp(params.email, params.purpose, params.code),
  })
  if (error) {
    console.error('[otp] verify_auth_otp failed:', error.code)
    throw new Error('verify_failed')
  }
  const row = (data as { status: VerifyStatus; user_id: string | null; attempts_left: number }[] | null)?.[0]
  return {
    status: row?.status ?? 'invalid',
    userId: row?.user_id ?? null,
    attemptsLeft: row?.attempts_left ?? 0,
  }
}
