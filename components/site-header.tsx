'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, LogOut } from 'lucide-react'
import { Logo } from '@/components/logo'
import { useSession } from '@/hooks/use-session'
import { signOut } from '@/lib/auth'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/contact', label: 'Contact' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { ready, account } = useSession()

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-18 sm:px-6 lg:px-8">
        <Logo />

        <nav aria-label="Primary" className="hidden md:block">
          <NavLinks isActive={isActive} />
        </nav>

        <div className="flex items-center gap-2">
          {ready && account ? (
            <>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Online banking</span>
                <span className="sm:hidden">Banking</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex size-10 items-center justify-center gap-2 rounded-full border border-input text-sm font-medium transition-colors hover:bg-secondary sm:w-auto sm:px-4"
              >
                <LogOut className="size-4" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-2 text-sm font-medium text-foreground transition-colors hover:text-primary sm:px-4"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-5 sm:py-2.5"
              >
                <span className="sm:hidden">Join</span>
                <span className="hidden sm:inline">Open an account</span>
              </Link>
            </>
          )}
        </div>
      </div>

      <nav aria-label="Primary mobile" className="border-t border-border md:hidden">
        <div className="mx-auto max-w-6xl overflow-x-auto px-3">
          <NavLinks isActive={isActive} compact />
        </div>
      </nav>
    </header>
  )
}

function NavLinks({ isActive, compact }: { isActive: (href: string) => boolean; compact?: boolean }) {
  return (
    <ul className={cn('flex items-center', compact ? 'gap-0' : 'gap-1')}>
      {NAV.map((item) => (
        <li key={item.href} className="shrink-0">
          <Link
            href={item.href}
            aria-current={isActive(item.href) ? 'page' : undefined}
            className={cn(
              'block rounded-md text-sm font-medium transition-colors hover:text-primary',
              compact ? 'px-3 py-2.5' : 'px-3 py-2',
              isActive(item.href) ? 'text-primary underline decoration-accent decoration-2 underline-offset-8' : 'text-muted-foreground',
            )}
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  )
}
