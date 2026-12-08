import { ChevronDown } from 'lucide-react'
import { countryCodes } from '../../data/countryCodes.js'

/** Country code picker + local number, side by side in one bordered box. */
export default function PhoneInput({ code, number, onCode, onNumber, invalid }) {
  return (
    <div
      className={`mt-1 flex w-full overflow-hidden rounded-lg border bg-white transition focus-within:border-forest focus-within:ring-4 focus-within:ring-forest/10 ${invalid ? 'border-red-300' : 'border-sage'}`}
    >
      <div className="relative shrink-0 border-r border-sage bg-paper">
        <select
          aria-label="Country code"
          autoComplete="tel-country-code"
          value={code}
          onChange={(e) => onCode(e.target.value)}
          className="h-full cursor-pointer appearance-none bg-transparent py-2.5 pl-3 pr-8 text-base outline-none"
        >
          {countryCodes.map((c) => (
            <option key={c.code} value={c.code} title={c.name}>{c.flag} {c.code}</option>
          ))}
        </select>
        <ChevronDown size={15} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink/50" />
      </div>
      <input
        required
        type="tel"
        autoComplete="tel-national"
        inputMode="tel"
        maxLength={15}
        placeholder="50 123 4567"
        value={number}
        onChange={(e) => onNumber(e.target.value)}
        className="min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-base outline-none"
      />
    </div>
  )
}
