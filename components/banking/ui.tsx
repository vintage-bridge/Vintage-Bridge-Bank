import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft, Info, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export function PageHeader({
  eyebrow,
  title,
  description,
  back,
  actions,
}: {
  eyebrow?: string
  title: string
  description?: ReactNode
  back?: boolean
  actions?: ReactNode
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-2">
        {back && (
          <Link
            href="/dashboard"
            className="mb-1 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-primary underline-offset-4 hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to dashboard
          </Link>
        )}
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-ink">{eyebrow}</p>}
        <h1 className="text-balance font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{title}</h1>
        {description && <p className="max-w-2xl text-pretty leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  )
}

export function Panel({
  id,
  title,
  action,
  children,
  className,
}: {
  id?: string
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  const headingId = id ? `${id}-heading` : undefined
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={cn('flex flex-col gap-5 rounded-3xl border border-border bg-card p-5 shadow-sm shadow-primary/5 sm:p-6', className)}
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id={headingId} className="font-serif text-xl font-semibold text-foreground">
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function EmptyState({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border px-4 py-10 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <p className="text-pretty font-medium text-foreground">{title}</p>
      {children && <div className="max-w-sm text-pretty text-sm leading-relaxed text-muted-foreground">{children}</div>}
    </div>
  )
}

export function DemoDisclaimer() {
  return (
    <p className="flex items-start gap-3 rounded-2xl border border-border bg-secondary px-5 py-4 text-sm leading-relaxed text-secondary-foreground">
      
    </p>
  )
}

export function DemoBadge({ surface = 'dark', className }: { surface?: 'dark' | 'light'; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em]',
        surface === 'dark' ? 'border-accent/60 text-accent' : 'border-gold-ink/40 bg-accent/10 text-gold-ink',
        className,
      )}
    >
      Authentic
    </span>
  )
}

export function StatusPill({ status, surface = 'light' }: { status: string; surface?: 'dark' | 'light' }) {
  const tone =
    surface === 'dark'
      ? 'bg-ink-foreground/10 text-ink-foreground'
      : status === 'active' || status === 'posted'
      ? 'bg-success/10 text-success'
      : status === 'pending'
        ? 'bg-accent/15 text-gold-ink'
        : 'bg-destructive/10 text-destructive'
  return <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize', tone)}>{status}</span>
}

export function DefinitionList({ items }: { items: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-1 bg-card p-4">
          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">{item.label}</dt>
          <dd className="break-words font-medium text-foreground">{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
