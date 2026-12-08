import 'server-only'
import { z } from 'zod'

// <input type="date"> gives "YYYY-MM-DD"; stored as that calendar day (a date-only column)
const day = (msg) =>
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, msg)
    .transform((s) => new Date(`${s}T00:00:00Z`))
    .refine((d) => !Number.isNaN(d.getTime()), msg)

const optional = (max) => z.string().trim().max(max).optional().transform((v) => v || null)

/**
 * An offer from the admin form (all strings). `target` says what it covers: the whole store,
 * one category (`category`) or one product (`productId`). The result is the stored shape.
 */
export const offerSchema = z
  .object({
    title: z.string().trim().min(2, 'At least 2 characters').max(60, 'At most 60 characters'),
    description: optional(200),
    discount: z.coerce.number().int('Whole percent only').min(1, 'At least 1%').max(90, 'At most 90%'),
    target: z.enum(['store', 'category', 'product'], 'Pick what the offer covers'),
    category: optional(40),
    productId: z.coerce.number().int().positive().optional().catch(undefined),
    startsAt: day('Pick a start date'),
    endsAt: day('Pick an end date'),
    active: z.enum(['true', 'false']).optional().transform((v) => v !== 'false'),
  })
  .strict()
  .superRefine((o, ctx) => {
    if (o.endsAt < o.startsAt) ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'Ends before it starts' })
    if (o.target === 'category' && !o.category) ctx.addIssue({ code: 'custom', path: ['category'], message: 'Pick a category' })
    if (o.target === 'product' && !o.productId) ctx.addIssue({ code: 'custom', path: ['productId'], message: 'Pick a product' })
  })
  .transform(({ target, category, productId, ...o }) => ({
    ...o,
    category: target === 'category' ? category : null,
    productId: target === 'product' ? productId : null,
  }))

export const OFFER_FIELDS = ['title', 'description', 'discount', 'target', 'category', 'productId', 'startsAt', 'endsAt', 'active']
