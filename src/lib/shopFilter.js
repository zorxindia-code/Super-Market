import { navigate } from './nav.js'

/** Open the Products page, optionally filtered to one category. */
export function showCategory(category) {
  navigate(category && category !== 'All' ? `/products?category=${encodeURIComponent(category)}` : '/products')
}
