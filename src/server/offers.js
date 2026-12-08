import 'server-only'
import { prisma } from './db.js'

const SELECT = {
  id: true, title: true, description: true, discount: true, category: true, productId: true,
  startsAt: true, endsAt: true, active: true, product: { select: { name: true } },
}

const ymd = (d) => d.toISOString().slice(0, 10)

/** Dates as "YYYY-MM-DD" (what the form's date inputs use), and the product's name for the list. */
const toPlain = ({ product, startsAt, endsAt, ...o }) => ({
  ...o,
  productName: product?.name ?? null,
  startsAt: ymd(startsAt),
  endsAt: ymd(endsAt),
})

/** Every offer for the admin, latest ending first. */
export async function listOffers() {
  const rows = await prisma.offer.findMany({ select: SELECT, orderBy: [{ endsAt: 'desc' }, { id: 'desc' }] })
  return rows.map(toPlain)
}
