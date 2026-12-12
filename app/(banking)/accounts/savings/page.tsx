import type { Metadata } from 'next'
import { AccountDetail } from '@/components/banking/account-detail'

export const metadata: Metadata = { title: 'Savings Account', robots: { index: false } }

export default function SavingsAccountPage() {
  return <AccountDetail kind="savings" />
}
