import type { Metadata } from 'next'
import { Suspense } from 'react'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to Vintage Bridge online banking .',
}

export default function LoginPage() {
  return (
    <AuthShell
      aside={{
        title: 'Your money, steady as the span.',
        copy: 'Sessions are managed securely by the authentication provider. Choose “Keep me signed in” only on a personal device.',
      }}
    >
      <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-card" aria-hidden="true" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  )
}
