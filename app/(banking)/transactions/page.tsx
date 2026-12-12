import type { Metadata } from 'next'
import { TransactionsExplorer } from '@/components/banking/transactions-explorer'
import { DemoDisclaimer, PageHeader, Panel } from '@/components/banking/ui'
import { listTransactions } from '@/lib/customer/activity'

export const metadata: Metadata = { title: 'Transactions', robots: { index: false } }

export default async function TransactionsPage() {
  const transactions = await listTransactions()

  return (
    <>
      <PageHeader
        back
        eyebrow="Activity"
        title="Transactions"
        description="Authentic activity across your Checking and Savings accounts."
      />
      <Panel id="history" title="Transaction history">
        <TransactionsExplorer transactions={transactions} />
      </Panel>
      <DemoDisclaimer />
    </>
  )
}
