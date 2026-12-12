import type { Metadata } from 'next'
import { StatementsView } from '@/components/banking/statements-view'
import { DemoDisclaimer, PageHeader, Panel } from '@/components/banking/ui'
import { listStatements } from '@/lib/customer/activity'

export const metadata: Metadata = { title: 'Statements', robots: { index: false } }

export default async function StatementsPage() {
  const statements = await listStatements()

  return (
    <>
      <PageHeader
        back
        eyebrow="Documents"
        title="Statements"
        description="Statements here are real documents and are genuine bank-issued financial statements."
      />
      <Panel id="statements" title="Statement periods">
        <StatementsView statements={statements} />
      </Panel>
      <DemoDisclaimer />
    </>
  )
}
