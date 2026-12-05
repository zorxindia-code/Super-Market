import { searchProducts } from '../../../server/products.js'

// GET /api/products?q=&category=&sort=&offset=&limit= : backend search for the shop and the admin
export async function GET(request) {
  const params = Object.fromEntries(request.nextUrl.searchParams)
  const data = await searchProducts(params)
  return Response.json(data, {
    // Never kept by the browser: freshness comes from the server cache + live events
    headers: { 'Cache-Control': 'no-store' },
  })
}
