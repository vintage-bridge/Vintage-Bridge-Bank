import type { Metadata } from 'next'
import { NotificationsList } from '@/components/banking/notifications-list'
import { PageHeader, Panel } from '@/components/banking/ui'
import { listNotifications } from '@/lib/customer/activity'

export const metadata: Metadata = { title: 'Notifications', robots: { index: false } }

export default async function NotificationsPage() {
  const notifications = await listNotifications()

  return (
    <>
      <PageHeader back eyebrow="Inbox" title="Notifications" description="Account messages and alerts appear here." />
      <Panel id="notifications" title="All notifications">
        <NotificationsList notifications={notifications} />
      </Panel>
    </>
  )
}
