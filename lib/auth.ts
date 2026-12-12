import { mutate } from 'swr'
import type { OtpPurpose } from '@/lib/otp'

export interface SessionAccount {
  firstName: string
}

export interface SessionResponse {
  configured: boolean
  account: SessionAccount | null
}

export const SESSION_ENDPOINT = '/api/auth/session'

export type AuthErrorCode =
  | 'invalid_credentials'
  | 'email_not_confirmed'
  | 'invalid_code'
  | 'no_challenge'
  | 'rate_limited'
  | 'not_configured'
  | 'unavailable'

export class AuthError extends Error {
  constructor(
    message: string,
    public code: AuthErrorCode,
  ) {
    super(message)
  }
}

async function readError(res: Response): Promise<AuthError> {
  const data = (await res.json().catch(() => null)) as { message?: string; code?: string } | null
  const known: AuthErrorCode[] = [
    'invalid_credentials',
    'email_not_confirmed',
    'invalid_code',
    'no_challenge',
    'rate_limited',
    'not_configured',
  ]
  const code = known.find((c) => c === data?.code) ?? 'unavailable'
  return new AuthError(data?.message ?? 'Something went wrong. Please try again.', code)
}

export async function postJson(url: string, body: unknown) {
  let res: Response
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  } catch {
    throw new AuthError('We could not reach our servers. Check your connection and try again.', 'unavailable')
  }
  if (!res.ok) throw await readError(res)
  return res
}

/** Checks the password and emails a sign-in code. Resolves with an optional notice. */
export async function requestSignInCode(email: string, password: string, remember: boolean) {
  const res = await postJson('/api/auth/login', { email, password, remember })
  const data = (await res.json().catch(() => null)) as { notice?: string } | null
  return { notice: data?.notice ?? null }
}

export async function verifyEmailCode(email: string, token: string, purpose: OtpPurpose) {
  await postJson('/api/auth/verify-otp', { email, token, purpose })
  await mutate(SESSION_ENDPOINT)
}

export async function resendEmailCode(email: string, purpose: OtpPurpose) {
  await postJson('/api/auth/resend-otp', { email, purpose })
}

export async function signOut() {
  await fetch('/api/auth/logout', { method: 'POST' }).catch(() => null)
  await mutate(SESSION_ENDPOINT, undefined, { revalidate: true })
}
