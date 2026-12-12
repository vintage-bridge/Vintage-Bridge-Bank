import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeftRight, ArrowRight, Bell, FileText, ShieldCheck, UserRound } from 'lucide-react'
import { AccountCard } from '@/components/banking/account-card'
import { Avatar } from '@/components/banking/avatar'
import { TransactionList } from '@/components/banking/transaction-list'
import { DemoDisclaimer, EmptyState, Panel } from '@/components/banking/ui'
import { WelcomeBanner } from '@/components/banking/welcome-banner'
import { listNotifications, listTransactions } from '@/lib/customer/activity'
import { getCustomerSession } from '@/lib/customer/session'
import { formatCents, formatDateTime } from '@/lib/format'

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your Vintage Bridge accounts at a glance.',
  robots: { index: false },
}

const QUICK_LINKS = [
  { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { href: '/statements', label: 'Statements', icon: FileText },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/security', label: 'Security', icon: ShieldCheck },
]

const viewAll = (href: string) => (
  <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline">
    View all
    <ArrowRight className="size-4" aria-hidden="true" />
  </Link>
)

export default async function DashboardPage() {
  const [{ profile, accounts }, transactions, notifications] = await Promise.all([
    getCustomerSession(),
    listTransactions(),
    listNotifications(),
  ])
  const unread = notifications.filter((n) => !n.readAt)
  const total = accounts.reduce((sum, a) => sum + a.balanceCents, 0)

  return (
    <>
      <WelcomeBanner firstName={profile.firstName} lastName={profile.lastName} photoUrl={profile.photoUrl} />

      <section aria-labelledby="accounts-heading" className="flex flex-col gap-4">
        <h2 id="accounts-heading" className="sr-only">
          Your accounts
        </h2>
        <div className="grid gap-4 md:grid-cols-2">
          {accounts.map((account) => (
            <AccountCard key={account.id} account={account} />
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
        <Panel id="overview" title="Account overview">
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Total balance</dt>
              <dd className="font-serif text-2xl font-semibold tabular-nums">{formatCents(total)}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Open accounts</dt>
              <dd className="font-serif text-2xl font-semibold">{accounts.length}</dd>
            </div>
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Currency</dt>
              <dd className="font-serif text-2xl font-semibold">USD</dd>
            </div>
          </dl>
          <nav aria-label="Quick navigation" className="border-t border-border pt-5">
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="flex flex-col items-center gap-2 rounded-2xl border border-border p-4 text-center text-sm font-semibold transition-colors hover:border-accent hover:bg-secondary"
                  >
                    <Icon className="size-5 text-primary" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Panel>

        <Panel id="profile-shortcut" title="Your profile">
          <div className="flex items-center gap-4">
            <Avatar photoUrl={profile.photoUrl} name={`${profile.firstName} ${profile.lastName}`.trim()} className="size-16 border-2" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">{`${profile.firstName} ${profile.lastName}`.trim()}</p>
              <p className="text-sm text-muted-foreground">Update your name and profile picture.</p>
            </div>
          </div>
          <Link
            href="/profile"
            className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-full border border-input px-5 text-sm font-semibold hover:bg-secondary"
          >
            <UserRound className="size-4" aria-hidden="true" />
            Manage profile
          </Link>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel id="activity" title="Recent activity" action={transactions.length > 0 ? viewAll('/transactions') : undefined}>
          {transactions.length === 0 ? (
            <EmptyState icon={ArrowLeftRight} title="No transactions yet. Your activity will appear here once available." />
          ) : (
            <TransactionList transactions={transactions.slice(0, 5)} />
          )}
        </Panel>
        <Panel id="notifications" title="Notifications" action={notifications.length > 0 ? viewAll('/notifications') : undefined}>
          {unread.length === 0 ? (
            <EmptyState icon={Bell} title="No new notifications. You're all caught up!" />
          ) : (
            <ul className="divide-y divide-border">
              {unread.slice(0, 4).map((n) => (
                <li key={n.id} className="flex flex-col gap-0.5 py-3">
                  <p className="font-semibold text-foreground">{n.title}</p>
                  <time dateTime={n.createdAt} className="text-xs text-muted-foreground">
                    {formatDateTime(n.createdAt)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <DemoDisclaimer />
    </>
  )
}
