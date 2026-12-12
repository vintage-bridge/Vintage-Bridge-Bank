import { json, notConfigured } from '@/lib/api'
import { createClient } from '@/lib/supabase/server'
import { validateName } from '@/lib/validation'

export async function PATCH(request: Request) {
  const supabase = await createClient()
  if (!supabase) return notConfigured()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return json({ ok: false, message: 'Your session has ended. Please sign in again.' }, 401)

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  // Explicit allowlist: only names are writable here; email, ids, and balances are never accepted.
  const firstName = typeof body?.firstName === 'string' ? body.firstName.trim() : ''
  const lastName = typeof body?.lastName === 'string' ? body.lastName.trim() : ''
  const fieldErrors = {
    firstName: validateName(firstName, 'First name'),
    lastName: validateName(lastName, 'Last name'),
  }
  if (fieldErrors.firstName || fieldErrors.lastName) {
    return json({ ok: false, message: 'Please correct the highlighted fields.', fieldErrors }, 422)
  }

  const { error } = await supabase
    .from('customers')
    .update({ first_name: firstName, last_name: lastName, updated_at: new Date().toISOString() })
    .eq('id', user.id)
  if (error) {
    console.error('[profile] Update failed:', error.code, error.message)
    return json({ ok: false, message: 'We couldn’t save your changes. Please try again.' }, 500)
  }
  return json({ ok: true })
}
