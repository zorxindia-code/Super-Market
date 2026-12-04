import { useEffect, useRef } from 'react'
import { animate, useInView } from 'motion/react'

export default function CountUp({ to, duration = 2, suffix = '', decimals = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const format = (v) => (decimals ? v.toFixed(decimals) : Math.round(v).toLocaleString('en-IN')) + suffix

  useEffect(() => {
    if (!inView) return
    const controls = animate(0, to, {
      duration,
      ease: 'easeOut',
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = format(v)
      },
    })
    return () => controls.stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, to, duration])

  return <span ref={ref}>{format(0)}</span>
}
