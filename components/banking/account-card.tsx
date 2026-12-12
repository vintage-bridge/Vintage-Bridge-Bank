import Link from 'next/link'
import { ArrowRight, CreditCard, PiggyBank } from 'lucide-react'
import { DemoBadge, StatusPill } from '@/components/banking/ui'
import { ACCOUNT_LABEL, formatCents } from '@/lib/format'
import type { BankAccount } from '@/lib/types'

const ICON = { checking: CreditCard, savings: PiggyBank } as const

export function AccountCard({ account }: { account: BankAccount }) {
  const Icon = ICON[account.kind]
  const headingId = `${account.kind}-card-heading`

  return (
    <article
      aria-labelledby={headingId}
      className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-ink p-6 text-ink-foreground shadow-lg shadow-primary/15 sm:p-7"
    >
      {/* Rivet line: the bridge's gilt cable, repeated across every account card. */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-7 top-[4.75rem] h-px bg-accent/35" />

      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full border border-accent/50 text-accent">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col">
            <h3 id={headingId} className="font-serif text-xl font-semibold">
              {ACCOUNT_LABEL[account.kind]}
            </h3>
            <p className="font-mono text-xs tracking-wider text-ink-foreground/70">
              <span className="sr-only">Account identifier </span>
              {account.identifier}
            </p>
          </div>
        </div>
        <DemoBadge />
      </div>

      <div className="flex flex-col gap-1 pt-2">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-foreground/65">Authentic balance</p>
        <p className="font-serif text-4xl font-semibold tabular-nums tracking-tight">
          {formatCents(account.balanceCents)}
          <span className="ml-2 align-middle font-sans text-sm font-semibold tracking-wider text-ink-foreground/65">
            {account.currency}
          </span>
        </p>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-ink-foreground/15 pt-5">
        <span className="flex items-center gap-2 text-sm">
          <span className="sr-only">Status:</span>
          <StatusPill status={account.status} surface="dark" />
        </span>
        <Link
          href={`/accounts/${account.kind}`}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink-foreground"
        >
          View details
          <span className="sr-only"> for {ACCOUNT_LABEL[account.kind]}</span>
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
