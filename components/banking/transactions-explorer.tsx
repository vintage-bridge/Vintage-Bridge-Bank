'use client'

import { useMemo, useState } from 'react'
import { ArrowLeftRight, Search, SearchX } from 'lucide-react'
import { EmptyState } from '@/components/banking/ui'
import { TransactionList } from '@/components/banking/transaction-list'
import type { AccountKind, Transaction, TransactionStatus } from '@/lib/types'

const selectClass =
  'h-11 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/20 disabled:opacity-60'

export function TransactionsExplorer({ transactions }: { transactions: Transaction[] }) {
  const [query, setQuery] = useState('')
  const [account, setAccount] = useState<AccountKind | 'all'>('all')
  const [status, setStatus] = useState<TransactionStatus | 'all'>('all')
  const [category, setCategory] = useState('all')

  const categories = useMemo(() => [...new Set(transactions.map((t) => t.category))].sort(), [transactions])
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return transactions.filter(
      (t) =>
        (account === 'all' || t.accountKind === account) &&
        (status === 'all' || t.status === status) &&
        (category === 'all' || t.category === category) &&
        (!q || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)),
    )
  }, [transactions, query, account, status, category])

  const empty = transactions.length === 0

  return (
    <div className="flex flex-col gap-5">
      <div role="search" className="grid gap-3 md:grid-cols-[1fr_repeat(3,minmax(0,11rem))]">
        <label className="relative">
          <span className="sr-only">Search transactions</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            placeholder="Search description or category"
            value={query}
            disabled={empty}
            onChange={(e) => setQuery(e.target.value)}
            className={`${selectClass} pl-9`}
          />
        </label>
        <label>
          <span className="sr-only">Filter by account</span>
          <select value={account} disabled={empty} onChange={(e) => setAccount(e.target.value as AccountKind | 'all')} className={selectClass}>
            <option value="all">All accounts</option>
            <option value="checking">Checking</option>
            <option value="savings">Savings</option>
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by category</span>
          <select value={category} disabled={empty} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
            <option value="all">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Filter by status</span>
          <select value={status} disabled={empty} onChange={(e) => setStatus(e.target.value as TransactionStatus | 'all')} className={selectClass}>
            <option value="all">All statuses</option>
            <option value="posted">Posted</option>
            <option value="pending">Pending</option>
            <option value="declined">Declined</option>
          </select>
        </label>
      </div>

      <p className="sr-only" aria-live="polite">
        {empty ? 'No transactions yet.' : `${filtered.length} of ${transactions.length} transactions shown.`}
      </p>

      {empty ? (
        <EmptyState icon={ArrowLeftRight} title="No transactions yet. Your activity will appear here once available." />
      ) : filtered.length === 0 ? (
        <EmptyState icon={SearchX} title="No transactions match your filters.">
          Try a different search term or clear the filters.
        </EmptyState>
      ) : (
        <TransactionList transactions={filtered} />
      )}
    </div>
  )
}
