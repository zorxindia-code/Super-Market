import { redirect } from 'next/navigation'
import AdminOrders from '../../../views/admin/AdminOrders.jsx'
import { getAdmin } from '../../../server/session.js'
import { listOrders } from '../../../server/adminOrders.js'

export const metadata = { title: 'Orders' }

// Checked on the server for every request: no session, no orders (customers' details stay private)
export default async function AdminOrdersPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  const initial = await listOrders({})
  return <AdminOrders admin={{ email: admin.email }} initial={initial} />
}
