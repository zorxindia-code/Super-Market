// Delivery rule shared by the cart (what the customer sees) and the server (what the order is charged).
export const FREE_DELIVERY = 100 // AED: orders from this subtotal deliver free
export const DELIVERY_FEE = 10 // AED

/** Fee for a subtotal in AED. An empty cart costs nothing. */
export const deliveryFee = (subtotal) => (subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE)
