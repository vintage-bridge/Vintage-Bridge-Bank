'use client'

import Link from 'next/link'
import { useRef, useState, type FormEvent } from 'react'
import { CheckCircle2, KeyRound } from 'lucide-react'
import { FormAlert, PasswordField } from '@/components/forms/field'
import { ActionButton, linkButtonClass } from '@/components/forms/submit-button'
import { PasswordStrength } from '@/components/forms/password-strength'
import { AuthError, postJson } from '@/lib/auth'
import { validateConfirmPassword, validatePassword } from '@/lib/validation'

export function ResetPasswordForm({ hasSession, configured }: { hasSession: boolean; configured: boolean }) {
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<{ password?: string | null; confirm?: string | null }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const passwordRef = useRef<HTMLInputElement>(null)
  const confirmRef = useRef<HTMLInputElement>(null)

  if (done) {
    return (
      <section role="status" className="flex flex-col items-start gap-5 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <CheckCircle2 className="size-10 text-success" aria-hidden="true" />
        <h1 className="text-balance font-serif text-3xl font-semibold tracking-tight">Your password has been updated</h1>
        <p className="leading-relaxed text-muted-foreground">Use your new password the next time you sign in.</p>
        <Link href="/dashboard" className={linkButtonClass.primary}>
          Go to my dashboard
        </Link>
      </section>
    )
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setFormError(null)
    const next = { password: validatePassword(password), confirm: validateConfirmPassword(password, confirm) }
    setErrors(next)
    if (next.password) return passwordRef.current?.focus()
    if (next.confirm) return confirmRef.current?.focus()

    setSubmitting(true)
    try {
      await postJson('/api/auth/update-password', { password, confirm })
      setPassword('')
      setConfirm('')
      setDone(true)
    } catch (err) {
      setFormError(err instanceof AuthError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const blocked = !configured || !hasSession

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-8 lg:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-ink">
        <KeyRound className="size-3.5" aria-hidden="true" />
        Password
      </div>
      <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Choose a new password</h1>

      {blocked && (
        <div className="mt-6 flex flex-col gap-3">
          <FormAlert tone="info" title={configured ? 'Reset link required' : 'Password reset not connected'}>
            {configured
              ? 'Open the reset link from your email, or sign in first, to change your password.'
              : 'Supabase authentication isn’t configured yet, so passwords can’t be changed.'}
          </FormAlert>
          {configured && (
            <Link href="/forgot-password" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
              Request a reset link
            </Link>
          )}
        </div>
      )}

      <form noValidate onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
        {formError && <FormAlert>{formError}</FormAlert>}
        <PasswordField
          ref={passwordRef}
          id="reset-password"
          label="New password"
          autoComplete="new-password"
          disabled={blocked}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            if (errors.password) setErrors((x) => ({ ...x, password: null }))
          }}
          error={errors.password}
        />
        <PasswordStrength password={password} />
        <PasswordField
          ref={confirmRef}
          id="reset-confirm"
          label="Confirm new password"
          autoComplete="new-password"
          disabled={blocked}
          value={confirm}
          onChange={(e) => {
            setConfirm(e.target.value)
            if (errors.confirm) setErrors((x) => ({ ...x, confirm: null }))
          }}
          error={errors.confirm}
        />
        <ActionButton type="submit" loading={submitting} loadingLabel="Updating…" disabled={blocked} className="sm:self-end">
          Update password
        </ActionButton>
      </form>
    </div>
  )
}
