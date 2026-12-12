import { UserRound } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Avatar({
  photoUrl,
  name,
  className,
}: {
  photoUrl: string | null
  name: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-card bg-primary text-accent shadow-sm ring-1 ring-accent/50',
        className,
      )}
    >
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- short-lived signed storage URL
        <img src={photoUrl} alt={name ? `Profile picture of ${name}` : 'Profile picture'} className="size-full object-cover" />
      ) : (
        <>
          <UserRound className="size-1/2" aria-hidden="true" />
          <span className="sr-only">No profile picture uploaded</span>
        </>
      )}
    </span>
  )
}
