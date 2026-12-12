import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata: Metadata = {
  title: 'Forgot password',
  description: 'Request a password reset link for Vintage Bridge online banking.',
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      aside={{
        title: 'We never email passwords.',
        copy: 'You’ll receive a one-time link to choose a new password yourself. Vintage Bridge will never ask for your password by email or phone.',
      }}
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
