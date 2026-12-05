import 'server-only'
import { prisma } from './db.js'
import { phoneKey } from '../lib/phone.js'
import { fieldErrors } from './validation.js'
import { counterSaleSchema, pageSchema } from './tradeValidation.js'
import { StockProblem, linesTotal, mergeLines, takeStock } from './stock.js'

const SALE_SELECT = {
  id: true, channel: true, payment: true, orderId: true, subtotal: true, delivery: true, total: true, createdAt: true,
  user: { select: { name: true, phone: true } },
  items: { select: { name: true, price: true, qty: true }, orderBy: { id: 'asc' } },
}

/** Decimals → numbers and dates → strings, so a sale can go to the browser. */
export const toPlainSale = (s) => ({
  ...s,
  subtotal: Number(s.subtotal),
  delivery: Number(s.delivery),
  total: Number(s.total),
  createdAt: s.createdAt.toISOString(),
  items: s.items.map((i) => ({ ...i, price: Number(i.price) })),
})

/**
 * Rings up a walk-in sale in one transaction: stock is taken (never below zero), the customer is
 * saved if a phone number was given, and the sale is recorded. Returns { sale } or { error, fields }.
 */
export async function createCounterSale(input) {
  const parsed = counterSaleSchema.safeParse(input)
  if (!parsed.success) return { error: 'Please check the sale', fields: fieldErrors(parsed.error) }
  const { payment, customer, phone } = parsed.data

  try {
    return await prisma.$transaction(async (tx) => {
      const items = await takeStock(tx, mergeLines(parsed.data.items))
      const total = linesTotal(items)
      const user = phone
        ? await tx.user.upsert({
            where: { phone: phoneKey(phone) },
            update: customer ? { name: customer } : {},
            create: { name: customer ?? 'Walk-in customer', phone: phoneKey(phone) },
            select: { id: true },
          })
        : null
      const sale = await tx.sale.create({
        data: { channel: 'COUNTER', payment, userId: user?.id, subtotal: total, total, items: { create: items } },
        select: SALE_SELECT,
      })
      return { sale: toPlainSale(sale) }
    })
  } catch (e) {
    if (e instanceof StockProblem) return { error: e.message }
    throw e
  }
}

/** Every sale (delivered orders and counter sales), newest first, a page at a time. */
export async function listSales(input) {
  const { offset, limit } = pageSchema.parse(input ?? {})
  const [items, total] = await prisma.$transaction([
    prisma.sale.findMany({ select: SALE_SELECT, orderBy: { id: 'desc' }, skip: offset, take: limit }),
    prisma.sale.count(),
  ])
  return { items: items.map(toPlainSale), total }
}
