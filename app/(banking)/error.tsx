'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default function BankingError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[banking] Page failed to load', error.digest ?? '')
  }, [error])

  return (
    <section role="alert" className="flex flex-col items-start gap-5 rounded-3xl border border-border bg-card p-6 sm:p-10">
      <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-3xl font-semibold tracking-tight">Unable to load account information</h1>
        <p className="max-w-xl leading-relaxed text-muted-foreground">
          Something went wrong while loading this page. Your data has not changed. Please try again in a moment.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Try again
        </button>
        <Link href="/help" className="inline-flex h-12 items-center justify-center rounded-full border border-input px-7 font-semibold hover:bg-secondary">
          Help &amp; Support
        </Link>
      </div>
    </section>
  )
}
