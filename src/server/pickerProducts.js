import 'server-only'
import { prisma } from './db.js'

/** Every product, A–Z, with its live stock: the choices on the till and purchase forms. */
export async function pickerProducts() {
  const rows = await prisma.product.findMany({
    select: { id: true, name: true, unit: true, price: true, stock: true },
    orderBy: { name: 'asc' },
  })
  return rows.map((p) => ({ ...p, price: Number(p.price) }))
}
