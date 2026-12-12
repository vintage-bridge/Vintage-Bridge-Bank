import type { ReactNode } from 'react'
import { FlaskConical } from 'lucide-react'
import { LogoMark } from '@/components/logo'
import { BankingNav } from '@/components/banking/banking-nav'
import { SignOutButton } from '@/components/banking/sign-out-button'
import { CustomerDataError, getCustomerSession } from '@/lib/customer/session'
import type { DataMode } from '@/lib/types'

export const dynamic = 'force-dynamic'

async function currentMode(): Promise<DataMode> {
  try {
    return (await getCustomerSession()).mode
  } catch (error) {
    // Let the page-level error boundary render the friendly message; redirects still propagate.
    if (error instanceof CustomerDataError) return 'live'
    throw error
  }
}

export default async function BankingLayout({ children }: { children: ReactNode }) {
  const session = { mode: await currentMode() }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:gap-8 lg:py-10">
      <aside className="flex shrink-0 flex-col gap-5 rounded-3xl bg-ink p-4 text-ink-foreground sm:p-5 lg:sticky lg:top-24 lg:w-64 lg:self-start lg:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LogoMark className="h-8 w-11 text-ink-foreground" />
            <span className="flex flex-col leading-none">
              <span className="font-serif text-lg font-semibold">Vintage Bridge</span>
              <span className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">Online banking</span>
            </span>
          </div>
          {session.mode === 'live' && <SignOutButton className="lg:hidden" />}
        </div>
        <BankingNav />
        <div className="hidden flex-col gap-4 border-t border-ink-foreground/15 pt-5 lg:flex">
          <p className="font-serif text-lg italic leading-snug text-accent">Building your financial future.</p>
          {session.mode === 'live' && <SignOutButton />}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-6">
        {session.mode === 'preview' && (
          <div role="status" className="flex items-start gap-3 rounded-2xl border border-accent/50 bg-accent/10 px-5 py-4 text-sm leading-relaxed text-foreground">
            <FlaskConical className="mt-0.5 size-5 shrink-0 text-gold-ink" aria-hidden="true" />
            <p>
              <span className="font-semibold">Development preview.</span> Supabase isn&apos;t connected, so you&apos;re viewing the
              customer pages with an empty guest profile. Nobody is signed in and nothing is saved.
            </p>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
