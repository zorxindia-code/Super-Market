import { useEffect, useRef, useState } from 'react'
import { formatPrice } from '../../data/products.js'
import Panel, { Empty } from './Panel.jsx'

const H = 230
const PAD = { top: 12, right: 8, bottom: 26, left: 44 }
const MODES = { revenue: { label: 'Revenue', fmt: formatPrice }, orders: { label: 'Sales', fmt: (n) => `${n} sale${n === 1 ? '' : 's'}` } }

/** 1, 2 or 5 × 10ⁿ just above the largest value, so the gridlines land on round numbers. */
export function niceMax(v) {
  if (v <= 0) return 4
  const p = 10 ** Math.floor(Math.log10(v / 4))
  const step = [1, 2, 5, 10].map((m) => m * p).find((s) => s * 4 >= v)
  return step * 4
}
const dayLabel = (d) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
// Bar with 4px rounded top, flat on the baseline
const bar = (x, y, w, h) => (h < 1 ? '' : `M${x},${y + h}V${y + Math.min(4, h)}q0,-4 4,-4h${w - 8}q4,0 4,4V${y + h}Z`)

function useWidth() {
  const ref = useRef(null)
  const [w, setW] = useState(640)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w]
}

/** Daily revenue (or number of sales) for the last 14 days, one bar per UAE day, with a hover tooltip. */
export default function SalesChart({ daily, className }) {
  const [mode, setMode] = useState('revenue')
  const [hover, setHover] = useState(null)
  const [ref, width] = useWidth()
  const values = daily.map((d) => d[mode])
  const max = niceMax(Math.max(...values))
  const innerW = width - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const band = innerW / daily.length
  const bw = Math.max(6, Math.min(28, band * 0.6))
  const y = (v) => PAD.top + innerH - (v / max) * innerH
  const every = width < 480 ? 3 : 2
  const tick = (v) => (mode === 'revenue' && v >= 1000 ? `${v / 1000}k` : v)

  const toggle = (
    <div role="group" aria-label="Chart measure" className="flex rounded-lg bg-paper p-1 text-xs font-semibold">
      {Object.entries(MODES).map(([k, m]) => (
        <button key={k} aria-pressed={mode === k} onClick={() => setMode(k)} className={`rounded-md px-3 py-1.5 transition ${mode === k ? 'bg-white text-forest-dark shadow-sm' : 'text-ink/50 hover:text-ink'}`}>{m.label}</button>
      ))}
    </div>
  )
  const h = hover !== null && daily[hover]

  return (
    <Panel title="Sales, last 14 days" note={mode === 'revenue' ? 'Revenue per day, AED (UAE time)' : 'Orders per day (UAE time)'} action={toggle} className={className}>
      <div ref={ref} className="relative">
        <svg width={width} height={H} role="img" aria-label={`${MODES[mode].label} per day for the last 14 days`} onMouseLeave={() => setHover(null)}>
          {[0, 1, 2, 3, 4].map((i) => {
            const v = (max / 4) * i
            return (
              <g key={i}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} stroke={i ? '#e6f1e2' : '#cfe3c7'} />
                <text x={PAD.left - 8} y={y(v)} dy="0.32em" textAnchor="end" className="fill-ink/45 text-[11px] tabular-nums">{tick(v)}</text>
              </g>
            )
          })}
          {daily.map((d, i) => {
            const cx = PAD.left + band * i + band / 2
            return (
              <g key={d.day} onMouseEnter={() => setHover(i)}>
                <path d={bar(cx - bw / 2, y(d[mode]), bw, innerH + PAD.top - y(d[mode]))} className={hover === i ? 'fill-forest-dark' : 'fill-forest'} />
                <rect x={cx - band / 2} y={PAD.top} width={band} height={innerH} fill="transparent" />
                {i % every === (daily.length - 1) % every && (
                  <text x={cx} y={H - 8} textAnchor="middle" className="fill-ink/45 text-[11px]">{dayLabel(d.day)}</text>
                )}
              </g>
            )
          })}
        </svg>
        {h && (
          <div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg"
            style={{ left: Math.min(Math.max(PAD.left + band * hover + band / 2, 70), width - 70), top: y(h[mode]) - 8 }}
          >
            <p className="font-semibold">{dayLabel(h.day)}</p>
            <p>{formatPrice(h.revenue)} · {MODES.orders.fmt(h.orders)}</p>
          </div>
        )}
        {values.every((v) => v === 0) && (
          <div className="absolute inset-0 flex items-center justify-center pb-6"><Empty>No sales in the last 14 days yet. Delivered orders and counter sales appear here.</Empty></div>
        )}
      </div>
    </Panel>
  )
}
