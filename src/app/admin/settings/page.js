import { redirect } from 'next/navigation'
import AdminSettings from '../../../views/admin/AdminSettings.jsx'
import { getAdmin } from '../../../server/session.js'
import { getDelivery } from '../../../server/storeSettings.js'

export const metadata = { title: 'Settings' }

// Checked on the server for every request: no session, no settings
export default async function AdminSettingsPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  return <AdminSettings admin={{ email: admin.email }} delivery={await getDelivery()} />
}
