import type { ReactNode } from 'react'

export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <section className="border-b border-border">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 pb-12 pt-12 sm:pt-16 md:pb-16 lg:pb-20 lg:pt-24">
        <p className="rise text-xs font-semibold uppercase tracking-[0.22em] text-gold-ink">{eyebrow}</p>
        <h1 className="rise mt-4 max-w-3xl text-balance font-serif text-[2.5rem] font-semibold leading-[1.04] tracking-tight [animation-delay:80ms] sm:mt-5 sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        {children && (
          <div className="rise mt-6 max-w-2xl text-pretty text-base leading-relaxed sm:text-lg text-muted-foreground [animation-delay:160ms]">
            {children}
          </div>
        )}
      </div>
    </section>
  )
}
