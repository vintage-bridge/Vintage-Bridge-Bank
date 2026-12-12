'use client'

import Link from 'next/link'
import { useRef, useState, type FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowRight, Lock } from 'lucide-react'
import { FormAlert, PasswordField, TextField } from '@/components/forms/field'
import { ActionButton, linkButtonClass } from '@/components/forms/submit-button'
import { OtpVerification } from '@/components/auth/otp-verification'
import { useSession } from '@/hooks/use-session'
import { AuthError, requestSignInCode } from '@/lib/auth'
import { isSupabaseConfigured } from '@/lib/config'
import { normalizeEmail, validateEmail } from '@/lib/validation'

type Stage = 'credentials' | 'login_code' | 'signup_code'

function safeNext(value: string | null) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/dashboard'
}

export function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const { ready, account } = useSession()
  const [stage, setStage] = useState<Stage>('credentials')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(false)
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({})
  const [formError, setFormError] = useState<string | null>(
    params.get('error') === 'link' ? 'That email link is invalid or has expired. Please try again.' : null,
  )
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const emailRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)

  if (!ready) return <div className="h-96 animate-pulse rounded-3xl bg-card" aria-hidden="true" />

  if (account && stage === 'credentials') {
    return (
      <section className="flex flex-col items-start gap-5 rounded-3xl border border-border bg-card p-6 sm:p-10">
        <h1 className="text-balance font-serif text-3xl font-semibold tracking-tight">
          You&apos;re already signed in{account.firstName ? `, ${account.firstName}` : ''}.
        </h1>
        <Link href="/dashboard" className={linkButtonClass.primary}>
          Go to my dashboard
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    )
  }

  const backToCredentials = (message: string | null = null) => {
    setStage('credentials')
    setNotice(null)
    setFormError(message)
    requestAnimationFrame(() => passwordRef.current?.focus())
  }

  const goToAccount = () => {
    router.replace(safeNext(params.get('next')))
    router.refresh()
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setFormError(null)
    const next = { email: validateEmail(email), password: password ? null : 'Enter your password.' }
    setErrors(next)
    if (next.email) return emailRef.current?.focus()
    if (next.password) return passwordRef.current?.focus()

    setSubmitting(true)
    try {
      const result = await requestSignInCode(email, password, remember)
      setNotice(result.notice)
      setStage('login_code')
    } catch (err) {
      if (err instanceof AuthError && err.code === 'email_not_confirmed') {
        setNotice(err.message)
        setStage('signup_code')
      } else {
        setFormError(err instanceof AuthError ? err.message : 'Something went wrong. Please try again.')
        passwordRef.current?.focus()
      }
    } finally {
      setPassword('')
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-8 lg:max-w-none lg:p-10">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-ink">
        <Lock className="size-3.5" aria-hidden="true" />
        Online banking
      </div>

      {stage === 'credentials' ? (
        <>
          <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Sign in</h1>
          <p className="mt-2 text-muted-foreground">
            New to Vintage Bridge?{' '}
            <Link href="/signup" className="font-semibold text-primary underline-offset-4 hover:underline">
              Open an account
            </Link>
          </p>

          {!isSupabaseConfigured && (
            <div className="mt-6 flex flex-col gap-3">
              <FormAlert tone="info" title="Development preview: sign-in not connected">
                Authentication (Supabase) hasn&apos;t been configured, so no one can sign in yet. You can still explore the
                customer pages in a clearly labelled preview with empty data.
              </FormAlert>
              <Link href="/dashboard" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                Explore the preview dashboard
              </Link>
            </div>
          )}

          <form noValidate onSubmit={onSubmit} className="mt-8 flex flex-col gap-5">
            {formError && <FormAlert>{formError}</FormAlert>}
            <TextField
              ref={emailRef}
              id="login-email"
              label="Email address"
              type="email"
              autoComplete="username"
              inputMode="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (errors.email) setErrors((x) => ({ ...x, email: null }))
              }}
              error={errors.email}
            />
            <div className="flex flex-col gap-2">
              <PasswordField
                ref={passwordRef}
                id="login-password"
                label="Password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errors.password) setErrors((x) => ({ ...x, password: null }))
                }}
                error={errors.password}
              />
              <Link href="/forgot-password" className="self-end text-sm font-semibold text-primary underline-offset-4 hover:underline">
                Forgot password?
              </Link>
            </div>
            <label className="flex items-start gap-3 text-sm leading-relaxed">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="mt-0.5 size-4 shrink-0 rounded border-input accent-primary"
              />
              Keep me signed in for 30 days on this device
            </label>
            <ActionButton type="submit" loading={submitting} loadingLabel="Checking…" className="mt-2">
              Continue
            </ActionButton>
            <p className="text-sm leading-relaxed text-muted-foreground">
              For your security, we&apos;ll email you a 6-digit code after your password is checked.
            </p>
          </form>
        </>
      ) : (
        <>
          <h1 className="mt-4 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            {stage === 'login_code' ? 'Enter your sign-in code' : 'Verify your email'}
          </h1>
          <div className="mt-6">
            <OtpVerification
              key={stage}
              email={normalizeEmail(email)}
              purpose={stage === 'login_code' ? 'login' : 'signup'}
              intro={
                stage === 'login_code'
                  ? 'Your password was accepted. Enter the 6-digit sign-in code to finish signing in.'
                  : 'Your account isn’t verified yet. Enter the 6-digit code to verify your email and sign in.'
              }
              initialNotice={notice}
              submitLabel={stage === 'login_code' ? 'Sign in' : 'Verify and sign in'}
              backLabel="Back to sign in"
              onVerified={goToAccount}
              onBack={() => backToCredentials()}
              onRestart={backToCredentials}
            />
          </div>
        </>
      )}
    </div>
  )
}
