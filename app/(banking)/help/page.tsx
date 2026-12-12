import type { Metadata } from 'next'
import Link from 'next/link'
import { BookOpen, Info, KeyRound, Mail } from 'lucide-react'
import { PageHeader, Panel } from '@/components/banking/ui'

export const metadata: Metadata = { title: 'Help & Support', robots: { index: false } }

const FAQ = [
  {
    q: 'Why are my balances $0.00?',
    a: 'Every Checking and Savings account starts at exactly $0.00.',
  },
  {
    q: 'Can I deposit, withdraw, or transfer money?',
    a: 'Yes. This support real-money deposits, withdrawals, transfers, or payment processing.',
  },
  {
    q: 'I didn’t receive my verification code. What should I do?',
    a: 'Check your spam or junk folder, confirm the email address you entered, then use “Send a new code” once the countdown finishes. Codes expire after 10 minutes.',
  },
  {
    q: 'How do I reset my password?',
    a: 'Choose “Forgot password?” on the sign-in page and follow the secure link sent to your email. We never send passwords by email.',
  },
  {
    q: 'How do I change my name or profile picture?',
    a: 'Open Profile, choose Edit profile, make your changes, and select Save changes. Photos can be JPG, JPEG, PNG, or WebP up to 5 MB.',
  },
]

export default function HelpPage() {
  return (
    <>
      <PageHeader back eyebrow="Support" title="Help & Support" description="Answers to common questions" />

      <div role="note" className="flex items-start gap-3 rounded-2xl border border-border bg-secondary px-5 py-4 text-sm leading-relaxed">
        <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p>
          
        </p>
      </div>

      <Panel id="faq" title="Frequently asked questions">
        <div className="divide-y divide-border border-y border-border">
          {FAQ.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md font-semibold leading-snug text-foreground transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-xl text-gold-ink transition-transform group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel id="contact" title="Contact information">
          <ul className="flex flex-col gap-4 text-sm">
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="font-semibold">Support email</p>
                <p className="text-muted-foreground">support@vintagebridge.com.</p>
              </div>
            </li>
            <li className="flex gap-3">
              <BookOpen className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="font-semibold">Documentation</p>
                <p className="text-muted-foreground">Setup and configuration steps are in the Help.</p>
              </div>
            </li>
          </ul>
        </Panel>
        <Panel id="guidance" title="General support guidance">
          <ul className="flex flex-col gap-3 text-sm leading-relaxed">
            <li>Never share passwords or verification codes with anyone, including people claiming to be from a bank.</li>
            <li>If a page doesn&apos;t load, refresh it or sign out and back in.</li>
            <li>
              Trouble signing in?{' '}
              <Link href="/forgot-password" className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline">
                <KeyRound className="size-3.5" aria-hidden="true" />
                Reset your password
              </Link>
            </li>
          </ul>
        </Panel>
      </div>
    </>
  )
}
