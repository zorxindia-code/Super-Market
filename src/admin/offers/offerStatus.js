/** Today as "YYYY-MM-DD" in the admin's own time zone (offer dates are calendar days). */
export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const STATUS = {
  live: { label: 'Live', className: 'bg-lime-light text-forest' },
  scheduled: { label: 'Scheduled', className: 'bg-amber-50 text-amber-700' },
  ended: { label: 'Ended', className: 'bg-paper text-ink/50' },
  off: { label: 'Off', className: 'bg-red-50 text-red-600' },
}

/** Where an offer stands today: switched off, not started yet, over, or running. */
export function offerStatus(o, now = today()) {
  if (!o.active) return STATUS.off
  if (now < o.startsAt) return STATUS.scheduled
  if (now > o.endsAt) return STATUS.ended
  return STATUS.live
}

/** What the offer covers, in words. */
export const appliesTo = (o) => (o.productId ? o.productName ?? 'A product' : o.category ? `${o.category} (category)` : 'Whole store')

const fmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
export const dateRange = (o) => `${fmt.format(new Date(o.startsAt))} – ${fmt.format(new Date(o.endsAt))}`
