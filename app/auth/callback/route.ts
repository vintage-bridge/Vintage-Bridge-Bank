import { NextResponse } from 'next/server'
import { safeNextPath } from '@/lib/api'
import { createClient } from '@/lib/supabase/server'

// Supabase email links (sign-up confirmation, password recovery) land here with a PKCE code.
export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const next = safeNextPath(url.searchParams.get('next'))

  const supabase = await createClient()
  if (!supabase || !code) return NextResponse.redirect(new URL('/login?error=link', url.origin))

  const { error } = await supabase.auth.exchangeCodeForSession(code)
  if (error) {
    console.error('[auth/callback] Code exchange failed:', error.code)
    return NextResponse.redirect(new URL('/login?error=link', url.origin))
  }
  return NextResponse.redirect(new URL(next, url.origin))
}
