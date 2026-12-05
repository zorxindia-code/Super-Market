import { redirect } from 'next/navigation'
import AdminPurchases from '../../../views/admin/AdminPurchases.jsx'
import { getAdmin } from '../../../server/session.js'
import { listPurchases } from '../../../server/purchases.js'
import { pickerProducts } from '../../../server/pickerProducts.js'

export const metadata = { title: 'Purchases' }

// Checked on the server for every request: no session, no purchases
export default async function AdminPurchasesPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  const [products, initial] = await Promise.all([pickerProducts(), listPurchases({})])
  return <AdminPurchases admin={{ email: admin.email }} products={products} initial={initial} />
}
