import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Check } from 'lucide-react'
import { PageIntro } from '@/components/page-intro'

export const metadata: Metadata = {
  title: 'Services',
  description: 'Checking, savings, CDs, home and auto lending, and small business banking at Vintage Bridge.',
}

const SECTIONS = [
  {
    id: 'checking',
    title: 'Checking',
    lead: 'Everyday accounts for individuals, couples, and families.',
    products: [
      { name: 'Everyday Checking', points: ['$0 monthly fee', 'No minimum balance', 'Early direct deposit', 'Fee-free $100 overdraft cushion'] },
      { name: 'Joint & Family Checking', points: ['Up to 4 owners', 'Individual debit cards', 'Teen sub-accounts (13+)', 'Per-card spending limits'] },
    ],
  },
  {
    id: 'savings',
    title: 'Savings & CDs',
    lead: 'Grow money you don\u2019t need today, at rates we publish every morning.',
    products: [
      { name: 'High-Yield Savings', points: ['4.10% APY', '$1 to open', 'Automatic round-ups', 'Up to 6 free transfers per month'] },
      { name: 'Certificates of Deposit', points: ['6 to 60-month terms', 'Up to 4.35% APY', 'Penalty-free bump on 12-mo', 'Auto-renew optional'] },
    ],
  },
  {
    id: 'lending',
    title: 'Home & auto lending',
    lead: 'Decisions made locally, explained clearly, and closed on schedule.',
    products: [
      { name: 'Mortgages', points: ['Fixed and adjustable rates', 'First-time buyer coaching', 'As little as 3% down', 'Local servicing for life'] },
      { name: 'Auto & personal loans', points: ['Rates from 5.49% APR', 'Same-day decisions', 'No prepayment penalty', 'Refinance from other lenders'] },
    ],
  },
]

const RATES = [
  ['High-Yield Savings', '4.10% APY', '$1'],
  ['6-Month CD', '3.95% APY', '$500'],
  ['12-Month CD', '4.35% APY', '$500'],
  ['36-Month CD', '3.80% APY', '$500'],
  ['Money Market', '3.60% APY', '$2,500'],
]

export default function ServicesPage() {
  return (
    <>
      <PageIntro eyebrow="Services" title="Everything you need to bank well, nothing you don't.">
        <p>From a first checking account to a second location for your business, our products are designed to be simple to understand and easy to switch between as life changes.</p>
      </PageIntro>

      <nav aria-label="Service categories" className="sticky top-18 z-30 border-b border-border bg-background/95 backdrop-blur">
        <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-5 sm:px-6 lg:px-8 py-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {[...SECTIONS.map((s) => ({ id: s.id, title: s.title })), { id: 'business', title: 'Business' }, { id: 'rates', title: 'Rates' }].map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="block whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {SECTIONS.map((section) => (
        <section key={section.id} id={section.id} aria-labelledby={`${section.id}-heading`} className="scroll-mt-36 border-b border-border">
          <div className="mx-auto grid max-w-6xl gap-8 px-5 sm:px-6 lg:px-8 py-14 md:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
            <div className="max-w-xl">
              <h2 id={`${section.id}-heading`} className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">{section.title}</h2>
              <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">{section.lead}</p>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
              {section.products.map((p) => (
                <article key={p.name} className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-6 lg:p-7">
                  <h3 className="font-serif text-xl font-semibold lg:text-2xl">{p.name}</h3>
                  <ul className="flex flex-col gap-2.5">
                    {p.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm leading-relaxed">
                        <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  <Link href="/signup" className="mt-auto text-sm font-semibold text-primary underline-offset-4 hover:underline">
                    Get started<span className="sr-only"> with {p.name}</span>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      ))}

      <section id="business" aria-labelledby="business-heading" className="scroll-mt-36 bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 sm:px-6 lg:px-8 py-14 md:grid-cols-2 md:py-20 lg:gap-16">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl md:aspect-[4/5] lg:aspect-[4/3]">
            <Image src="/images/business.png" alt="A bakery owner checking her business account on a tablet at the shop counter" fill sizes="(min-width: 768px) 36rem, 100vw" className="object-cover" />
          </div>
          <div className="flex flex-col gap-6">
            <h2 id="business-heading" className="text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Small business banking</h2>
            <p className="leading-relaxed text-ink-foreground/80">
              Operating and payroll accounts, merchant card processing, equipment loans, and lines of credit — paired with a dedicated banker who visits your shop.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
              {['500 free transactions / mo', 'Same-day ACH & wires', 'Lines of credit to $250k', 'Decisions in 10 business days'].map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-gold-ink" aria-hidden="true" />
                  {pt}
                </li>
              ))}
            </ul>
            <Link href="/contact" className="rounded-full bg-accent px-7 py-4 text-center sm:self-start font-semibold text-accent-foreground hover:opacity-90">
              Talk to a business banker
            </Link>
          </div>
        </div>
      </section>

      <section id="rates" aria-labelledby="rates-heading" className="mx-auto max-w-6xl scroll-mt-36 px-5 sm:px-6 lg:px-8 py-14 md:py-20">
        <h2 id="rates-heading" className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Deposit rates</h2>
        <p className="mt-3 text-sm text-muted-foreground">Rates effective December 11, 2026 and subject to change.</p>
        <div className="mt-8 overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead className="bg-secondary">
              <tr>
                <th scope="col" className="px-6 py-4 font-semibold">Account</th>
                <th scope="col" className="px-6 py-4 font-semibold">Rate</th>
                <th scope="col" className="px-6 py-4 font-semibold">Minimum to open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {RATES.map(([name, rate, min]) => (
                <tr key={name}>
                  <th scope="row" className="px-6 py-4 font-medium">{name}</th>
                  <td className="px-6 py-4 font-serif text-lg font-semibold text-primary">{rate}</td>
                  <td className="px-6 py-4 text-muted-foreground">{min}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
