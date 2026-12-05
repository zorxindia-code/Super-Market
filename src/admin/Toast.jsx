import { useCallback, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CircleAlert, CircleCheck } from 'lucide-react'

/** Small message that pops up at the bottom and hides itself after a few seconds. */
export function useToast() {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const show = useCallback((text, type = 'ok') => {
    clearTimeout(timer.current)
    setToast({ text, type, key: Date.now() })
    timer.current = setTimeout(() => setToast(null), 3200)
  }, [])
  return [toast, show]
}

export function Toast({ toast }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.key}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20 }}
            className={`flex items-center gap-2.5 rounded-2xl px-5 py-3 text-sm font-medium text-white shadow-xl ${toast.type === 'ok' ? 'bg-forest-dark' : 'bg-red-600'}`}
          >
            {toast.type === 'ok' ? <CircleCheck size={18} className="text-citrus" /> : <CircleAlert size={18} />} {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
