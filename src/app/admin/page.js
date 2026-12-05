import { redirect } from 'next/navigation'
import AdminDashboard from '../../views/admin/AdminDashboard.jsx'
import { getAdmin } from '../../server/session.js'
import { getStats } from '../../server/products.js'
import { currentVersion } from '../../server/events.js'

// Checked on the server for every request: no session, no dashboard (and no product data sent)
export default async function AdminPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  const version = currentVersion()
  const stats = await getStats()
  return <AdminDashboard admin={{ email: admin.email }} stats={{ ...stats, version }} />
}
