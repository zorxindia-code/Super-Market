import 'server-only'
import { z } from 'zod'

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
    category: z.string().trim().min(1, 'Pick a category').max(40), // must also exist (checked against the database on save)
    tag: z.string().trim().max(20).optional().transform((v) => v || null),
    featured: z.enum(['true', 'false']).optional().transform((v) => v === 'true'),
    stock: z.coerce.number().int('Whole units only').min(0, 'Cannot be negative').max(100000),
  })
  .strict()
  .refine((p) => p.mrp >= p.price, { message: 'MRP must be at least the price', path: ['mrp'] })

export const PRODUCT_FIELDS = ['name', 'unit', 'price', 'mrp', 'category', 'tag', 'featured', 'stock']

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(120),
  password: z.string().min(1).max(200),
})

export const idSchema = z.coerce.number().int().positive()

/** Checkout: what the customer typed, and the cart as { id, qty } (prices always come from the database). */
export const orderSchema = z.object({
  customer: z.string().trim().min(2, 'Please enter your name').max(80),
  phone: z.string().trim().regex(/^\+?[0-9 ()-]{7,20}$/, 'Please enter a valid phone number'),
  address: z.string().trim().min(5, 'Please enter your delivery address').max(200),
  items: z.array(z.object({ id: idSchema, qty: z.coerce.number().int().min(1).max(99) })).min(1, 'Your cart is empty').max(50),
  // Pinned on the map: the driver goes to this exact spot
  payment: z.enum(['CASH', 'CARD'], { error: 'Please choose how to pay' }).default('CASH'),
  location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }, { error: 'Please pin your delivery location on the map' }),
})

/** Turns a Zod error into { field: message } for the form. */
export const fieldErrors = (error) =>
  Object.fromEntries(error.issues.map((i) => [i.path.join('.') || 'form', i.message]))
