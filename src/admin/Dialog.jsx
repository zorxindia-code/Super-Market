import { motion } from 'motion/react'
import { useLockScroll } from '../hooks/useLockScroll.js'

/**
 * The shell both admin dialogs share.
 * Phones get a bottom sheet the full width of the screen, clear of the home indicator;
 * from `sm` up it becomes a centred card. `width` sets how wide that card may grow.
 */
export default function Dialog({ labelledBy, role = 'dialog', width = 'sm:max-w-md', onClose, className = '', children }) {
  useLockScroll(true, onClose)
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-end sm:place-items-center sm:p-4 md:p-6"
      role={role}
      aria-modal="true"
      aria-labelledby={labelledBy}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-ink/50 backdrop-blur-[2px]"
      />
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className={`relative flex max-h-[90svh] w-full flex-col overflow-hidden rounded-t-3xl bg-white sm:max-h-[85svh] sm:rounded-3xl ${width} ${className}`}
      >
        {children}
        {/* Clear of the phone's home indicator. A spacer, not padding: padding here would override the padding a dialog passes in className */}
        <div aria-hidden="true" className="h-[env(safe-area-inset-bottom)] shrink-0 sm:hidden" />
      </motion.div>
    </div>
  )
}
