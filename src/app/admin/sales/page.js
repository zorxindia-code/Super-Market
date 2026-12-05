import { redirect } from 'next/navigation'
import AdminSales from '../../../views/admin/AdminSales.jsx'
import { getAdmin } from '../../../server/session.js'
import { listSales } from '../../../server/counterSales.js'
import { pickerProducts } from '../../../server/pickerProducts.js'

export const metadata = { title: 'Sales' }

// Checked on the server for every request: no session, no sales
export default async function AdminSalesPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  const [products, initial] = await Promise.all([pickerProducts(), listSales({})])
  return <AdminSales admin={{ email: admin.email }} products={products} initial={initial} />
}
