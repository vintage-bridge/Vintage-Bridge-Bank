import Link from 'next/link'

const STEPS = [
  { title: 'Enter your details', copy: 'Just your name, email, a password, and an optional profile picture.' },
  { title: 'Verify your email', copy: 'Type in the 6-digit code we email you. It expires after 10 minutes.' },
  { title: 'Sign in securely', copy: 'Your session is managed by the authentication provider, never by this browser.' },
  { title: 'Explore your accounts', copy: 'Checking and Savings open at $0.00.' },
]

const VOICES = [
  {
    quote: 'They approved our bakery\u2019s equipment loan after one conversation. The banker had actually tasted our bread.',
    name: 'Marisol Ortega',
    role: 'Owner, Ortega Breads',
  },
  {
    quote: 'I moved my checking over in an afternoon. No fees, and someone called to make sure my direct deposit landed.',
    name: 'Devon Clarke',
    role: 'Member since 2019',
  },
  {
    quote: 'Our first mortgage felt less like an application and more like being coached through it.',
    name: 'Priya & Sam Natarajan',
    role: 'First-time homeowners',
  },
]

export function OpenSteps() {
  return (
    <section aria-labelledby="steps-heading" className="bg-primary text-primary-foreground">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 py-16 md:py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div className="flex max-w-xl flex-col gap-6">
            <h2 id="steps-heading" className="text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Open an account in four short steps.
            </h2>
            <p className="leading-relaxed text-primary-foreground/80">
              Everything happens online. Save your progress as you go and go back to any step before you finish.
            </p>
            <Link
              href="/signup"
              className="self-start rounded-full bg-accent px-7 py-4 text-base font-semibold text-accent-foreground transition-opacity hover:opacity-90"
            >
              Start now
            </Link>
          </div>
          <ol className="grid gap-px overflow-hidden rounded-2xl bg-primary-foreground/15 sm:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex flex-col gap-3 bg-primary p-6 lg:p-7">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Step {i + 1}</span>
                <h3 className="font-serif text-xl font-semibold lg:text-2xl">{s.title}</h3>
                <p className="text-sm leading-relaxed text-primary-foreground/75">{s.copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

export function Voices() {
  return (
    <section aria-labelledby="voices-heading" className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8 py-16 md:py-20 lg:py-24">
      <h2 id="voices-heading" className="max-w-xl text-balance font-serif text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
        What members say when we&apos;re not in the room.
      </h2>
      <ul className="mt-10 grid gap-5 md:mt-12 md:grid-cols-3 lg:gap-6">
        {VOICES.map((v) => (
          <li key={v.name}>
            <figure className="flex h-full flex-col justify-between gap-8 rounded-2xl border border-border bg-card p-6 lg:p-7">
              <blockquote className="text-pretty font-serif text-lg leading-snug lg:text-xl">
                <p>{`\u201C${v.quote}\u201D`}</p>
              </blockquote>
              <figcaption className="border-t border-border pt-4">
                <p className="font-semibold">{v.name}</p>
                <p className="text-sm text-muted-foreground">{v.role}</p>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
