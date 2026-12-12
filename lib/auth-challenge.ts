import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { getServerEnv } from '@/lib/env'
import type { OtpPurpose } from '@/lib/otp'
import { REMEMBER_COOKIE, REMEMBER_MAX_AGE_SECONDS, baseCookieOptions } from '@/lib/supabase/cookies'

const CHALLENGE_COOKIE = 'vb_auth_challenge'
const CHALLENGE_MAX_AGE_SECONDS = 30 * 60

/**
 * Ties a pending verification code to the browser that requested it. Signed so it can't
 * be forged, HTTP-only so scripts can't read it. It grants no access by itself.
 * otpId/userId are null when nothing was sent (e.g. recovery for an unknown address), so
 * the response looks identical without revealing whether an account exists.
 */
export interface AuthChallenge {
  purpose: OtpPurpose
  email: string
  userId: string | null
  otpId: string | null
  remember: boolean
}

interface Payload {
  p: OtpPurpose
  e: string
  u: string | null
  o: string | null
  r: boolean
  x: number
}

function sign(data: string) {
  return createHmac('sha256', getServerEnv().otpHashSecret).update(`challenge:${data}`).digest('base64url')
}

export async function setChallenge(challenge: AuthChallenge) {
  const payload: Payload = {
    p: challenge.purpose,
    e: challenge.email,
    u: challenge.userId,
    o: challenge.otpId,
    r: challenge.remember,
    x: Math.floor(Date.now() / 1000) + CHALLENGE_MAX_AGE_SECONDS,
  }
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const store = await cookies()
  store.set(CHALLENGE_COOKIE, `${data}.${sign(data)}`, {
    ...baseCookieOptions,
    httpOnly: true,
    maxAge: CHALLENGE_MAX_AGE_SECONDS,
  })
}

export async function getChallenge(purpose: OtpPurpose, email: string): Promise<AuthChallenge | null> {
  const raw = (await cookies()).get(CHALLENGE_COOKIE)?.value
  if (!raw) return null
  const [data, signature] = raw.split('.')
  if (!data || !signature) return null

  const expected = Buffer.from(sign(data))
  const actual = Buffer.from(signature)
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null

  try {
    const p = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as Payload
    if (p.p !== purpose || p.e !== email || typeof p.x !== 'number' || p.x < Date.now() / 1000) return null
    return { purpose: p.p, email: p.e, userId: p.u ?? null, otpId: p.o ?? null, remember: p.r === true }
  } catch {
    return null
  }
}

export async function clearChallenge() {
  const store = await cookies()
  store.set(CHALLENGE_COOKIE, '', { ...baseCookieOptions, httpOnly: true, maxAge: 0 })
}

export async function setRememberPreference(remember: boolean) {
  const store = await cookies()
  store.set(REMEMBER_COOKIE, remember ? '1' : '', {
    ...baseCookieOptions,
    httpOnly: true,
    maxAge: remember ? REMEMBER_MAX_AGE_SECONDS : 0,
  })
}
