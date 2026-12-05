import 'server-only'
import { z } from 'zod'
import { prisma } from './db.js'
import { cached } from './productCache.js'
import { CATEGORIES } from '../data/products.js'

/** The shop's starting categories: put in the table the first time it is empty, and used if the database is down. */
export const BUILT_IN = CATEGORIES.map((c) => c.name)

/** A new category's name: letters, numbers, spaces and & , ' - only (it shows in menus and URLs). */
export const categoryName = z
  .string()
  .trim()
  .min(2, 'At least 2 characters')
  .max(40, 'At most 40 characters')
  .regex(/^[\p{L}\p{N} &,'-]+$/u, "Use letters, numbers, spaces and & , ' - only")
  .transform((v) => v.replace(/\s+/g, ' '))

async function load() {
  let rows = await prisma.category.findMany({ orderBy: { id: 'asc' }, select: { name: true } })
  if (rows.length === 0) {
    await prisma.category.createMany({ data: BUILT_IN.map((name) => ({ name })), skipDuplicates: true })
    rows = await prisma.category.findMany({ orderBy: { id: 'asc' }, select: { name: true } })
  }
  return rows.map((r) => r.name)
}

/**
 * Category names in the order they were added. Cached with the products (cleared on every
 * product / category change); falls back to the built-in list if the database can't be reached.
 */
export function getCategories() {
  return cached('categories', load).catch((e) => {
    console.error('[categories] database unavailable, using the built-in list:', e.message)
    return BUILT_IN
  })
}

/** For the admin: every category with how many products use it (deleting is only allowed at 0). */
export async function categoriesWithCounts() {
  const [names, groups] = await Promise.all([
    load(),
    prisma.product.groupBy({ by: ['category'], _count: { _all: true } }),
  ])
  const counts = new Map(groups.map((g) => [g.category, g._count._all]))
  return names.map((name) => ({ name, products: counts.get(name) ?? 0 }))
}
