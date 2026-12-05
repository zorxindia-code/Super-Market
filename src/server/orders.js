import 'server-only'
import { prisma } from './db.js'
import { deliveryFee } from '../data/delivery.js'
import { phoneKey } from '../lib/phone.js'
import { fieldErrors, orderSchema } from './validation.js'
import { StockProblem, linesTotal, mergeLines, takeStock } from './stock.js'

const fils = (aed) => Math.round(Number(aed) * 100)

/**
 * Places an order in one transaction: prices come from the database, each line takes stock only
 * if enough is left (so two shoppers can never buy the last unit twice), then the customer and
 * the order are saved. Returns { order: { id, total } } or { error, fields }.
 */
export async function createOrder(input) {
  const parsed = orderSchema.safeParse(input)
  if (!parsed.success) return { error: 'Please check your details', fields: fieldErrors(parsed.error) }
  const { customer, phone, address } = parsed.data

  try {
    return await prisma.$transaction(async (tx) => {
      const items = await takeStock(tx, mergeLines(parsed.data.items))
      const subtotal = linesTotal(items)
      const delivery = deliveryFee(subtotal)
      const total = (fils(subtotal) + fils(delivery)) / 100
      // The customer is found by phone (or made); their latest name and address are kept
      const user = await tx.user.upsert({
        where: { phone: phoneKey(phone) },
        update: { name: customer, address },
        create: { name: customer, phone: phoneKey(phone), address },
        select: { id: true },
      })
      const order = await tx.order.create({
        data: { userId: user.id, customer, phone, address, subtotal, delivery, total, items: { create: items } },
        select: { id: true },
      })
      return { order: { id: order.id, total } }
    })
  } catch (e) {
    if (e instanceof StockProblem) return { error: e.message }
    throw e
  }
}
