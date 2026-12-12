// NEXT_PUBLIC_ values are inlined at build time, so these checks work on both server and client.

export const supabaseConfig = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  publishableKey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '',
}

export const isSupabaseConfigured = Boolean(supabaseConfig.url && supabaseConfig.publishableKey)

export const PROFILE_PHOTO_BUCKET = 'profile-photos'

