// Delivery rule shared by the cart (what the customer sees) and the server (what the order is charged).
// The admin sets it on /admin/settings; these are the values until they do.
export const DEFAULT_DELIVERY = { fee: 10, freeFrom: 100 } // AED; freeFrom null = never free

/** Fee for a subtotal in AED under a rule. An empty cart costs nothing. */
export const deliveryFee = (subtotal, rule = DEFAULT_DELIVERY) =>
  subtotal === 0 || (rule.freeFrom != null && subtotal >= rule.freeFrom) ? 0 : rule.fee

// Short money for banners: 100 → "AED 100", 7.5 → "AED 7.50"
const short = (n) => `AED ${Number.isInteger(n) ? n : n.toFixed(2)}`

/** One line for banners: "Free delivery over AED 100", "Free delivery" or "Delivery AED 10". */
export function deliveryNote(rule = DEFAULT_DELIVERY) {
  if (rule.fee === 0) return 'Free delivery'
  if (rule.freeFrom != null) return `Free delivery over ${short(rule.freeFrom)}`
  return `Delivery ${short(rule.fee)}`
}
