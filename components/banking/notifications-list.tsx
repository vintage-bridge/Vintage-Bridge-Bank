'use client'

import { useOptimistic, useState, useTransition } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { FormAlert } from '@/components/forms/field'
import { EmptyState } from '@/components/banking/ui'
import { markNotificationsRead } from '@/app/(banking)/notifications/actions'
import { formatDateTime } from '@/lib/format'
import type { AppNotification } from '@/lib/types'
import { cn } from '@/lib/utils'

export function NotificationsList({ notifications }: { notifications: AppNotification[] }) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [items, markOptimistic] = useOptimistic(notifications, (state, ids: string[] | 'all') =>
    state.map((n) => (ids === 'all' || ids.includes(n.id) ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n)),
  )
  const unread = items.filter((n) => !n.readAt).length

  const mark = (ids: string[] | 'all') => {
    setError(null)
    startTransition(async () => {
      markOptimistic(ids)
      const result = await markNotificationsRead(ids)
      if (!result.ok) setError(result.message)
    })
  }

  if (items.length === 0) {
    return <EmptyState icon={Bell} title="No new notifications. You're all caught up!" />
  }

  return (
    <div className="flex flex-col gap-4">
      {error && <FormAlert>{error}</FormAlert>}
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {unread === 0 ? 'All notifications read' : `${unread} unread`}
        </p>
        <button
          type="button"
          onClick={() => mark('all')}
          disabled={pending || unread === 0}
          className="inline-flex items-center gap-2 rounded-full border border-input px-4 py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-50"
        >
          <CheckCheck className="size-4" aria-hidden="true" />
          Mark all as read
        </button>
      </div>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
        {items.map((n) => (
          <li key={n.id} className={cn('flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between', !n.readAt && 'bg-secondary/60')}>
            <div className="flex gap-3">
              <span
                className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', n.readAt ? 'bg-border' : 'bg-accent')}
                aria-hidden="true"
              />
              <div className="flex flex-col gap-1">
                <p className={cn('text-foreground', n.readAt ? 'font-medium' : 'font-semibold')}>
                  {n.title}
                  {!n.readAt && <span className="sr-only"> (unread)</span>}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">{n.message}</p>
                <time dateTime={n.createdAt} className="text-xs text-muted-foreground">
                  {formatDateTime(n.createdAt)}
                </time>
              </div>
            </div>
            {!n.readAt && (
              <button
                type="button"
                onClick={() => mark([n.id])}
                disabled={pending}
                className="self-start whitespace-nowrap text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
              >
                Mark as read
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
