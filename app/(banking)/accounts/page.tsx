import type { Metadata } from 'next'
import { Wallet } from 'lucide-react'
import { AccountCard } from '@/components/banking/account-card'
import { DemoDisclaimer, EmptyState, PageHeader, Panel } from '@/components/banking/ui'
import { getCustomerSession } from '@/lib/customer/session'
import { ACCOUNT_LABEL, formatCents } from '@/lib/format'

export const metadata: Metadata = { title: 'Accounts', robots: { index: false } }

export default async function AccountsPage() {
  const { accounts } = await getCustomerSession()

  return (
    <>
      <PageHeader back eyebrow="Accounts" title="Your accounts" description="" />

      {accounts.length === 0 ? (
        <EmptyState icon={Wallet} title="No accounts found.">
          Your Checking and Savings accounts are created automatically when you register.
        </EmptyState>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {accounts.map((a) => (
              <AccountCard key={a.id} account={a} />
            ))}
          </div>
          <Panel id="summary" title="Summary">
            <div className="overflow-hidden rounded-2xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-secondary text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3">Account</th>
                    <th scope="col" className="hidden px-4 py-3 sm:table-cell">Identifier</th>
                    <th scope="col" className="px-4 py-3 text-right">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {accounts.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3 font-medium">{ACCOUNT_LABEL[a.kind]}</td>
                      <td className="hidden px-4 py-3 font-mono text-muted-foreground sm:table-cell">{a.identifier}</td>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatCents(a.balanceCents)} USD</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </>
      )}

      <DemoDisclaimer />
    </>
  )
}
