import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { getServerEnv } from '@/lib/env'

let client: SupabaseClient | null = null

/** Service-role client. Bypasses RLS — only use it in route handlers for privileged steps. */
export function createAdminClient(): SupabaseClient {
  if (client) return client
  const env = getServerEnv()
  client = createClient(env.supabaseUrl, env.supabaseServiceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  return client
}
