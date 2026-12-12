import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import { PROFILE_PHOTO_BUCKET } from '@/lib/config'
import { createClient } from '@/lib/supabase/server'
import type { AccountKind, AccountStatus, BankAccount, CustomerSession } from '@/lib/types'

export class CustomerDataError extends Error {}

interface CustomerRow {
  first_name: string
  last_name: string
  email: string
  photo_path: string | null
  created_at: string
  bank_accounts: {
    id: string
    kind: AccountKind
    account_number: string
    balance_cents: number
    currency: string
    status: AccountStatus
    created_at: string
  }[]
}

const KIND_ORDER: AccountKind[] = ['checking', 'savings']

export function demoIdentifier(kind: AccountKind, accountNumber: string) {
  const prefix = kind === 'checking' ? 'Checking' : 'Savings'
  return `${prefix} •••• ${accountNumber.slice(-4)}`
}

/** Shown when Supabase is not configured. Clearly labelled in the UI; nothing is persisted. */
function previewSession(): CustomerSession {
  const account = (kind: AccountKind): BankAccount => ({
    id: `preview-${kind}`,
    kind,
    identifier: `DEMO-${kind === 'checking' ? 'CHK' : 'SAV'}-PREVIEW`,
    balanceCents: 0,
    currency: 'USD',
    status: 'active',
    openedAt: null,
  })
  return {
    mode: 'preview',
    profile: {
      id: 'preview',
      firstName: 'Guest',
      lastName: '',
      email: '',
      photoUrl: null,
      createdAt: null,
      emailConfirmedAt: null,
      lastSignInAt: null,
    },
    accounts: [account('checking'), account('savings')],
  }
}

async function signedPhotoUrl(supabase: SupabaseClient, user: User, path: string | null) {
  if (!path || !path.startsWith(`${user.id}/`)) return null
  const { data, error } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).createSignedUrl(path, 60 * 60)
  if (error) console.error('[customer] Could not sign profile photo URL:', error.message)
  return data?.signedUrl ?? null
}

/**
 * Loads the signed-in customer. Redirects to /login when Supabase is configured but no
 * user is signed in. Returns a labelled preview session when Supabase is not configured.
 */
export const getCustomerSession = cache(async (): Promise<CustomerSession> => {
  const supabase = await createClient()
  if (!supabase) return previewSession()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // RLS limits both tables to rows owned by auth.uid().
  const { data, error } = await supabase
    .from('customers')
    .select(
      'first_name, last_name, email, photo_path, created_at, bank_accounts(id, kind, account_number, balance_cents, currency, status, created_at)',
    )
    .eq('id', user.id)
    .maybeSingle<CustomerRow>()

  if (error) {
    console.error('[customer] Profile query failed:', error.code, error.message)
    throw new CustomerDataError('Unable to load account information.')
  }
  if (!data) {
    console.error('[customer] No customers row for user', user.id, '- has supabase/setup.sql been run?')
    throw new CustomerDataError('Your profile has not been set up yet.')
  }

  return {
    mode: 'live',
    profile: {
      id: user.id,
      firstName: data.first_name,
      lastName: data.last_name,
      email: data.email,
      photoUrl: await signedPhotoUrl(supabase, user, data.photo_path),
      createdAt: data.created_at,
      emailConfirmedAt: user.email_confirmed_at ?? null,
      lastSignInAt: user.last_sign_in_at ?? null,
    },
    accounts: [...data.bank_accounts]
      .sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))
      .map((a) => ({
        id: a.id,
        kind: a.kind,
        identifier: demoIdentifier(a.kind, a.account_number),
        balanceCents: Number(a.balance_cents),
        currency: 'USD',
        status: a.status,
        openedAt: a.created_at,
      })),
  }
})
