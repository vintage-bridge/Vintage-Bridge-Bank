import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabaseConfig } from '@/lib/config'

/**
 * A Supabase client that never reads or writes cookies. Used to check a password and
 * send the sign-in OTP without giving the browser a session before the code is verified.
 */
export function createStatelessClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null
  return createClient(supabaseConfig.url, supabaseConfig.publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}
