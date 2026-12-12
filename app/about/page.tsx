import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { HandCoins, Landmark, MessagesSquare, Sprout } from 'lucide-react'
import { PageIntro } from '@/components/page-intro'

export const metadata: Metadata = {
  title: 'About us',
  description: 'The story, values, and people behind Vintage Bridge Community Bank.',
}

const MILESTONES = [
  { year: '1921', text: 'Eleven Ferry Street shopkeepers open Vintage Bridge Savings in a converted tollhouse.' },
  { year: '1958', text: 'First mortgage program for returning veterans and their families.' },
  { year: '1994', text: 'Small Business desk launches with a promise: loan decisions in ten business days.' },
  { year: '2016', text: 'Online and mobile banking arrive — with the same people answering support calls.' },
  { year: '2026', text: 'Fee-free overdraft cushion for every checking member, with no strings attached.' },
]

const VALUES = [
  { icon: MessagesSquare, title: 'Plain talk', copy: 'If a term needs a footnote, we rewrite the term. Every fee is on one page.' },
  { icon: Landmark, title: 'Local judgment', copy: 'Loans are approved by people who live here and understand the context of your request.' },
  { icon: HandCoins, title: 'Fair by default', copy: 'Best available rate first — not after you ask, negotiate, or threaten to leave.' },
  { icon: Sprout, title: 'Long horizons', copy: 'We reinvest in Riverton schools, housing, and small business every single year.' },
]

const LEADERS = [
  { initials: 'EH', name: 'Eleanor Hayes', role: 'President & CEO' },
  { initials: 'MB', name: 'Marcus Bell', role: 'Chief Lending Officer' },
  { initials: 'AK', name: 'Aiko Kimura', role: 'Head of Member Experience' },
  { initials: 'RT', name: 'Rafael Torres', role: 'Chief Risk Officer' },
]

export default function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="About Vintage Bridge" title="A century of getting people safely to the other side.">
        <p>
          We&apos;re a member-focused community bank with four branches, one call center, and the same mission our
          founders wrote on a chalkboard in 1921: help neighbors cross from where they are to where they want to be.
        </p>
      </PageIntro>

      <section className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 py-14 md:py-20">
        <div className="grid items-start gap-12 md:grid-cols-2 lg:gap-16">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-t-full border-8 border-card shadow-lg sm:max-w-md md:sticky md:top-28 md:max-w-none">
            <Image
              src="/images/branch.png"
              alt="A Vintage Bridge advisor welcoming a young couple into the Ferry Street branch"
              fill
              sizes="(min-width: 768px) 36rem, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <h2 className="text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Milestones along the way</h2>
            <ol className="mt-8 flex flex-col border-l-2 border-border">
              {MILESTONES.map((m) => (
                <li key={m.year} className="relative flex flex-col gap-1 pb-8 pl-8 last:pb-0">
                  <span className="absolute -left-[7px] top-1.5 size-3 rounded-full bg-accent" aria-hidden="true" />
                  <span className="font-serif text-2xl font-semibold text-primary">{m.year}</span>
                  <p className="leading-relaxed text-muted-foreground">{m.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="values" aria-labelledby="values-heading" className="scroll-mt-24 border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 py-14 md:py-20">
          <h2 id="values-heading" className="max-w-xl text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            How we work
          </h2>
          <ul className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 md:mt-12 lg:grid-cols-4">
            {VALUES.map((v) => (
              <li key={v.title} className="flex flex-col gap-3">
                <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-primary">
                  <v.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-serif text-xl font-semibold">{v.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{v.copy}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="leaders-heading" className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 py-14 md:py-20">
        <h2 id="leaders-heading" className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Leadership</h2>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:mt-10 lg:grid-cols-4 lg:gap-6">
          {LEADERS.map((l) => (
            <li key={l.name} className="flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
              <span
                className="flex size-14 shrink-0 items-center justify-center rounded-t-full bg-secondary font-serif text-lg font-semibold text-primary"
                aria-hidden="true"
              >
                {l.initials}
              </span>
              <div>
                <p className="font-semibold">{l.name}</p>
                <p className="text-sm text-muted-foreground">{l.role}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-col items-stretch gap-6 rounded-3xl bg-ink p-7 text-ink-foreground sm:items-start sm:p-10 md:mt-16 md:flex-row md:items-center md:justify-between">
          <p className="max-w-xl text-balance font-serif text-2xl leading-snug sm:text-3xl">
            Ready to bank with people who know your street name?
          </p>
          <Link
            href="/signup"
            className="shrink-0 whitespace-nowrap rounded-full bg-accent px-7 py-4 text-center text-base font-semibold text-accent-foreground hover:opacity-90"
          >
            Open an account
          </Link>
        </div>
      </section>
    </>
  )
}
