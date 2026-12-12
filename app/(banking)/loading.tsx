export default function BankingLoading() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-live="polite">
      <span className="sr-only">Loading your account information…</span>
      <div className="h-36 animate-pulse rounded-3xl bg-card" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-56 animate-pulse rounded-3xl bg-primary/80" />
        <div className="h-56 animate-pulse rounded-3xl bg-primary/80" />
      </div>
      <div className="h-48 animate-pulse rounded-3xl bg-card" />
    </div>
  )
}
