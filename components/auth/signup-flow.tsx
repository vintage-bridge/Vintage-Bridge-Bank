'use client'

import Link from 'next/link'
import { useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { mutate } from 'swr'
import { ArrowRight, Check, Info } from 'lucide-react'
import { FormAlert, PasswordField, TextField } from '@/components/forms/field'
import { ActionButton, linkButtonClass } from '@/components/forms/submit-button'
import { PasswordStrength } from '@/components/forms/password-strength'
import { ProfilePhotoField } from '@/components/auth/profile-photo-field'
import { OtpVerification } from '@/components/auth/otp-verification'
import { SESSION_ENDPOINT } from '@/lib/auth'
import { isSupabaseConfigured } from '@/lib/config'
import type { RegistrationField, RegistrationResponse } from '@/lib/registration'
import {
  normalizeEmail,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validatePassword,
  validateProfilePhoto,
} from '@/lib/validation'
import { cn } from '@/lib/utils'

type Stage = 'details' | 'verify' | 'finishing' | 'not_configured'
type Errors = Partial<Record<RegistrationField, string | null>>

const STEPS = ['Your details', 'Verify email', 'Finish'] as const
const FIELD_ORDER: RegistrationField[] = ['firstName', 'lastName', 'email', 'photo', 'password', 'confirm']

export function SignupFlow() {
  const router = useRouter()
  const [stage, setStage] = useState<Stage>('details')
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '' })
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [photo, setPhoto] = useState<File | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<{ title: string; message: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const email = normalizeEmail(form.email)
  const stepIndex = stage === 'details' ? 0 : stage === 'verify' ? 1 : 2

  const update = (key: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors((e) => ({ ...e, [key]: null }))
  }

  const focusFirst = (result: Errors) => {
    const key = FIELD_ORDER.find((k) => result[k])
    if (!key) return false
    requestAnimationFrame(() => {
      const selector = key === 'photo' ? '#signup-photo-button' : `#signup-${key}`
      formRef.current?.querySelector<HTMLElement>(selector)?.focus()
    })
    return true
  }

  const finish = async () => {
    setStage('finishing')
    if (photo) {
      const body = new FormData()
      body.append('photo', photo, photo.name)
      const res = await fetch('/api/profile/photo', { method: 'POST', body }).catch(() => null)
      if (!res?.ok) console.error('[signup] Profile photo upload failed; it can be added from the Profile page.')
    }
    await mutate(SESSION_ENDPOINT)
    router.replace('/dashboard')
    router.refresh()
  }

  const onSubmitDetails = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setFormError(null)
    const result: Errors = {
      firstName: validateName(form.firstName, 'First name'),
      lastName: validateName(form.lastName, 'Last name'),
      email: validateEmail(form.email),
      photo: validateProfilePhoto(photo),
      password: validatePassword(password, { email, firstName: form.firstName }),
      confirm: validateConfirmPassword(password, confirm),
    }
    setErrors(result)
    if (focusFirst(result)) return

    setSubmitting(true)
    const body = new FormData()
    body.append('firstName', form.firstName.trim())
    body.append('lastName', form.lastName.trim())
    body.append('email', email)
    body.append('password', password)
    body.append('confirm', confirm)
    if (photo) body.append('photo', photo, photo.name)

    try {
      const res = await fetch('/api/register', { method: 'POST', body })
      const data = (await res.json().catch(() => null)) as RegistrationResponse | null
      if (data?.ok) {
        setPassword('')
        setConfirm('')
        setStage('verify')
        return
      }
      if (data?.code === 'not_configured') {
        setStage('not_configured')
        return
      }
      if (data?.fieldErrors) {
        setErrors((prev) => ({ ...prev, ...data.fieldErrors }))
        focusFirst(data.fieldErrors)
      }
      setFormError({
        title: data?.code === 'email_failed' ? 'Verification email not sent' : 'We couldn’t create your account',
        message: data?.message ?? 'We could not reach our servers. Check your connection and try again.',
      })
    } catch {
      setFormError({ title: 'Connection problem', message: 'We could not reach our servers. Check your connection and try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-8 lg:p-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-ink">Open a demo account</p>

      <ol className="mt-5 grid grid-cols-3 gap-2" aria-label="Registration progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-col gap-2" aria-current={i === stepIndex ? 'step' : undefined}>
            <span className={cn('h-1.5 rounded-full transition-colors', i <= stepIndex ? 'bg-accent' : 'bg-secondary')} />
            <span className={cn('text-xs font-medium', i === stepIndex ? 'text-foreground' : 'text-muted-foreground')}>
              {i < stepIndex && <Check className="mr-1 inline size-3 text-success" aria-hidden="true" />}
              {label}
              <span className="sr-only">{i < stepIndex ? ' (complete)' : i === stepIndex ? ' (current)' : ''}</span>
            </span>
          </li>
        ))}
      </ol>

      {stage === 'details' && (
        <>
          <h1 className="mt-8 text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Create your account</h1>
          <p className="mt-2 text-pretty leading-relaxed text-muted-foreground">
            We&apos;ll email you a 6-digit code to confirm your address. Never enter real card numbers, bank passwords, or
            government ID numbers here.
          </p>

          {!isSupabaseConfigured && (
            <div className="mt-6">
              <FormAlert tone="info" title="Setup still required">
                Supabase isn&apos;t connected yet, so no account can be created and no codes can be sent. See the README for
                setup steps.
              </FormAlert>
            </div>
          )}

          <form ref={formRef} noValidate onSubmit={onSubmitDetails} className="mt-8 flex flex-col gap-5">
            {formError && <FormAlert title={formError.title}>{formError.message}</FormAlert>}
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField id="signup-firstName" label="First name" autoComplete="given-name" maxLength={50} value={form.firstName} onChange={(e) => update('firstName', e.target.value)} error={errors.firstName} />
              <TextField id="signup-lastName" label="Last name" autoComplete="family-name" maxLength={50} value={form.lastName} onChange={(e) => update('lastName', e.target.value)} error={errors.lastName} />
            </div>
            <TextField id="signup-email" label="Email address" type="email" inputMode="email" autoComplete="email" maxLength={254} value={form.email} onChange={(e) => update('email', e.target.value)} error={errors.email} />
            <ProfilePhotoField
              id="signup-photo"
              file={photo}
              error={errors.photo}
              onChange={setPhoto}
              onError={(message) => setErrors((x) => ({ ...x, photo: message }))}
            />
            <PasswordField
              id="signup-password"
              label="Password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                if (errors.password) setErrors((x) => ({ ...x, password: null }))
              }}
              error={errors.password}
            />
            <PasswordStrength password={password} />
            <PasswordField
              id="signup-confirm"
              label="Confirm password"
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value)
                if (errors.confirm) setErrors((x) => ({ ...x, confirm: null }))
              }}
              error={errors.confirm}
            />

            <div className="mt-2 flex flex-col-reverse gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-muted-foreground">
                Already registered?{' '}
                <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
                  Sign in
                </Link>
              </p>
              <ActionButton type="submit" loading={submitting} loadingLabel="Creating account…">
                Continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </ActionButton>
            </div>
          </form>
        </>
      )}

      {stage === 'verify' && (
        <>
          <h1 className="mt-8 text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Check your email</h1>
          <div className="mt-6">
            <OtpVerification
              email={email}
              purpose="signup"
              intro="Enter the 6-digit code to verify your email and open your account. If this email already has an account, no code is sent — sign in or reset your password instead."
              submitLabel="Verify and continue"
              backLabel="Use a different email"
              onVerified={finish}
              onBack={() => setStage('details')}
            />
          </div>
        </>
      )}

      {stage === 'finishing' && (
        <div className="mt-8 flex flex-col gap-3" role="status" aria-live="polite">
          <h1 className="font-serif text-3xl font-semibold tracking-tight">Opening your dashboard…</h1>
          <p className="text-muted-foreground">Your email is verified. This usually takes a few seconds.</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-secondary">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-accent" />
          </div>
        </div>
      )}

      {stage === 'not_configured' && (
        <div className="mt-8 flex flex-col items-start gap-5" role="status">
          <span className="flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
            <Info className="size-6" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-2">
            <h1 className="text-balance font-serif text-3xl font-semibold tracking-tight">No account was created</h1>
            <p className="text-pretty leading-relaxed text-muted-foreground">
              Supabase isn&apos;t connected to this project yet, so nothing was saved and no code was sent. Until it&apos;s
              configured you can explore the customer pages in preview mode.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/dashboard" className={linkButtonClass.primary}>
              Explore preview dashboard
            </Link>
            <button type="button" onClick={() => setStage('details')} className={linkButtonClass.outline}>
              Back to my details
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
