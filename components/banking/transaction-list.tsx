import { ACCOUNT_LABEL, formatCents, formatDate } from '@/lib/format'
import type { Transaction } from '@/lib/types'
import { StatusPill } from '@/components/banking/ui'
import { cn } from '@/lib/utils'

export function TransactionList({ transactions, showAccount = true }: { transactions: Transaction[]; showAccount?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <table className="w-full text-left text-sm">
        <thead className="hidden bg-secondary text-xs font-semibold uppercase tracking-[0.1em] text-muted-foreground md:table-header-group">
          <tr>
            <th scope="col" className="px-4 py-3">Date</th>
            <th scope="col" className="px-4 py-3">Description</th>
            <th scope="col" className="px-4 py-3">Category</th>
            <th scope="col" className="px-4 py-3">Status</th>
            <th scope="col" className="px-4 py-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {transactions.map((t) => (
            <tr key={t.id} className="flex flex-col gap-1 p-4 md:table-row md:p-0">
              <td className="text-xs text-muted-foreground md:px-4 md:py-3 md:text-sm">{formatDate(t.postedAt)}</td>
              <td className="font-medium text-foreground md:px-4 md:py-3">
                {t.description}
                {showAccount && <span className="block text-xs font-normal text-muted-foreground">{ACCOUNT_LABEL[t.accountKind]}</span>}
              </td>
              <td className="text-muted-foreground md:px-4 md:py-3">{t.category}</td>
              <td className="md:px-4 md:py-3">
                <StatusPill status={t.status} />
              </td>
              <td
                className={cn(
                  'font-semibold tabular-nums md:px-4 md:py-3 md:text-right',
                  t.amountCents < 0 ? 'text-foreground' : 'text-success',
                )}
              >
                {t.amountCents > 0 ? '+' : ''}
                {formatCents(t.amountCents)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
