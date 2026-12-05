import { describe, expect, it } from 'vitest'
import { fieldErrors, idSchema, loginSchema, productSchema } from '../src/server/validation.js'

const good = { name: 'Mango', unit: '1 kg', price: '7.95', mrp: '9.70', category: 'Fruits', tag: '', featured: 'true', stock: '25' }

describe('productSchema', () => {
  it('coerces form strings into the stored shape', () => {
    expect(productSchema.parse(good)).toEqual({ name: 'Mango', unit: '1 kg', price: 7.95, mrp: 9.7, category: 'Fruits', tag: null, featured: true, stock: 25 })
  })
  it('rejects a price above the MRP, on the mrp field', () => {
    const r = productSchema.safeParse({ ...good, price: '12' })
    expect(r.success).toBe(false)
    expect(fieldErrors(r.error)).toHaveProperty('mrp')
  })
  it('accepts fils but not fractions of a fil, zero or negative amounts', () => {
    expect(productSchema.safeParse({ ...good, price: '0.3', mrp: '0.30' }).success).toBe(true)
    expect(productSchema.safeParse({ ...good, price: '7.955' }).success).toBe(false)
    expect(productSchema.safeParse({ ...good, price: '0' }).success).toBe(false)
    expect(productSchema.safeParse({ ...good, price: '-5' }).success).toBe(false)
  })
  it('rejects a missing or overlong category and extra fields (unknown names are checked against the database on save)', () => {
    expect(productSchema.safeParse({ ...good, category: ' ' }).success).toBe(false)
    expect(productSchema.safeParse({ ...good, category: 'x'.repeat(41) }).success).toBe(false)
    expect(productSchema.safeParse({ ...good, role: 'ADMIN' }).success).toBe(false)
  })
})

describe('loginSchema / idSchema', () => {
  it('normalises the email', () => {
    expect(loginSchema.parse({ email: '  Admin@Shop.COM ', password: 'x' }).email).toBe('admin@shop.com')
  })
  it('rejects bad emails and ids', () => {
    expect(loginSchema.safeParse({ email: 'nope', password: 'x' }).success).toBe(false)
    expect(idSchema.safeParse('-1').success).toBe(false)
    expect(idSchema.safeParse('1 OR 1=1').success).toBe(false)
    expect(idSchema.parse('42')).toBe(42)
  })
})
