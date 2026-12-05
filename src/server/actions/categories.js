'use server'

import { refresh } from 'next/cache'
import { prisma } from '../db.js'
import { getAdmin } from '../session.js'
import { productsChanged } from '../events.js'
import { safely } from '../safe.js'
import { categoriesWithCounts, categoryName } from '../categories.js'

// Server Actions are public endpoints: every one re-checks the admin session itself.
const DENIED = { error: 'Session expired, please log in again', unauthorized: true }

/** Clears the cached lists on this server and tells open pages (the shop's filters update too). */
function changed() {
  productsChanged()
  refresh()
}

/** Every category with its product count. */
export async function listCategories() {
  return safely('listCategories', async () => {
    if (!(await getAdmin())) return DENIED
    return { categories: await categoriesWithCounts() }
  })
}

/** Adds a category. Names are unique, ignoring capitals ("fruits" = "Fruits"). */
export async function addCategory(rawName) {
  return safely('addCategory', async () => {
    if (!(await getAdmin())) return DENIED
    const parsed = categoryName.safeParse(rawName)
    if (!parsed.success) return { error: parsed.error.issues[0].message }
    const name = parsed.data
    const clash = await prisma.category.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } })
    if (clash) return { error: `“${clash.name}” already exists` }
    await prisma.category.create({ data: { name } })
    changed()
    return { name, categories: await categoriesWithCounts() }
  })
}

/**
 * Renames a category. Its products move with it, and so do past order lines, so sales by
 * category stay in one row. Changing only the capitals of its own name is allowed.
 */
export async function renameCategory(rawOld, rawName) {
  return safely('renameCategory', async () => {
    if (!(await getAdmin())) return DENIED
    const old = typeof rawOld === 'string' ? rawOld : ''
    const parsed = categoryName.safeParse(rawName)
    if (!parsed.success) return { error: parsed.error.issues[0].message }
    const name = parsed.data
    if (name === old) return { name, categories: await categoriesWithCounts() }
    const clash = await prisma.category.findFirst({ where: { name: { equals: name, mode: 'insensitive' }, NOT: { name: old } } })
    if (clash) return { error: `“${clash.name}” already exists` }
    const moved = await prisma.$transaction(async (tx) => {
      const row = await tx.category.updateMany({ where: { name: old }, data: { name } })
      if (row.count === 0) return false
      await tx.product.updateMany({ where: { category: old }, data: { category: name } })
      await tx.orderItem.updateMany({ where: { category: old }, data: { category: name } })
      return true
    })
    if (!moved) return { error: 'That category no longer exists' }
    changed()
    return { name, categories: await categoriesWithCounts() }
  })
}

/** Deletes a category, but only one no product uses (move or delete those products first). */
export async function deleteCategory(rawName) {
  return safely('deleteCategory', async () => {
    if (!(await getAdmin())) return DENIED
    const name = typeof rawName === 'string' ? rawName : ''
    const used = await prisma.product.count({ where: { category: name } })
    if (used > 0) return { error: `${used} product${used === 1 ? ' uses' : 's use'} “${name}”. Move them to another category first.` }
    const gone = await prisma.category.deleteMany({ where: { name } })
    if (gone.count === 0) return { error: 'That category no longer exists' }
    changed()
    return { categories: await categoriesWithCounts() }
  })
}
