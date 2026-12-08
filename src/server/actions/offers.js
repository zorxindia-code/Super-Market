'use server'

import { prisma } from '../db.js'
import { getAdmin } from '../session.js'
import { safely } from '../safe.js'
import { productsChanged } from '../events.js'
import { listOffers } from '../offers.js'
import { getCategories } from '../categories.js'
import { fieldErrors, idSchema } from '../validation.js'
import { OFFER_FIELDS, offerSchema } from '../offerValidation.js'

// Server Actions are public endpoints: every one re-checks the admin session itself.
const DENIED = { error: 'Session expired, please log in again', unauthorized: true }
const FIX = 'Please fix the highlighted fields'

/** Add (no id) or edit an offer. Returns { offers } (the updated list) or { error, fields }. */
export async function saveOffer(formData) {
  return safely('saveOffer', () => save(formData))
}

async function save(formData) {
  if (!(await getAdmin())) return DENIED

  const id = formData.get('id') ? idSchema.safeParse(formData.get('id')) : null
  if (id && !id.success) return { error: 'Unknown offer' }
  const raw = Object.fromEntries(OFFER_FIELDS.filter((f) => formData.has(f)).map((f) => [f, formData.get(f)]))
  const parsed = offerSchema.safeParse(raw)
  if (!parsed.success) return { error: FIX, fields: fieldErrors(parsed.error) }
  const data = parsed.data

  if (data.category && !(await getCategories()).includes(data.category)) {
    return { error: FIX, fields: { category: 'That category no longer exists' } }
  }
  if (data.productId && !(await prisma.product.findUnique({ where: { id: data.productId }, select: { id: true } }))) {
    return { error: FIX, fields: { productId: 'That product no longer exists' } }
  }

  if (id) {
    const done = await prisma.offer.updateMany({ where: { id: id.data }, data })
    if (done.count === 0) return { error: 'That offer no longer exists' }
  } else {
    await prisma.offer.create({ data })
  }
  productsChanged() // the shop's prices and ribbons change with it
  return { offers: await listOffers() }
}

/** Deletes an offer. Returns { offers } (the updated list) or { error }. */
export async function deleteOffer(rawId) {
  return safely('deleteOffer', async () => {
    if (!(await getAdmin())) return DENIED
    const id = idSchema.safeParse(rawId)
    if (!id.success) return { error: 'Unknown offer' }
    const gone = await prisma.offer.deleteMany({ where: { id: id.data } })
    if (gone.count === 0) return { error: 'That offer no longer exists' }
    productsChanged()
    return { offers: await listOffers() }
  })
}
