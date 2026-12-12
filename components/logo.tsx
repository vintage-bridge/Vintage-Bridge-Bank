import Link from 'next/link'
import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 28" aria-hidden="true" className={cn('h-7 w-10', className)}>
      <path d="M2 26h36" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M5 26V18a15 13 0 0 1 30 0v8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path d="M12 26v-7M20 26v-9M28 26v-7" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M1 10h38" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        'flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4',
        tone === 'dark' ? 'text-primary' : 'text-primary-foreground',
        className,
      )}
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-serif text-xl font-semibold tracking-tight">Vintage Bridge</span>
        <span
          className={cn(
            'mt-1 text-[10px] font-semibold uppercase tracking-[0.22em]',
            tone === 'dark' ? 'text-muted-foreground' : 'text-ink-foreground/70',
          )}
        >
          Community Bank
        </span>
      </span>
    </Link>
  )
}
