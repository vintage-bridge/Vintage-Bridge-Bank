'use client'

import Link from 'next/link'
import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, KeyRound } from 'lucide-react'
import { FormAlert, TextField } from '@/components/forms/field'
import { ActionButton } from '@/components/forms/submit-button'
import { OtpVerification } from '@/components/auth/otp-verification'
import { AuthError, postJson } from '@/lib/auth'
import { isSupabaseConfigured } from '@/lib/config'
import { normalizeEmail, validateEmail } from '@/lib/validation'

export function ForgotPasswordForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [sent, setSent] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setFormError(null)
    const problem = validateEmail(email)
    setError(problem)
    if (problem) return emailRef.current?.focus()

    setSubmitting(true)
    try {
      await postJson('/api/auth/forgot-password', { email })
      setSent(true)
    } catch (err) {
      setFormError(err instanceof AuthError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-8 lg:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-ink">
        <KeyRound className="size-3.5" aria-hidden="true" />
        Password recovery
      </div>

      {sent ? (
        <>
          <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Check your email</h1>
          <div className="mt-6">
            <OtpVerification
              email={normalizeEmail(email)}
              purpose="recovery"
              intro="If an account exists for this address, you'll receive a 6-digit recovery code."
              submitLabel="Continue"
              backLabel="Use a different email"
              onVerified={() => {
                router.replace('/reset-password')
                router.refresh()
              }}
              onBack={() => setSent(false)}
            />
          </div>
        </>
      ) : (
        <>
          <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Forgot your password?</h1>
          <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
            Enter the email you registered with and we&apos;ll send you a 6-digit code to choose a new password.
          </p>

          {!isSupabaseConfigured && (
            <div className="mt-6">
              <FormAlert tone="info" title="Password recovery not connected">
                Supabase authentication isn&apos;t configured yet, so recovery codes can&apos;t be sent.
              </FormAlert>
            </div>
          )}

          <form noValidate onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
            {formError && <FormAlert>{formError}</FormAlert>}
            <TextField
              ref={emailRef}
              id="forgot-email"
              label="Email address"
              type="email"
              inputMode="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError(null)
              }}
              error={error}
            />
            <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/login" className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to sign in
              </Link>
              <ActionButton type="submit" loading={submitting} loadingLabel="Sending…">
                Send recovery code
              </ActionButton>
            </div>
          </form>
        </>
      )}
    </div>
  )
}
