import 'server-only'
import { json } from '@/lib/api'
import { ServerConfigError } from '@/lib/env'
import type { IssueResult } from '@/lib/otp-server'
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'

export function reply(status: number, message: string, code?: string) {
  return json({ ok: false, code, message }, status)
}

export function configErrorReply() {
  return reply(
    503,
    'Email verification isn’t configured on this server yet, so this action could not be completed.',
    'not_configured',
  )
}

/** Maps unexpected errors to safe responses: config problems → 503, anything else → 500. */
export function unexpectedReply(error: unknown, context: string) {
  if (error instanceof ServerConfigError) return configErrorReply()
  console.error(`[${context}] Unexpected error:`, error instanceof Error ? error.message : 'unknown')
  return reply(500, 'Something went wrong on our side. Please try again.', 'unavailable')
}

/** Returns null when sent, otherwise a user-facing error response. */
export function issueFailureReply(result: IssueResult) {
  if (result.status === 'sent') return null
  if (result.status === 'cooldown') {
    return reply(429, `A code was sent moments ago. You can request another in ${result.retryAfterSeconds}s.`, 'rate_limited')
  }
  if (result.status === 'rate_limited') {
    return reply(429, 'Too many codes have been requested. Please wait a while and try again.', 'rate_limited')
  }
  return reply(502, 'We couldn’t send your verification email. Please try again in a moment.', 'email_failed')
}

/** Netlify sets x-nf-client-connection-ip; other hosts use x-forwarded-for / x-real-ip. */
export function clientIp(request: Request) {
  const h = request.headers
  const ip =
    h.get('x-nf-client-connection-ip') ?? h.get('x-forwarded-for')?.split(',')[0] ?? h.get('x-real-ip') ?? null
  return ip?.trim().slice(0, 64) || null
}

/**
 * Creates a Supabase session cookie for a user who has just proven a verification code.
 * generateLink returns a one-time token without sending any email; it is redeemed
 * immediately on the server and never reaches the browser.
 */
export async function createSessionForEmail(email: string, remember: boolean) {
  const { data, error } = await createAdminClient().auth.admin.generateLink({ type: 'magiclink', email })
  const tokenHash = data?.properties?.hashed_token
  if (error || !tokenHash) {
    console.error('[auth] generateLink failed:', error?.code, error?.status)
    throw new Error('session_failed')
  }
  const supabase = await createClient(remember)
  if (!supabase) throw new Error('session_failed')
  const { data: session, error: verifyError } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'magiclink' })
  if (verifyError || !session.session) {
    console.error('[auth] Session exchange failed:', verifyError?.code, verifyError?.status)
    throw new Error('session_failed')
  }
}
