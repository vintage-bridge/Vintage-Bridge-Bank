import 'server-only'
import { supabaseConfig } from '@/lib/config'

const REQUIRED_SERVER_ENV = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'EMAILJS_SERVICE_ID',
  'EMAILJS_TEMPLATE_ID',
  'EMAILJS_PUBLIC_KEY',
  'EMAILJS_PRIVATE_KEY',
  'OTP_HASH_SECRET',
] as const

export interface ServerEnv {
  supabaseUrl: string
  supabaseServiceRoleKey: string
  emailJs: { serviceId: string; templateId: string; publicKey: string; privateKey: string }
  otpHashSecret: string
}

export class ServerConfigError extends Error {
  constructor(public missing: string[]) {
    super(`Missing or invalid server environment variables: ${missing.join(', ')}`)
  }
}

let warned = false

/** Validates every variable the verification-code flow needs. Logs names only, never values. */
export function getServerEnv(): ServerEnv {
  const value = (name: string) => {
    if (name === 'NEXT_PUBLIC_SUPABASE_URL') return supabaseConfig.url
    if (name === 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY') return supabaseConfig.publishableKey
    return process.env[name]?.trim() ?? ''
  }
  const missing: string[] = REQUIRED_SERVER_ENV.filter((name) => !value(name))
  if (value('OTP_HASH_SECRET') && value('OTP_HASH_SECRET').length < 32) missing.push('OTP_HASH_SECRET (must be 32+ characters)')

  if (missing.length) {
    const error = new ServerConfigError(missing)
    if (!warned) {
      warned = true
      console.error(`[config] ${error.message}. See .env.example.`)
    }
    throw error
  }

  return {
    supabaseUrl: value('NEXT_PUBLIC_SUPABASE_URL'),
    supabaseServiceRoleKey: value('SUPABASE_SERVICE_ROLE_KEY'),
    emailJs: {
      serviceId: value('EMAILJS_SERVICE_ID'),
      templateId: value('EMAILJS_TEMPLATE_ID'),
      publicKey: value('EMAILJS_PUBLIC_KEY'),
      privateKey: value('EMAILJS_PRIVATE_KEY'),
    },
    otpHashSecret: value('OTP_HASH_SECRET'),
  }
}
