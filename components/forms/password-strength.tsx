import { Check } from 'lucide-react'
import { PASSWORD_RULES, passwordScore } from '@/lib/validation'
import { cn } from '@/lib/utils'

export function PasswordStrength({ password }: { password: string }) {
  const score = passwordScore(password)
  const label = !password ? 'Not set' : score <= 2 ? 'Weak' : score <= 4 ? 'Fair' : score === 5 ? 'Strong' : 'Very strong'
  return (
    <div className="-mt-2 flex flex-col gap-3 rounded-xl bg-secondary/70 p-4">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <span
              key={i}
              className={cn(
                'h-1.5 flex-1 rounded-full',
                i < score ? (score <= 2 ? 'bg-destructive' : score <= 4 ? 'bg-accent' : 'bg-success') : 'bg-border',
              )}
            />
          ))}
        </div>
        <span className="text-xs font-semibold" aria-live="polite">
          Strength: {label}
        </span>
      </div>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {PASSWORD_RULES.map((r) => {
          const ok = r.test(password)
          return (
            <li key={r.id} className={cn('flex items-center gap-2 text-xs', ok ? 'text-success' : 'text-muted-foreground')}>
              <Check className={cn('size-3.5', ok ? 'opacity-100' : 'opacity-30')} aria-hidden="true" />
              {r.label}
              <span className="sr-only">{ok ? ' — met' : ' — not yet met'}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
