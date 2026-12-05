import { phoneKey } from '../src/lib/phone.js'

// Brings rows from before the users / sales tables up to date. Safe to run on every start:
// it only touches orders that have no customer or no sale yet.

/** Every order without a customer gets one, found or made from its phone number (latest details win). */
async function linkCustomers(prisma) {
  const orders = await prisma.order.findMany({
    where: { userId: null },
    orderBy: { id: 'asc' },
    select: { id: true, customer: true, phone: true, address: true },
  })
  for (const o of orders) {
    const phone = phoneKey(o.phone)
    const user = await prisma.user.upsert({
      where: { phone },
      update: { name: o.customer, address: o.address },
      create: { name: o.customer, phone, address: o.address },
    })
    await prisma.order.update({ where: { id: o.id }, data: { userId: user.id } })
  }
  return orders.length
}

/** Every delivered order without a sale gets one (cash on delivery), dated when it was delivered. */
async function recordDeliveredSales(prisma) {
  const orders = await prisma.order.findMany({
    where: { status: 'DELIVERED', sale: null },
    select: {
      id: true, userId: true, subtotal: true, delivery: true, total: true, updatedAt: true,
      items: { select: { productId: true, name: true, category: true, price: true, qty: true } },
    },
  })
  for (const o of orders) {
    await prisma.sale.create({
      data: {
        channel: 'ONLINE', payment: 'CASH', orderId: o.id, userId: o.userId,
        subtotal: o.subtotal, delivery: o.delivery, total: o.total, createdAt: o.updatedAt,
        items: { create: o.items },
      },
    })
  }
  return orders.length
}

export async function backfill(prisma) {
  const linked = await linkCustomers(prisma)
  const sales = await recordDeliveredSales(prisma)
  if (linked || sales) console.log(`Backfill: ${linked} orders linked to customers, ${sales} sales recorded`)
}
