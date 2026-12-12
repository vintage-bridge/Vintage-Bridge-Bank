import { json } from '@/lib/api'
import type { SessionResponse } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createClient()
  if (!supabase) return json<SessionResponse>({ configured: false, account: null })

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return json<SessionResponse>({ configured: true, account: null })

  const { data, error } = await supabase.from('customers').select('first_name').eq('id', user.id).maybeSingle()
  if (error) console.error('[session] Could not load customer profile:', error.message)

  const firstName = (data?.first_name as string | undefined) ?? (user.user_metadata?.first_name as string | undefined) ?? ''
  return json<SessionResponse>({ configured: true, account: { firstName } })
}
