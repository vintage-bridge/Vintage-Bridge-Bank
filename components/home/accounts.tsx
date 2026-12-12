import Link from 'next/link'
import { ArrowUpRight, Briefcase, PiggyBank, Users, Wallet } from 'lucide-react'

const ACCOUNTS = [
  {
    icon: Wallet,
    name: 'Everyday Checking',
    copy: 'No monthly fee, no minimum balance, and early access to direct deposits up to two days sooner.',
    detail: '$0 monthly fee',
    href: '/services#checking',
  },
  {
    icon: PiggyBank,
    name: 'High-Yield Savings',
    copy: 'A rate that rewards patience, with automatic round-ups from checking to keep it growing.',
    detail: '4.10% APY',
    href: '/services#savings',
  },
  {
    icon: Users,
    name: 'Joint & Family',
    copy: 'Shared accounts with individual cards, spending alerts, and teen sub-accounts you control.',
    detail: 'Up to 4 owners',
    href: '/services#checking',
  },
  {
    icon: Briefcase,
    name: 'Small Business',
    copy: 'Operating accounts, merchant services, and a banker who learns the name of your shop.',
    detail: '500 free transactions',
    href: '/services#business',
  },
]

export function Accounts() {
  return (
    <section aria-labelledby="accounts-heading" className="border-y border-border bg-card">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 py-16 md:py-20 lg:py-24">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
          <div className="max-w-xl">
            <h2 id="accounts-heading" className="text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Accounts with nothing to hide.
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
              Every account comes with free online and mobile banking, 60,000 surcharge-free ATMs, and a fee schedule
              that fits on one page.
            </p>
          </div>
          <Link href="/services" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-primary hover:underline underline-offset-4">
            Compare all accounts
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <ul className="mt-10 grid gap-px md:mt-12 overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {ACCOUNTS.map((a) => (
            <li key={a.name} className="group flex flex-col gap-4 bg-card p-6 transition-colors hover:bg-secondary/60 lg:p-7">
              <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                <a.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="font-serif text-xl font-semibold lg:text-2xl">{a.name}</h3>
              <p className="flex-1 text-sm leading-relaxed text-muted-foreground">{a.copy}</p>
              <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm font-semibold text-accent-foreground">{a.detail}</span>
                <Link href={a.href} className="text-sm font-semibold text-primary underline-offset-4 hover:underline">
                  Details<span className="sr-only"> about {a.name}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
