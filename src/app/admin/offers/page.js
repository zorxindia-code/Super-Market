import { redirect } from 'next/navigation'
import AdminOffers from '../../../views/admin/AdminOffers.jsx'
import { getAdmin } from '../../../server/session.js'
import { listOffers } from '../../../server/offers.js'
import { getCategories } from '../../../server/categories.js'
import { pickerProducts } from '../../../server/pickerProducts.js'

export const metadata = { title: 'Offers' }

// Checked on the server for every request: no session, no offers
export default async function AdminOffersPage() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  const [offers, categories, products] = await Promise.all([listOffers(), getCategories(), pickerProducts()])
  return <AdminOffers admin={{ email: admin.email }} initial={offers} categories={categories} products={products} />
}
