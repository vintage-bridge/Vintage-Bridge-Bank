export type AccountKind = 'checking' | 'savings'
export type AccountStatus = 'active' | 'frozen' | 'closed'

/** "live" = data from a connected Supabase project; "preview" = Supabase not configured, nothing is stored. */
export type DataMode = 'live' | 'preview'

export interface CustomerProfile {
  id: string
  firstName: string
  lastName: string
  email: string
  photoUrl: string | null
  createdAt: string | null
  emailConfirmedAt: string | null
  lastSignInAt: string | null
}

export interface BankAccount {
  id: string
  kind: AccountKind
  /** Masked, fictional demonstration identifier, never a real account number. */
  identifier: string
  balanceCents: number
  currency: 'USD'
  status: AccountStatus
  openedAt: string | null
}

export interface CustomerSession {
  mode: DataMode
  profile: CustomerProfile
  accounts: BankAccount[]
}

export type TransactionStatus = 'posted' | 'pending' | 'declined'

export interface Transaction {
  id: string
  accountKind: AccountKind
  postedAt: string
  description: string
  category: string
  amountCents: number
  status: TransactionStatus
}

export interface Statement {
  id: string
  accountKind: AccountKind
  periodStart: string
  periodEnd: string
  downloadUrl: string | null
}

export interface AppNotification {
  id: string
  title: string
  message: string
  createdAt: string
  readAt: string | null
}
