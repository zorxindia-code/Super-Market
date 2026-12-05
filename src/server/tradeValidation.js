import { z } from 'zod'
import { idSchema } from './validation.js'

const phone = z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, 'Please enter a valid phone number')
// An optional text field: empty means "not given"
const optional = (schema) => z.union([z.literal('').transform(() => undefined), schema]).optional()
// Rounded to fils in decimal (1.255 → 1.26; plain v * 100 would give 125.4999… and round down)
const money = z.coerce.number().min(0.01, 'Enter an amount').max(100000).transform((v) => Math.round(Number(`${v}e2`)) / 100)

/** A walk-in sale at the till: products and quantities (prices come from the database). */
export const counterSaleSchema = z
  .object({
    items: z.array(z.object({ id: idSchema, qty: z.coerce.number().int().min(1).max(999) })).min(1, 'Add at least one product').max(60),
    payment: z.enum(['CASH', 'CARD']),
    customer: optional(z.string().trim().min(2, 'At least 2 characters').max(80)),
    phone: optional(phone),
  })
  .refine((v) => !v.customer || v.phone, { path: ['phone'], message: 'Add the phone number to save the customer' })

/** Stock bought from a supplier: each line is a product, how many units and the cost price per unit. */
export const purchaseSchema = z.object({
  supplier: z.string().trim().min(2, 'Enter the supplier').max(80),
  supplierPhone: optional(phone),
  invoiceNo: optional(z.string().trim().max(40)),
  note: optional(z.string().trim().max(200)),
  items: z
    .array(z.object({ id: idSchema, qty: z.coerce.number().int().min(1, 'At least 1').max(100000), cost: money }))
    .min(1, 'Add at least one product')
    .max(100),
})

/** The list pages: newest first, a page at a time. */
export const pageSchema = z.object({
  offset: z.coerce.number().int().min(0).max(100000).catch(0),
  limit: z.coerce.number().int().min(1).max(50).catch(20),
})
