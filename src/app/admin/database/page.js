import { redirect } from 'next/navigation'
import AdminDatabase from '../../../views/admin/AdminDatabase.jsx'
import { getAdmin } from '../../../server/session.js'
import { getDbInfo } from '../../../server/dbInfo.js'

export const metadata = { title: 'Database' }

// Admins only: it shows customers' details. Read fresh from the database on every visit.
export default async function AdminDatabasePage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  return <AdminDatabase admin={{ email: admin.email }} tables={await getDbInfo()} />
}
