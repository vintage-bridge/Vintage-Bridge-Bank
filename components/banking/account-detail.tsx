import { notFound } from 'next/navigation'
import { ArrowLeftRight, CreditCard, History, PiggyBank } from 'lucide-react'
import { TransactionList } from '@/components/banking/transaction-list'
import { DefinitionList, DemoBadge, DemoDisclaimer, EmptyState, PageHeader, Panel, StatusPill } from '@/components/banking/ui'
import { listTransactions } from '@/lib/customer/activity'
import { getCustomerSession } from '@/lib/customer/session'
import { ACCOUNT_LABEL, formatCents, formatDate } from '@/lib/format'
import type { AccountKind } from '@/lib/types'

const COPY = {
  checking: { icon: CreditCard, blurb: 'Your everyday account for spending activity.' },
  savings: { icon: PiggyBank, blurb: 'Your account for savings activity.' },
} as const

export async function AccountDetail({ kind }: { kind: AccountKind }) {
  const [{ accounts, mode }, transactions] = await Promise.all([getCustomerSession(), listTransactions(kind)])
  const account = accounts.find((a) => a.kind === kind)
  if (!account) notFound()
  const { icon: Icon, blurb } = COPY[kind]

  return (
    <>
      <PageHeader back eyebrow="Account" title={ACCOUNT_LABEL[kind]} description={blurb} />

      <section
        aria-label="Balance"
        className="relative flex flex-col gap-6 overflow-hidden rounded-3xl bg-ink p-6 text-ink-foreground shadow-lg shadow-primary/15 sm:flex-row sm:items-end sm:justify-between sm:p-8"
      >
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="flex size-11 items-center justify-center rounded-full border border-accent/50 text-accent">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <p className="font-mono text-sm tracking-wider text-ink-foreground/75">{account.identifier}</p>
            <DemoBadge />
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-ink-foreground/65">Current balance</p>
            <p className="font-serif text-5xl font-semibold tabular-nums tracking-tight">
              {formatCents(account.balanceCents)}
              <span className="ml-2 align-middle font-sans text-base font-semibold tracking-wider text-ink-foreground/65">USD</span>
            </p>
          </div>
        </div>
        <StatusPill status={account.status} surface="dark" />
      </section>

      <Panel id="account-info" title="Account information">
        <DefinitionList
          items={[
            { label: 'Account type', value: kind === 'checking' ? 'Checking' : 'Savings' },
            { label: 'Identifier', value: <span className="font-mono">{account.identifier}</span> },
            { label: 'Currency', value: 'USD (simulated)' },
            { label: 'Status', value: <StatusPill status={account.status} /> },
            { label: 'Opened', value: mode === 'preview' ? 'Not available in preview' : formatDate(account.openedAt) },
            { label: 'Real monetary value', value: '' },
          ]}
        />
      </Panel>

      <div className="grid gap-4 xl:grid-cols-[1fr_1.6fr]">
        <Panel id="recent" title="Recent activity">
          {transactions.length === 0 ? (
            <EmptyState icon={History} title="No recent activity." />
          ) : (
            <TransactionList transactions={transactions.slice(0, 3)} showAccount={false} />
          )}
        </Panel>
        <Panel id="history" title="Transaction history">
          {transactions.length === 0 ? (
            <EmptyState icon={ArrowLeftRight} title="No transactions yet. Your activity will appear here once available." />
          ) : (
            <TransactionList transactions={transactions} showAccount={false} />
          )}
        </Panel>
      </div>

      <DemoDisclaimer />
    </>
  )
}
