import 'server-only'
import { z } from 'zod'
import { CATEGORIES } from '../data/products.js'

// Form fields arrive as strings, so numbers and booleans are coerced. Money is AED with up to 2 decimals.
const money = z.coerce
  .number()
  .min(0.05, 'At least AED 0.05')
  .max(100000)
  .refine((v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-6, 'Use at most 2 decimals (fils)')
  .transform((v) => Math.round(v * 100) / 100)

export const productSchema = z
  .object({
    name: z.string().trim().min(2).max(80),
    unit: z.string().trim().min(1).max(40),
    price: money,
    mrp: money,
    category: z.enum(CATEGORIES.map((c) => c.name)),
    tag: z.string().trim().max(20).optional().transform((v) => v || null),
    featured: z.enum(['true', 'false']).optional().transform((v) => v === 'true'),
  })
  .strict()
  .refine((p) => p.mrp >= p.price, { message: 'MRP must be at least the price', path: ['mrp'] })

export const PRODUCT_FIELDS = ['name', 'unit', 'price', 'mrp', 'category', 'tag', 'featured']

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(1).max(200),
})

export const idSchema = z.coerce.number().int().positive()

/** Turns a Zod error into { field: message } for the form. */
export const fieldErrors = (error) =>
  Object.fromEntries(error.issues.map((i) => [i.path.join('.') || 'form', i.message]))
