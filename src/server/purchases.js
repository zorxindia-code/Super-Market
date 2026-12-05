import 'server-only'
import { prisma } from './db.js'
import { fieldErrors } from './validation.js'
import { pageSchema, purchaseSchema } from './tradeValidation.js'

const PURCHASE_SELECT = {
  id: true, supplier: true, supplierPhone: true, invoiceNo: true, note: true, total: true, createdAt: true,
  items: { select: { productId: true, name: true, qty: true, cost: true }, orderBy: { id: 'asc' } },
}

const toPlainPurchase = (p) => ({
  ...p,
  total: Number(p.total),
  createdAt: p.createdAt.toISOString(),
  items: p.items.map((i) => ({ ...i, cost: Number(i.cost) })),
})

/** A problem the admin can fix: ends the transaction, nothing is saved. */
class PurchaseProblem extends Error {}

/**
 * Records stock bought from a supplier, in one transaction: every line's units go on the shelf and
 * the purchase is saved with its cost. Returns { purchase } or { error, fields }.
 */
export async function createPurchase(input) {
  const parsed = purchaseSchema.safeParse(input)
  if (!parsed.success) return { error: 'Please check the purchase', fields: fieldErrors(parsed.error) }
  const { items: lines, ...details } = parsed.data
  if (new Set(lines.map((l) => l.id)).size !== lines.length) return { error: 'Each product can only be on one line' }

  try {
    return await prisma.$transaction(async (tx) => {
      const found = await tx.product.findMany({ where: { id: { in: lines.map((l) => l.id) } }, select: { id: true, name: true } })
      const names = new Map(found.map((p) => [p.id, p.name]))
      const items = []
      for (const { id, qty, cost } of lines) {
        if (!names.has(id)) throw new PurchaseProblem('A product on this purchase was deleted. Please remove it.')
        await tx.product.update({ where: { id }, data: { stock: { increment: qty } } })
        items.push({ productId: id, name: names.get(id), qty, cost })
      }
      const total = items.reduce((s, i) => s + Math.round(i.cost * 100) * i.qty, 0) / 100
      const purchase = await tx.purchase.create({ data: { ...details, total, items: { create: items } }, select: PURCHASE_SELECT })
      return { purchase: toPlainPurchase(purchase) }
    })
  } catch (e) {
    if (e instanceof PurchaseProblem) return { error: e.message }
    throw e
  }
}

/** Purchases, newest first, a page at a time. */
export async function listPurchases(input) {
  const { offset, limit } = pageSchema.parse(input ?? {})
  const [items, total] = await prisma.$transaction([
    prisma.purchase.findMany({ select: PURCHASE_SELECT, orderBy: { id: 'desc' }, skip: offset, take: limit }),
    prisma.purchase.count(),
  ])
  return { items: items.map(toPlainPurchase), total }
}
