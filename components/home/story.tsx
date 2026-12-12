import Image from 'next/image'
import Link from 'next/link'
import { Check } from 'lucide-react'

const PROMISES = [
  'Overdraft protection with no fees — we cover up to $100',
  'Local decisions on loans, made by people in Riverton',
  'Real humans on the phone in under two minutes, every day',
]

export function Story() {
  return (
    <section aria-labelledby="story-heading" className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 py-16 md:py-20 lg:py-24">
      <div className="grid items-center gap-10 md:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[5/4] overflow-hidden rounded-3xl md:aspect-[4/5] lg:aspect-[5/4]">
          <Image
            src="/images/bridge.png"
            alt="The old green steel arch bridge over the Riverton river at sunrise"
            fill
            sizes="(min-width: 768px) 36rem, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col gap-6">
          <h2 id="story-heading" className="text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Named for the span our founders crossed every morning.
          </h2>
          <p className="text-pretty leading-relaxed text-muted-foreground">
            In 1921, eleven shopkeepers pooled their savings to start a bank on the far side of the Ferry Street bridge.
            A century later we still lend locally, answer our own phones, and measure success by how many neighbors
            make it across.
          </p>
          <ul className="flex flex-col gap-3">
            {PROMISES.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3" aria-hidden="true" />
                </span>
                <span className="leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
          <Link href="/about" className="self-start text-sm font-semibold text-primary underline-offset-4 hover:underline">
            Read our story
          </Link>
        </div>
      </div>
    </section>
  )
}
