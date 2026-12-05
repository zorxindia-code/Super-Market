import { connection } from 'next/server'
import Home from '../../views/Home.jsx'
import { getHomeProducts } from '../../server/homeProducts.js'

/**
 * Rendered per request (the products live in the database, which the build can't reach), but from
 * the in-memory product cache: no database query unless a product changed.
 */
export default async function HomePage() {
  await connection()
  return <Home heroProducts={await getHomeProducts()} />
}
