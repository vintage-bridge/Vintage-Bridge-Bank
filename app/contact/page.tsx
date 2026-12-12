import type { Metadata } from 'next'
import { Clock, Info, Mail, MapPin } from 'lucide-react'
import { PageIntro } from '@/components/page-intro'
import { ContactForm } from '@/components/contact-form'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact information for the Vintage Bridge banking',
}

const CHANNELS = [
  { icon: Info, title: 'Demonstration project', lines: ['Vintage Bridge is fictional', 'Not a licensed financial institution'] },
  { icon: Mail, title: 'Sample email (fictional)', lines: ['support@vintagebridge.example', 'Placeholder address, not monitored'] },
  { icon: MapPin, title: 'Sample branch (fictional)', lines: ['Ferry Street, Riverton', 'Illustrative location only'] },
  { icon: Clock, title: 'Online help', lines: ['Help & Support in online banking', 'Available any time'] },
]

const FAQ = [
  { q: 'What do I need to create a account?', a: 'Just your first name, last name, an email address you can check for a verification code, and a password.' },
  { q: 'Why do my balances show $0.00?', a: 'Every Checking and Savings account starts at exactly $0.00.' },
  { q: 'How do I reset my password?', a: 'Choose “Forgot password?” on the sign-in page. Once authentication is connected, a secure reset link is sent to your email.' },
]

export default function ContactPage() {
  return (
    <>
      <PageIntro eyebrow="Contact" title="Talk to a person, not a phone tree.">
        <p>Questions about an account, a loan, or anything in between — we&apos;re happy to help.</p>
      </PageIntro>

      <section className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:px-8 py-12 md:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
        <ul className="grid content-start gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {CHANNELS.map((c) => (
            <li key={c.title} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                <c.icon className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 break-words text-sm leading-relaxed">
                <h2 className="font-semibold text-foreground">{c.title}</h2>
                <p>{c.lines[0]}</p>
                <p className="text-muted-foreground">{c.lines[1]}</p>
              </div>
            </li>
          ))}
        </ul>
        <ContactForm />
      </section>

      <section id="faq" aria-labelledby="faq-heading" className="scroll-mt-24 border-t border-border bg-card">
        <div className="mx-auto max-w-3xl px-5 sm:px-6 lg:px-8 py-16 md:py-20">
          <h2 id="faq-heading" className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl">Common questions</h2>
          <div className="mt-8 divide-y divide-border border-y border-border">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md font-semibold leading-snug transition-colors hover:text-primary [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-xl text-primary transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
