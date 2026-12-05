import { useRouter } from 'next/navigation'
import { deleteProduct, saveProduct } from '../server/actions/products.js'
import { callAction } from '../lib/callAction.js'

/**
 * Add / edit / delete through Server Actions. The list on screen is refetched afterwards, and
 * the database event refreshes every other open page. Failures throw an Error with per-field messages.
 */
export function useAdminProducts() {
  const router = useRouter()

  const check = (res) => {
    if (res?.unauthorized) router.replace('/admin/login')
    if (res?.error) throw Object.assign(new Error(res.error), { fields: res.fields || {} })
    return res
  }

  const save = async (form, id) => {
    if (id) form.set('id', String(id))
    return check(await callAction(saveProduct, form)).product
  }

  const remove = async (id) => check(await callAction(deleteProduct, id))

  return { save, remove }
}
