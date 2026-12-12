import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const RATES = [
  { label: 'High-Yield Savings', value: '4.10%', unit: 'APY' },
  { label: '12-Month CD', value: '4.35%', unit: 'APY' },
  { label: '30-Yr Fixed Mortgage', value: '6.12%', unit: 'APR' },
]

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-6 lg:px-8 pb-16 pt-10 sm:pt-14 md:grid-cols-[1.1fr_0.9fr] md:gap-10 lg:gap-16 lg:pb-24 lg:pt-20">
        <div className="flex flex-col gap-6 lg:gap-7">
          <p className="rise text-xs font-semibold uppercase tracking-[0.22em] text-gold-ink">
            Serving Riverton households since 1921
          </p>
          <h1 className="rise text-balance font-serif text-[2.75rem] font-semibold leading-[1.02] tracking-tight text-foreground [animation-delay:80ms] sm:text-6xl md:text-[3.25rem] lg:text-7xl">
            Banking that holds steady.
          </h1>
          <p className="rise max-w-lg text-pretty text-base leading-relaxed text-muted-foreground [animation-delay:160ms] sm:text-lg">
            Fair rates, no surprise fees, and a neighbor on the other end of the line. Vintage Bridge connects where you
            are to where you&apos;re headed — one sturdy span at a time.
          </p>
          <div className="rise flex flex-col gap-3 sm:flex-row md:flex-col lg:flex-row [animation-delay:240ms]">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-primary px-7 py-4 text-base font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Open an account
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-full border border-input bg-card px-7 py-4 text-base font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Sign in to online banking
            </Link>
          </div>
          <p className="rise text-sm text-muted-foreground [animation-delay:320ms]">
            Opening takes about five minutes. No minimum deposit for Everyday Checking.
          </p>
        </div>

        <div className="rise relative [animation-delay:200ms]">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden sm:max-w-md rounded-t-full border-8 border-card shadow-xl shadow-primary/10">
            <Image
              src="/images/hero.png"
              alt="A mother and her adult son reviewing household finances together at a sunny kitchen table"
              fill
              priority
              sizes="(min-width: 768px) 28rem, 100vw"
              className="object-cover"
            />
          </div>
          <div className="relative mx-auto -mt-16 w-[92%] max-w-sm rounded-2xl border border-border bg-card p-4 shadow-lg sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">Today&apos;s rates</h2>
              <span className="text-xs text-muted-foreground">Updated Dec 11</span>
            </div>
            <dl className="mt-3 flex flex-col divide-y divide-border">
              {RATES.map((r) => (
                <div key={r.label} className="flex items-baseline justify-between gap-3 py-2.5">
                  <dt className="text-sm text-foreground">{r.label}</dt>
                  <dd className="whitespace-nowrap font-serif text-xl font-semibold text-primary">
                    {r.value} <span className="font-sans text-xs font-medium text-muted-foreground">{r.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
