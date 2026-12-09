import { useId } from 'react'
import { Banknote, CreditCard } from 'lucide-react'

const OPTIONS = [
  { id: 'CASH', icon: Banknote, title: 'Cash on delivery', text: 'Pay when your order arrives' },
  { id: 'CARD', icon: CreditCard, title: 'Pay by card', text: 'Visa or Mastercard, on Stripe’s secure page' },
]

/** Cash on delivery or card. cardOn is false until the shop has set up Stripe. */
export default function PaymentChoice({ value, onChange, cardOn }) {
  const name = useId()
  return (
    <fieldset>
      <legend className="text-sm font-medium text-ink/80">Payment</legend>
      <div className="mt-1 grid gap-2">
        {OPTIONS.map(({ id, icon: Icon, title, text }) => {
          const off = id === 'CARD' && !cardOn
          const on = value === id
          return (
            <label
              key={id}
              className={`flex items-center gap-3 rounded-lg border px-3.5 py-3 text-sm transition ${on ? 'border-forest bg-lime-light/30 ring-2 ring-forest/15' : 'border-sage bg-white'} ${off ? 'cursor-not-allowed opacity-50' : 'cursor-pointer hover:border-forest/50'}`}
            >
              <input type="radio" name={name} value={id} checked={on} disabled={off} onChange={() => onChange(id)} className="size-4 accent-forest" />
              <Icon size={20} className="shrink-0 text-forest" />
              <span>
                <span className="block font-medium text-ink">{title}</span>
                <span className="text-xs text-ink/55">{off ? 'Not available yet' : text}</span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
