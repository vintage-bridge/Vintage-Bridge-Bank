const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const mediumDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export function formatCents(cents: number) {
  return usd.format(cents / 100)
}

export function formatDate(iso: string | null | undefined, fallback = 'Not available') {
  if (!iso) return fallback
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? fallback : mediumDate.format(d)
}

export function formatDateTime(iso: string | null | undefined, fallback = 'Not available') {
  if (!iso) return fallback
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? fallback : dateTime.format(d)
}

export const ACCOUNT_LABEL = { checking: 'Checking Account', savings: 'Savings Account' } as const
