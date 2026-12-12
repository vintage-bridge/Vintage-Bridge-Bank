import 'server-only'
import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { isSupabaseConfigured, supabaseConfig } from '@/lib/config'
import { REMEMBER_COOKIE, baseCookieOptions, sessionCookieOptions } from '@/lib/supabase/cookies'

/**
 * Returns a cookie-bound Supabase client that acts as the signed-in user (RLS applies),
 * or null when NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are not set.
 */
export async function createClient(rememberOverride?: boolean): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null
  const cookieStore = await cookies()
  const remember = rememberOverride ?? cookieStore.get(REMEMBER_COOKIE)?.value === '1'

  return createServerClient(supabaseConfig.url, supabaseConfig.publishableKey, {
    cookieOptions: baseCookieOptions,
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, sessionCookieOptions(options, remember)),
          )
        } catch {
          // Called from a Server Component; the proxy refreshes the session instead.
        }
      },
    },
  })
}
