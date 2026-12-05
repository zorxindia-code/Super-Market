import { redirect } from 'next/navigation'
import AdminOverview from '../../views/admin/AdminOverview.jsx'
import { getAdmin } from '../../server/session.js'
import { getDashboard } from '../../server/sales.js'
import { currentVersion } from '../../server/events.js'

// Checked on the server for every request: no session, no dashboard (and no sales data sent)
export default async function AdminPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  const version = currentVersion()
  const data = await getDashboard()
  return <AdminOverview admin={{ email: admin.email }} data={data} version={version} />
}
