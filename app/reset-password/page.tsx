import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = {
  title: 'Reset password',
  robots: { index: false },
}

export const dynamic = 'force-dynamic'

export default async function ResetPasswordPage() {
  const supabase = await createClient()
  const user = supabase ? (await supabase.auth.getUser()).data.user : null

  return (
    <AuthShell
      aside={{
        title: 'A fresh key for the gate.',
        copy: 'Choose a password you don’t use anywhere else. Changing it here signs you in with the new password from now on.',
      }}
    >
      <ResetPasswordForm configured={Boolean(supabase)} hasSession={Boolean(user)} />
    </AuthShell>
  )
}
