'use client'

import { useState } from 'react'
import { Download, FileText } from 'lucide-react'
import { EmptyState } from '@/components/banking/ui'
import { ACCOUNT_LABEL, formatDate } from '@/lib/format'
import type { AccountKind, Statement } from '@/lib/types'

export function StatementsView({ statements }: { statements: Statement[] }) {
  const [account, setAccount] = useState<AccountKind>('checking')
  const visible = statements.filter((s) => s.accountKind === account)

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-foreground">Account</legend>
        <div className="inline-flex self-start rounded-full border border-border bg-secondary p-1">
          {(['checking', 'savings'] as const).map((kind) => (
            <label
              key={kind}
              className="cursor-pointer rounded-full px-4 py-2 text-sm font-semibold text-muted-foreground transition-colors has-[:checked]:bg-primary has-[:checked]:text-primary-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent"
            >
              <input
                type="radio"
                name="statement-account"
                value={kind}
                checked={account === kind}
                onChange={() => setAccount(kind)}
                className="sr-only"
              />
              {ACCOUNT_LABEL[kind]}
            </label>
          ))}
        </div>
      </fieldset>

      {visible.length === 0 ? (
        <EmptyState icon={FileText} title="No statements available.">
          Statements for your {ACCOUNT_LABEL[account]} will appear here once a statement period has
          activity to report.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
          {visible.map((s) => (
            <li key={s.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <FileText className="size-5 text-primary" aria-hidden="true" />
                <div>
                  <p className="font-medium text-foreground">
                    {formatDate(s.periodStart)} – {formatDate(s.periodEnd)}
                  </p>
                  <p className="text-xs text-muted-foreground"></p>
                </div>
              </div>
              {s.downloadUrl ? (
                <a
                  href={s.downloadUrl}
                  className="inline-flex items-center gap-2 self-start rounded-full border border-input px-4 py-2 text-sm font-semibold hover:bg-secondary sm:self-auto"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Download PDF
                </a>
              ) : (
                <span className="text-sm text-muted-foreground">Document not yet generated</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
