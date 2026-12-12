import Image from 'next/image'
import type { ReactNode } from 'react'

export function AuthShell({ children, aside }: { children: ReactNode; aside: { title: string; copy: string } }) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-6 lg:px-8 py-8 sm:py-12 lg:grid-cols-[1fr_0.8fr] lg:gap-12 lg:py-16">
      <div className="mx-auto w-full max-w-2xl lg:max-w-none">{children}</div>
      <aside className="hidden lg:block">
        <div className="sticky top-28 overflow-hidden rounded-3xl bg-ink text-ink-foreground">
          <div className="relative aspect-[4/3]">
            <Image src="/images/bridge.png" alt="" fill sizes="28rem" className="object-cover opacity-90" />
          </div>
          <div className="flex flex-col gap-3 p-8">
            <h2 className="font-serif text-2xl font-semibold leading-snug">{aside.title}</h2>
            <p className="text-sm leading-relaxed text-ink-foreground/75">{aside.copy}</p>
          </div>
        </div>
      </aside>
    </div>
  )
}
