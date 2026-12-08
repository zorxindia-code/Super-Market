import { useRouter } from 'next/navigation'
import { deleteOffer, saveOffer } from '../../server/actions/offers.js'
import { callAction } from '../../lib/callAction.js'

/**
 * Add / edit / delete through Server Actions; each returns the whole updated list.
 * Failures throw an Error with per-field messages (`fields`) for the form.
 */
export function useAdminOffers() {
  const router = useRouter()

  const check = (res) => {
    if (res?.unauthorized) router.replace('/admin/login')
    if (res?.error) throw Object.assign(new Error(res.error), { fields: res.fields || {} })
    return res.offers
  }

  const save = async (form, id) => {
    if (id) form.set('id', String(id))
    return check(await callAction(saveOffer, form))
  }

  const remove = async (id) => check(await callAction(deleteOffer, id))

  return { save, remove }
}
