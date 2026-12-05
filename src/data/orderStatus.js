// Order statuses, in the order an order moves through them (matches the OrderStatus enum in prisma/schema.prisma).
export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']

export const STATUS = {
  PENDING: { label: 'Pending', badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
  CONFIRMED: { label: 'Confirmed', badge: 'bg-sky-50 text-sky-700 ring-sky-200', dot: 'bg-sky-500' },
  PACKED: { label: 'Packed', badge: 'bg-violet-50 text-violet-700 ring-violet-200', dot: 'bg-violet-500' },
  OUT_FOR_DELIVERY: { label: 'Out for delivery', badge: 'bg-orange-50 text-orange-700 ring-orange-200', dot: 'bg-orange-500' },
  DELIVERED: { label: 'Delivered', badge: 'bg-lime-light text-forest ring-sage', dot: 'bg-lime' },
  CANCELLED: { label: 'Cancelled', badge: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-500' },
}

/** Delivered and cancelled orders are closed: their status can't change any more. */
export const isFinal = (status) => status === 'DELIVERED' || status === 'CANCELLED'
