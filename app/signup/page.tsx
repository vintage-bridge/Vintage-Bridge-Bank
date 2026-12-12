import type { Metadata } from 'next'
import { AuthShell } from '@/components/auth/auth-shell'
import { SignupFlow } from '@/components/auth/signup-flow'

export const metadata: Metadata = {
  title: 'Open an account',
  description: 'Create a Vintage Bridge account with Checking and Savings, each starting at $0.00.',
}

export default function SignupPage() {
  return (
    <AuthShell
      aside={{
        title: 'Three short steps.',
        copy: 'Enter your details, confirm the 6-digit code we email you, and your Checking and Savings accounts open at $0.00. Your password is never stored on this device or sent by email.',
      }}
    >
      <SignupFlow />
    </AuthShell>
  )
}
