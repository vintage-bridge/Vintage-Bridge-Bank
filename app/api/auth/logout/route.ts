import { cookies } from 'next/headers'
import { json } from '@/lib/api'
import { REMEMBER_COOKIE, baseCookieOptions } from '@/lib/supabase/cookies'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createClient()
  if (supabase) {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) console.error('[logout] Supabase sign-out failed:', error.message)
  }

  const cookieStore = await cookies()
  cookieStore.set(REMEMBER_COOKIE, '', { ...baseCookieOptions, httpOnly: true, maxAge: 0 })

  return json({ ok: true })
}
