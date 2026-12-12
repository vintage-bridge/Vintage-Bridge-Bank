import type { CookieOptions } from '@supabase/ssr'

export const REMEMBER_COOKIE = 'vb_remember'
export const REMEMBER_MAX_AGE_SECONDS = 60 * 60 * 24 * 30

const isProduction = process.env.NODE_ENV === 'production'

// The v0 preview renders the app inside a cross-site iframe, so development
// cookies must be SameSite=None to be sent at all. Production keeps Lax.
export const baseCookieOptions: CookieOptions = isProduction
  ? { secure: true, sameSite: 'lax', path: '/' }
  : { secure: true, sameSite: 'none', path: '/' }

// "Keep me signed in" keeps the session for 30 days; otherwise the cookies
// expire when the browser closes, so a shared device never stays signed in.
export function sessionCookieOptions(options: CookieOptions, remember: boolean): CookieOptions {
  const merged = { ...options, ...baseCookieOptions }
  if (options.maxAge === 0) return merged
  if (remember) return { ...merged, maxAge: REMEMBER_MAX_AGE_SECONDS }
  const { maxAge: _maxAge, expires: _expires, ...browserSession } = merged
  return browserSession
}
