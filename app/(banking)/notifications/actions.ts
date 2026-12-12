'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export type ActionResult = { ok: true } | { ok: false; message: string }

const ID_RE = /^[0-9a-f-]{36}$/i

export async function markNotificationsRead(ids: string[] | 'all'): Promise<ActionResult> {
  const supabase = await createClient()
  if (!supabase) return { ok: false, message: 'Notifications are not connected yet.' }

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { ok: false, message: 'Your session has ended. Please sign in again.' }

  // RLS + the column grant restrict this to setting read_at on the customer's own rows.
  let query = supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('customer_id', user.id).is('read_at', null)
  if (ids !== 'all') {
    const valid = ids.filter((id) => ID_RE.test(id)).slice(0, 200)
    if (valid.length === 0) return { ok: false, message: 'Nothing to update.' }
    query = query.in('id', valid)
  }
  const { error } = await query
  if (error) {
    console.error('[notifications] Mark read failed:', error.code, error.message)
    return { ok: false, message: 'We couldn’t update your notifications. Please try again.' }
  }
  revalidatePath('/notifications')
  revalidatePath('/dashboard')
  return { ok: true }
}
