import type { Metadata } from 'next'
import { ProfileEditor } from '@/components/banking/profile-editor'
import { PageHeader, Panel } from '@/components/banking/ui'
import { getCustomerSession } from '@/lib/customer/session'

export const metadata: Metadata = { title: 'Profile', robots: { index: false } }

export default async function ProfilePage() {
  const { profile, mode } = await getCustomerSession()

  return (
    <>
      <PageHeader back eyebrow="Profile" title="Your profile" description="View and update the details shown across online banking." />
      <Panel id="profile" title="Profile information">
        <ProfileEditor profile={profile} mode={mode} />
      </Panel>
    </>
  )
}
