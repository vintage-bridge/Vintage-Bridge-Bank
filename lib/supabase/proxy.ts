import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isSupabaseConfigured, supabaseConfig } from '@/lib/config'
import { REMEMBER_COOKIE, baseCookieOptions, sessionCookieOptions } from '@/lib/supabase/cookies'

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  if (!isSupabaseConfigured) return response

  const remember = request.cookies.get(REMEMBER_COOKIE)?.value === '1'

  const supabase = createServerClient(supabaseConfig.url, supabaseConfig.publishableKey, {
    cookieOptions: baseCookieOptions,
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, sessionCookieOptions(options, remember)),
        )
      },
    },
  })

  // Refreshes an expiring access token; must run before the response is returned.
  await supabase.auth.getUser()

  return response
}
