import Image from 'next/image'
import { Avatar } from '@/components/banking/avatar'

export function WelcomeBanner({ firstName, lastName, photoUrl }: { firstName: string; lastName: string; photoUrl: string | null }) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-border bg-card shadow-sm shadow-primary/5">
      <Image src="/images/bridge.png" alt="" fill priority sizes="(min-width: 1024px) 900px, 100vw" className="object-cover object-right" />
      <div className="absolute inset-0 bg-gradient-to-r from-card via-card/92 to-card/20" aria-hidden="true" />

      <div className="relative flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8 lg:p-10">
        <Avatar photoUrl={photoUrl} name={`${firstName} ${lastName}`.trim()} className="sm:size-24" />
        <div className="flex flex-col gap-2">
          <h1 className="text-balance font-serif text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Welcome back, {firstName}!
          </h1>
          <p className="font-serif text-lg italic text-muted-foreground">Your account overview at a glance.</p>
        </div>
      </div>
    </section>
  )
}
