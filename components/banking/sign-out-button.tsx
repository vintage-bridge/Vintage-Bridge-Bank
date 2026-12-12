'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, LogOut } from 'lucide-react'
import { signOut } from '@/lib/auth'
import { cn } from '@/lib/utils'

export function SignOutButton({ tone = 'dark', className }: { tone?: 'dark' | 'light'; className?: string }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true)
        await signOut()
        router.push('/login')
        router.refresh()
      }}
      className={cn(
        'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors disabled:opacity-60',
        tone === 'dark'
          ? 'text-ink-foreground/80 hover:bg-ink-foreground/10 hover:text-ink-foreground'
          : 'border border-input bg-card text-foreground hover:bg-secondary',
        className,
      )}
    >
      {pending ? <Loader2 className="size-[18px] animate-spin" aria-hidden="true" /> : <LogOut className="size-[18px]" aria-hidden="true" />}
      {pending ? 'Signing out…' : 'Sign out'}
    </button>
  )
}
