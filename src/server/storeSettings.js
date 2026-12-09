import 'server-only'
import { z } from 'zod'
import { prisma } from './db.js'
import { DEFAULT_DELIVERY } from '../data/delivery.js'

// AED with at most 2 decimals (fils); form fields arrive as strings, and an empty one is not 0
const aed = (max) =>
  z.coerce
    .number({ error: 'Enter an amount' })
    .min(0, 'Cannot be negative')
    .max(max, `At most AED ${max}`)
    .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, 'Use at most 2 decimals (fils)')
    .transform((v) => Math.round(v * 100) / 100)

export const deliverySchema = z
  .object({
    fee: z.preprocess((v) => (v === '' ? undefined : v), aed(1000)),
    // Empty = never free
    freeFrom: z.preprocess((v) => (v === '' || v == null ? null : v), aed(100000).nullable()),
  })
  .strict()

/** The delivery rule in force: { fee, freeFrom } in AED (freeFrom null = never free). db may be a transaction. */
export async function getDelivery(db = prisma) {
  const row = await db.storeSettings.findUnique({ where: { id: 1 } })
  if (!row) return { ...DEFAULT_DELIVERY }
  return { fee: Number(row.deliveryFee), freeFrom: row.freeDeliveryFrom == null ? null : Number(row.freeDeliveryFrom) }
}

/** Saves a new rule. Returns { delivery } or { error, fields }. */
export async function saveDelivery(input) {
  const parsed = deliverySchema.safeParse(input ?? {})
  if (!parsed.success) {
    return { error: 'Please fix the highlighted fields', fields: Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])) }
  }
  const { fee, freeFrom } = parsed.data
  const data = { deliveryFee: fee, freeDeliveryFrom: freeFrom }
  await prisma.storeSettings.upsert({ where: { id: 1 }, update: data, create: { id: 1, ...data } })
  return { delivery: { fee, freeFrom } }
}
