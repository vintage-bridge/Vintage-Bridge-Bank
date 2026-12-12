import { json, notConfigured } from '@/lib/api'
import { createClient } from '@/lib/supabase/server'
import { validateConfirmPassword, validatePassword } from '@/lib/validation'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { password?: unknown; confirm?: unknown } | null
  const password = typeof body?.password === 'string' ? body.password : ''
  const confirm = typeof body?.confirm === 'string' ? body.confirm : ''

  const supabase = await createClient()
  if (!supabase) return notConfigured()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) {
    return json({ ok: false, code: 'no_session', message: 'Your reset link has expired. Request a new one to continue.' }, 401)
  }

  const problem =
    validatePassword(password, { email: user.email, firstName: user.user_metadata?.first_name as string | undefined }) ??
    validateConfirmPassword(password, confirm)
  if (problem) return json({ ok: false, message: problem }, 422)

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    if (error.code === 'same_password') return json({ ok: false, message: 'Choose a password you haven’t used before.' }, 422)
    if (error.code === 'weak_password') return json({ ok: false, message: 'Please choose a stronger password.' }, 422)
    if (error.code === 'reauthentication_needed') {
      return json({ ok: false, message: 'For your security, sign in again or use a fresh reset link first.' }, 401)
    }
    console.error('[update-password] updateUser failed:', error.code, error.status)
    return json({ ok: false, message: 'We could not update your password. Please try again.' }, 500)
  }

  return json({ ok: true })
}
