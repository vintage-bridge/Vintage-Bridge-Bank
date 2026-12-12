'use client'

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, MailCheck } from 'lucide-react'
import { FormAlert, TextField } from '@/components/forms/field'
import { ActionButton } from '@/components/forms/submit-button'
import { AuthError, resendEmailCode, verifyEmailCode } from '@/lib/auth'
import { OTP_RESEND_COOLDOWN_SECONDS, type OtpPurpose } from '@/lib/otp'
import { VERIFICATION_CODE_LENGTH, validateVerificationCode } from '@/lib/validation'

interface OtpVerificationProps {
  email: string
  purpose: OtpPurpose
  intro: ReactNode
  submitLabel: string
  backLabel: string
  initialNotice?: string | null
  onVerified: () => void | Promise<void>
  onBack: () => void
  /** Called when the server says the attempt can't continue (e.g. the sign-in challenge expired). */
  onRestart?: (message: string) => void
}

export function OtpVerification({
  email,
  purpose,
  intro,
  submitLabel,
  backLabel,
  initialNotice = null,
  onVerified,
  onBack,
  onRestart,
}: OtpVerificationProps) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(initialNotice)
  const [checking, setChecking] = useState(false)
  const [sending, setSending] = useState(false)
  const [cooldown, setCooldown] = useState(OTP_RESEND_COOLDOWN_SECONDS)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (cooldown <= 0) return
    const id = window.setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => window.clearTimeout(id)
  }, [cooldown])

  const handleError = (err: unknown, fallback: string) => {
    if (err instanceof AuthError && err.code === 'no_challenge' && onRestart) return onRestart(err.message)
    setError(err instanceof AuthError ? err.message : fallback)
    inputRef.current?.focus()
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (checking) return
    setNotice(null)
    const problem = validateVerificationCode(code)
    if (problem) {
      setError(problem)
      inputRef.current?.focus()
      return
    }
    setChecking(true)
    try {
      await verifyEmailCode(email, code, purpose)
      await onVerified()
    } catch (err) {
      setCode('')
      handleError(err, 'We couldn’t check your code. Please try again.')
      setChecking(false)
    }
  }

  const resend = async () => {
    if (sending || cooldown > 0) return
    setError(null)
    setNotice(null)
    setSending(true)
    try {
      await resendEmailCode(email, purpose)
      setCode('')
      setNotice('A new code is on its way. Use the most recent email — earlier codes stop working.')
      setCooldown(OTP_RESEND_COOLDOWN_SECONDS)
      inputRef.current?.focus()
    } catch (err) {
      if (err instanceof AuthError && err.code === 'rate_limited') setCooldown(OTP_RESEND_COOLDOWN_SECONDS)
      handleError(err, 'We couldn’t send a new code. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start gap-4 rounded-2xl bg-secondary/70 p-5">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <MailCheck className="size-5" aria-hidden="true" />
        </span>
        <p className="text-sm leading-relaxed text-foreground">
          {intro} We sent it to <span className="break-all font-semibold">{email}</span>. Check your inbox and spam folder.
        </p>
      </div>

      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5">
        {notice && <FormAlert tone="success">{notice}</FormAlert>}
        <TextField
          ref={inputRef}
          id={`otp-${purpose}`}
          label="6-digit code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={VERIFICATION_CODE_LENGTH}
          autoFocus
          value={code}
          onChange={(e) => {
            setCode(e.target.value.replace(/\D/g, '').slice(0, VERIFICATION_CODE_LENGTH))
            if (error) setError(null)
          }}
          error={error}
          hint="Codes expire after a short time and work only once."
          className="h-14 text-center font-mono text-2xl tracking-[0.5em]"
          wrapperClassName="sm:max-w-xs"
        />

        <div className="text-sm" aria-live="polite">
          {cooldown > 0 ? (
            <span className="text-muted-foreground">You can request a new code in {cooldown}s</span>
          ) : (
            <button
              type="button"
              onClick={resend}
              disabled={sending}
              className="font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-60"
            >
              {sending ? 'Sending a new code…' : 'Send a new code'}
            </button>
          )}
        </div>

        <div className="mt-2 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <ActionButton variant="ghost" onClick={onBack} disabled={checking}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            {backLabel}
          </ActionButton>
          <ActionButton type="submit" loading={checking} loadingLabel="Checking…">
            {submitLabel}
          </ActionButton>
        </div>
      </form>
    </div>
  )
}
