import type { Metadata } from 'next'
import { AccountDetail } from '@/components/banking/account-detail'

export const metadata: Metadata = { title: 'Checking Account', robots: { index: false } }

export default function CheckingAccountPage() {
  return <AccountDetail kind="checking" />
}
