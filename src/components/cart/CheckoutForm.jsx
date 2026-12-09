import { useEffect, useState } from 'react'
import { ArrowLeft, LoaderCircle, PackageCheck } from 'lucide-react'
import { placeOrder } from '../../server/actions/orders.js'
import { addressAt } from '../../server/actions/geocode.js'
import { paymentOptions } from '../../server/actions/payments.js'
import { useCart } from '../../context/CartContext.jsx'
import PaymentChoice from './PaymentChoice.jsx'
import { callAction } from '../../lib/callAction.js'
import { formatPrice } from '../../data/products.js'
import { deliveryFee } from '../../data/delivery.js'
import { useDelivery } from '../../hooks/useDelivery.js'
import { useAccount } from '../../hooks/useAccount.js'
import { askLogin } from '../../hooks/loginPrompt.js'
import { countryCodes, joinPhone } from '../../data/countryCodes.js'
import PhoneInput from './PhoneInput.jsx'
import LocationField from './LocationField.jsx'

const box = 'mt-1 w-full rounded-lg border bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-forest focus:ring-4 focus:ring-forest/10'

function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-ink/80">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  )
}

/** Delivery details + "Place order" (cash on delivery). The server re-prices the cart and takes the stock. */
export default function CheckoutForm({ items, subtotal, onBack, onPlaced }) {
  const account = useAccount()
  const [values, setValues] = useState({ customer: account?.name ?? '', code: countryCodes[0].code, phone: '', address: '', location: null, payment: 'CASH' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [finding, setFinding] = useState(false) // looking up the address of the pin
  const [cardOn, setCardOn] = useState(false)
  const { clear } = useCart()
  useEffect(() => {
    callAction(paymentOptions).then((o) => setCardOn(Boolean(o?.card)))
  }, [])
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }))
  const cls = (k) => `${box} ${errors[k] ? 'border-red-300' : 'border-sage'}`
  const total = subtotal + deliveryFee(subtotal, useDelivery())

  // The pin comes first: it fills in the address, which the shopper then completes (flat, villa…)
  const pin = async (location) => {
    setValues((v) => ({ ...v, location }))
    setErrors((e) => ({ ...e, location: undefined, address: undefined }))
    if (!location) return
    setFinding(true)
    const res = await callAction(addressAt, location)
    setFinding(false)
    if (res?.address) setValues((v) => ({ ...v, address: res.address }))
    else setErrors((e) => ({ ...e, address: res?.error || 'Couldn’t look up the address. Please type it.' }))
  }

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    const { code, ...details } = values
    const res = await callAction(placeOrder, { ...details, phone: joinPhone(code, values.phone), items: items.map((i) => ({ id: i.id, qty: i.qty })) })
    if (res?.payUrl) {
      clear() // the order holds the stock now; paying happens on Stripe's page
      return window.location.assign(res.payUrl)
    }
    setBusy(false)
    if (res?.order) return onPlaced(res.order)
    if (res?.needLogin) askLogin(res.error) // logged out meanwhile (e.g. in another tab)
    setErrors({ ...res?.fields, form: res?.error || 'Could not place the order. Please try again.' })
  }

  return (
    <form onSubmit={submit} className="flex flex-1 flex-col overflow-hidden">
      <div data-lenis-prevent className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        <button type="button" onClick={onBack} className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline">
          <ArrowLeft size={15} /> Back to cart
        </button>
        <Field label="Full name" error={errors.customer}><input required autoComplete="name" maxLength={80} value={values.customer} onChange={set('customer')} className={cls('customer')} /></Field>
        <Field label="Phone" error={errors.phone}>
          <PhoneInput code={values.code} number={values.phone} invalid={errors.phone} onCode={(code) => setValues((v) => ({ ...v, code }))} onNumber={(phone) => setValues((v) => ({ ...v, phone }))} />
        </Field>
        <div>
          <span className="text-sm font-medium text-ink/80">Delivery location</span>
          <div className="mt-1"><LocationField value={values.location} onChange={pin} /></div>
          {(errors.location || errors['location.lat']) && <span className="mt-1 block text-xs text-red-600">{errors.location || 'Please pin your location again'}</span>}
        </div>
        <Field label="Delivery address" error={errors.address}>
          <textarea
            required rows={3} autoComplete="street-address" maxLength={200} value={values.address} onChange={set('address')}
            disabled={!values.location || finding}
            placeholder={finding ? 'Finding the address…' : values.location ? 'Add your flat or villa number' : 'Pin your location on the map first'}
            className={`${cls('address')} resize-none disabled:cursor-not-allowed disabled:bg-paper disabled:text-ink/50`}
          />
        </Field>
        <PaymentChoice value={values.payment} onChange={(payment) => setValues((v) => ({ ...v, payment }))} cardOn={cardOn} />
        {errors.form && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{errors.form}</p>}
      </div>
      <footer className="border-t border-lime-light bg-paper px-6 py-5">
        <div className="flex justify-between text-lg font-semibold text-forest"><span>Total to pay</span><span>{formatPrice(total)}</span></div>
        <button disabled={busy || !values.location || finding} className="btn mt-4 w-full justify-center bg-forest text-white hover:bg-forest-dark disabled:opacity-60">
          {busy ? <LoaderCircle size={16} className="animate-spin" /> : <PackageCheck size={16} />} {values.payment === 'CARD' ? 'Continue to payment' : 'Place order'}
        </button>
        {!values.location && <p className="mt-2 text-center text-xs text-ink/55">Pin your delivery location to place the order.</p>}
      </footer>
    </form>
  )
}
