import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { CustomerDataError, getCustomerSession } from '@/lib/customer/session'
import type { AccountKind, AppNotification, Statement, Transaction, TransactionStatus } from '@/lib/types'

// Every reader returns [] in preview mode: no artificial activity is ever generated.

async function liveClient() {
  const session = await getCustomerSession()
  if (session.mode === 'preview') return null
  return createClient()
}

function fail(scope: string, error: { code?: string; message: string }): never {
  console.error(`[activity] ${scope} query failed:`, error.code, error.message)
  throw new CustomerDataError(`Unable to load ${scope}.`)
}

export async function listTransactions(kind?: AccountKind): Promise<Transaction[]> {
  const supabase = await liveClient()
  if (!supabase) return []
  let query = supabase
    .from('transactions')
    .select('id, posted_at, description, category, amount_cents, status, bank_accounts!inner(kind)')
    .order('posted_at', { ascending: false })
    .limit(500)
  if (kind) query = query.eq('bank_accounts.kind', kind)
  const { data, error } = await query
  if (error) fail('transactions', error)
  return (data ?? []).map((row) => {
    const account = row.bank_accounts as unknown as { kind: AccountKind }
    return {
      id: row.id as string,
      accountKind: account.kind,
      postedAt: row.posted_at as string,
      description: row.description as string,
      category: row.category as string,
      amountCents: Number(row.amount_cents),
      status: row.status as TransactionStatus,
    }
  })
}

export async function listStatements(): Promise<Statement[]> {
  const supabase = await liveClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('statements')
    .select('id, period_start, period_end, file_path, bank_accounts!inner(kind)')
    .order('period_end', { ascending: false })
  if (error) fail('statements', error)
  return (data ?? []).map((row) => ({
    id: row.id as string,
    accountKind: (row.bank_accounts as unknown as { kind: AccountKind }).kind,
    periodStart: row.period_start as string,
    periodEnd: row.period_end as string,
    // Download links are only offered once a genuine generated demo document exists.
    downloadUrl: row.file_path ? `/api/statements/${row.id}` : null,
  }))
}

export async function listNotifications(): Promise<AppNotification[]> {
  const supabase = await liveClient()
  if (!supabase) return []
  const { data, error } = await supabase
    .from('notifications')
    .select('id, title, message, created_at, read_at')
    .order('created_at', { ascending: false })
    .limit(200)
  if (error) fail('notifications', error)
  return (data ?? []).map((row) => ({
    id: row.id as string,
    title: row.title as string,
    message: row.message as string,
    createdAt: row.created_at as string,
    readAt: (row.read_at as string | null) ?? null,
  }))
}
