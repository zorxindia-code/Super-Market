import Products from '../../../views/Products.jsx'
import { searchProducts } from '../../../server/products.js'
import { getCategories } from '../../../server/categories.js'

export const metadata = { title: 'Our Products' }

/**
 * Rendered per request, but from the in-memory product cache (no database query unless the data
 * changed). The first page of products arrives with the HTML; the browser takes over from there.
 */
export default async function ProductsPage({ searchParams }) {
  const { category } = await searchParams
  const [initial, categories] = await Promise.all([searchProducts({ category, limit: 12 }), getCategories()])
  return <Products key={category ?? 'All'} initial={initial} initialCategory={category ?? 'All'} categories={categories} />
}
