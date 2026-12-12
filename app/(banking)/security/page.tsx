import type { Metadata } from 'next'
import Link from 'next/link'
import { CheckCircle2, CircleAlert, KeyRound, Laptop, MailWarning, ShieldCheck } from 'lucide-react'
import { SignOutButton } from '@/components/banking/sign-out-button'
import { PageHeader, Panel } from '@/components/banking/ui'
import { getCustomerSession } from '@/lib/customer/session'
import { formatDateTime } from '@/lib/format'

export const metadata: Metadata = { title: 'Security', robots: { index: false } }

const GUIDANCE = [
  'Use a unique password of at least 10 characters that you don’t use anywhere else.',
  'Vintage Bridge will never ask for your password, verification codes, or PINs by email, text, or phone.',
  'Only choose “Keep me signed in” on a personal device, and sign out on shared computers.',
]

function Row({ icon: Icon, title, children, action }: { icon: typeof KeyRound; title: string; children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold text-foreground">{title}</h3>
          <div className="text-sm leading-relaxed text-muted-foreground">{children}</div>
        </div>
      </div>
      {action && <div className="shrink-0 sm:ml-4">{action}</div>}
    </div>
  )
}

export default async function SecurityPage() {
  const { profile, mode } = await getCustomerSession()
  const live = mode === 'live'
  const verified = live && Boolean(profile.emailConfirmedAt)

  return (
    <>
      <PageHeader back eyebrow="Security" title="Security settings" description="Manage how you sign in and review your session." />

      <Panel id="sign-in" title="Sign-in and verification">
        <div className="divide-y divide-border">
          <Row
            icon={KeyRound}
            title="Password"
            action={
              live ? (
                <Link href="/reset-password" className="inline-flex h-11 items-center rounded-full border border-input px-5 text-sm font-semibold hover:bg-secondary">
                  Change password
                </Link>
              ) : undefined
            }
          >
            {live
              ? 'Your password is stored securely by the authentication provider and is never shown here.'
              : 'Password management becomes available once Supabase authentication is connected.'}
          </Row>
          <Row icon={verified ? CheckCircle2 : live ? MailWarning : CircleAlert} title="Email verification">
            {!live ? (
              'Unavailable: authentication is not connected, so verification status cannot be checked.'
            ) : verified ? (
              <>
                <span className="font-semibold text-success">Verified</span> by the authentication provider on{' '}
                {formatDateTime(profile.emailConfirmedAt)}.
              </>
            ) : (
              <>
                <span className="font-semibold text-destructive">Not yet confirmed.</span> Open the confirmation link sent to your
                email. The 6-digit code checked during registration.
              </>
            )}
          </Row>
        </div>
      </Panel>

      <Panel id="session" title="Active session">
        <div className="divide-y divide-border">
          <Row icon={Laptop} title="This device" action={live ? <SignOutButton tone="light" /> : undefined}>
            {live ? <>Signed in. Last sign-in: {formatDateTime(profile.lastSignInAt)}.</> : 'No active session. You are viewing the development preview.'}
          </Row>
        </div>
      </Panel>

      <Panel id="guidance" title="Security guidance">
        <ul className="flex flex-col gap-3">
          {GUIDANCE.map((tip) => (
            <li key={tip} className="flex gap-3 text-sm leading-relaxed text-foreground">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-gold-ink" aria-hidden="true" />
              {tip}
            </li>
          ))}
        </ul>
      </Panel>
    </>
  )
}
