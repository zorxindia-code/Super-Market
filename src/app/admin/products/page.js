import { redirect } from 'next/navigation'
import AdminProducts from '../../../views/admin/AdminProducts.jsx'
import { getAdmin } from '../../../server/session.js'
import { getStats } from '../../../server/products.js'
import { getCategories } from '../../../server/categories.js'
import { currentVersion } from '../../../server/events.js'

// Checked on the server for every request: no session, no product admin (and no product data sent)
export default async function AdminProductsPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  const version = currentVersion()
  const [stats, categories] = await Promise.all([getStats(), getCategories()])
  return <AdminProducts admin={{ email: admin.email }} stats={{ ...stats, version }} categories={categories} />
}
