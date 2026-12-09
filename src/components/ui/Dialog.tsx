/* Accessible animated dialog: focus trap, Escape to close, scroll lock,
   role="dialog" + aria-modal. Wrap the call site in <AnimatePresence>. */
import { useEffect, useRef, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { springs, distance, durations } from '../../game/motion'

interface Props {
  labelledBy: string
  onClose?: () => void
  children: ReactNode
  className?: string
  /** Darker backdrop for dramatic moments. */
  dim?: 'normal' | 'heavy'
}

export function Dialog({ labelledBy, onClose, children, className = '', dim = 'normal' }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    const prevFocus = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const el = panel.current
    const focusables = () =>
      Array.from(
        el?.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])') ?? [],
      ).filter((n) => !n.hasAttribute('disabled'))
    // focus the first action after the enter animation starts
    const t = window.setTimeout(() => {
      const first = el?.querySelector<HTMLElement>('[data-autofocus]') ?? focusables()[0]
      first?.focus()
    }, 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && closeRef.current) {
        e.preventDefault()
        closeRef.current()
      }
      if (e.key === 'Tab') {
        const f = focusables()
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      // send focus back to the answer box if there is one, else where it was
      const target = document.querySelector<HTMLElement>('[data-return-focus]') ?? (prevFocus?.isConnected ? prevFocus : null)
      target?.focus?.()
    }
  }, [])

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4">
      <motion.div
        className={`absolute inset-0 ${dim === 'heavy' ? 'bg-[#05060f]/85' : 'bg-[#05060f]/65'} backdrop-blur-[2px]`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: durations.fast } }}
        onClick={onClose}
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`relative w-full max-h-[calc(100dvh-2rem)] overflow-y-auto ${className}`}
        initial={{ opacity: 0, scale: 0.92, y: distance.md, rotate: -1.5 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: distance.sm, transition: { duration: durations.fast } }}
        transition={springs.gentle}
      >
        {children}
      </motion.div>
    </div>
  )
}
