'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ArrowLeftRight,
  Bell,
  CircleHelp,
  CreditCard,
  FileText,
  Home,
  PiggyBank,
  ShieldCheck,
  UserRound,
  Wallet,
} from 'lucide-react'
import { cn } from '@/lib/utils'

export const BANKING_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: Home },
  { href: '/accounts', label: 'Accounts', icon: Wallet, exact: true },
  { href: '/accounts/checking', label: 'Checking Account', icon: CreditCard },
  { href: '/accounts/savings', label: 'Savings Account', icon: PiggyBank },
  { href: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { href: '/statements', label: 'Statements', icon: FileText },
  { href: '/profile', label: 'Profile', icon: UserRound },
  { href: '/notifications', label: 'Notifications', icon: Bell },
  { href: '/security', label: 'Security', icon: ShieldCheck },
  { href: '/help', label: 'Help & Support', icon: CircleHelp },
] as const

export function BankingNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Online banking">
      <ul className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {BANKING_NAV.map((item) => {
          const active = 'exact' in item && item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`)
          const Icon = item.icon
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  active
                    ? 'bg-accent font-semibold text-accent-foreground'
                    : 'font-medium text-ink-foreground/80 hover:bg-ink-foreground/10 hover:text-ink-foreground',
                )}
              >
                <Icon className="size-[18px] shrink-0" aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
