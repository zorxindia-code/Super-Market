'use server'

import { refresh } from 'next/cache'
import { prisma } from '../db.js'
import { getAdmin } from '../session.js'
import { productsChanged } from '../events.js'
import { safely } from '../safe.js'
import { PRODUCT_SELECT, toPlain } from '../products.js'
import { getCategories } from '../categories.js'
import { removeImage, saveImage } from '../uploads.js'
import { PRODUCT_FIELDS, fieldErrors, idSchema, productSchema } from '../validation.js'

// Server Actions are public endpoints: every one re-checks the admin session itself.
const DENIED = { error: 'Session expired, please log in again', unauthorized: true }

/**
 * Read-your-own-writes on this server straight away (clears the cache, tells open pages).
 * The database trigger also broadcasts the change, which reaches every other server instance.
 */
function refreshShop() {
  productsChanged()
  refresh() // the admin's own page (stats) comes back fresh in this action's response
}

/** Add (no id) or edit a product. Returns { product } or { error, fields }. */
export async function saveProduct(formData) {
  return safely('saveProduct', () => save(formData))
}

async function save(formData) {
  if (!(await getAdmin())) return DENIED

  const id = formData.get('id') ? idSchema.safeParse(formData.get('id')) : null
  if (id && !id.success) return { error: 'Unknown product' }
  const raw = Object.fromEntries(PRODUCT_FIELDS.filter((f) => formData.has(f)).map((f) => [f, formData.get(f)]))
  const parsed = productSchema.safeParse(raw)
  if (!parsed.success) return { error: 'Please fix the highlighted fields', fields: fieldErrors(parsed.error) }
  if (!(await getCategories()).includes(parsed.data.category)) {
    return { error: 'Please fix the highlighted fields', fields: { category: 'That category no longer exists' } }
  }

  const existing = id && (await prisma.product.findUnique({ where: { id: id.data } }))
  if (id && !existing) return { error: 'That product no longer exists' }

  const file = formData.get('image')
  let image = existing?.image
  let uploaded = null
  if (file && typeof file === 'object' && file.size > 0) {
    const saved = await saveImage(file)
    if (saved.error) return { error: saved.error, fields: { image: saved.error } }
    image = uploaded = saved.url
  }
  if (!image) return { error: 'Please add a photo', fields: { image: 'Please add a photo' } }

  const data = { ...parsed.data, image }
  let product
  try {
    product = existing
      ? await prisma.product.update({ where: { id: existing.id }, data, select: PRODUCT_SELECT })
      : await prisma.product.create({ data, select: PRODUCT_SELECT })
  } catch (e) {
    removeImage(uploaded) // don't leave an orphan photo behind
    throw e
  }
  if (existing && existing.image !== image) removeImage(existing.image)

  refreshShop()
  return { product: toPlain(product) }
}

export async function deleteProduct(rawId) {
  return safely('deleteProduct', () => remove(rawId))
}

async function remove(rawId) {
  if (!(await getAdmin())) return DENIED
  const id = idSchema.safeParse(rawId)
  if (!id.success) return { error: 'Unknown product' }
  const gone = await prisma.product.delete({ where: { id: id.data } }).catch(() => null)
  if (!gone) return { error: 'That product no longer exists' }
  removeImage(gone.image)
  refreshShop()
  return { ok: true }
}
