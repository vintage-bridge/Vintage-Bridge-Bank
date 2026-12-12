import Link from 'next/link'
import { Logo } from '@/components/logo'

const COLUMNS = [
  {
    title: 'Bank with us',
    links: [
      { href: '/services#checking', label: 'Checking' },
      { href: '/services#savings', label: 'Savings & CDs' },
      { href: '/services#lending', label: 'Home & auto loans' },
      { href: '/services#business', label: 'Business banking' },
    ],
  },
  {
    title: 'Vintage Bridge',
    links: [
      { href: '/about', label: 'Our story' },
      { href: '/about#values', label: 'How we work' },
      { href: '/contact', label: 'Find a branch' },
      { href: '/contact#faq', label: 'Help & FAQ' },
    ],
  },
  {
    title: 'Online banking',
    links: [
      { href: '/login', label: 'Sign in' },
      { href: '/signup', label: 'Open an account' },
      { href: '/forgot-password', label: 'Forgot password' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-8 gap-y-10 px-5 sm:grid-cols-3 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12 lg:px-8 py-14 lg:py-16">
        <div className="col-span-2 flex flex-col gap-5 sm:col-span-3 lg:col-span-1">
          <Logo tone="light" />
          <p className="max-w-xs text-sm leading-relaxed text-ink-foreground/75">
            A community bank built on a simple idea: money should get you across, not hold you back.
          </p>
          <address className="text-sm not-italic leading-relaxed text-ink-foreground/75">
            
            <br />
            
          </address>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{col.title}</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="text-sm text-ink-foreground/85 underline-offset-4 hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-foreground/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 sm:px-6 lg:px-8 py-6 text-xs leading-relaxed text-ink-foreground/60 md:flex-row md:justify-between md:gap-10">
          <p className="shrink-0">{'© 2026 Vintage Bridge Community Bank. All rights reserved.'}</p>
          <p className="max-w-xl">
            
          </p>
        </div>
      </div>
    </footer>
  )
}
