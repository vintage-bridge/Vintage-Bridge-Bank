/**
 * DEMONSTRATION-ONLY email verification.
 *
 * The code is generated and checked in the browser, so a determined user could bypass it.
 * It proves the UX flow, not identity. A passing check is never recorded as a verified
 * account. Production verification must run on a trusted backend: generate the code
 * server-side, store only a salted hash with an expiry, compare in constant time, and
 * rate-limit sends and attempts per email and IP. Supabase Auth's built-in email
 * confirmation (`email_confirmed_at`) is the source of truth for verification status.
 */

export const CODE_TTL_MINUTES = 10
export const RESEND_COOLDOWN_SECONDS = 60
export const MAX_SENDS_PER_SESSION = 5
export const MAX_ATTEMPTS_PER_CODE = 5

export function generateCode(length = 6) {
  const digits: number[] = []
  const buf = new Uint8Array(1)
  while (digits.length < length) {
    crypto.getRandomValues(buf)
    // Rejection sampling avoids modulo bias (250 is the largest multiple of 10 below 256).
    if (buf[0] < 250) digits.push(buf[0] % 10)
  }
  return digits.join('')
}

function toHex(buffer: ArrayBuffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('')
}

export function generateSalt() {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return toHex(bytes.buffer)
}

/** Only the salted hash is kept in memory after sending, not the code itself. */
export async function hashCode(code: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${code}`)
  return toHex(await crypto.subtle.digest('SHA-256', data))
}

export function constantTimeEqual(a: string, b: string) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}
