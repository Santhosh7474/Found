import { AnimatePresence, motion, useInView, useReducedMotion } from 'framer-motion'
import { CheckCircle2, Info, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Item, ReportType } from '../lib/types'
import { AVATAR_TONE, CATEGORY_ICON, cn, initials } from '../lib/utils'

/* ───────────────────────── Logo ───────────────────────── */
export function Logo({ light = false, className = '' }: { light?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 40 40" className="h-8 w-8 shrink-0" aria-hidden>
        <rect width="40" height="40" rx="10" fill={light ? '#F7F6F2' : '#214D40'} />
        <path d="M11 9h14l6 6v16H11z" fill={light ? '#214D40' : '#F7F6F2'} />
        <circle cx="25" cy="15" r="2.2" fill={light ? '#F7F6F2' : '#214D40'} />
        <path d="M15.5 21h9M15.5 25.5h6" stroke="#F29A62" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
      <span className={cn('font-display text-[22px] font-extrabold tracking-[-0.06em]', light ? 'text-paper' : 'text-ink')}>
        FOUND<span className="text-orange">.</span>
      </span>
    </span>
  )
}

/* ───────────────────────── Reveal ───────────────────────── */
export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = 'div',
}: {
  children: ReactNode
  delay?: number
  y?: number
  className?: string
  as?: 'div' | 'section' | 'li' | 'span'
}) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </M>
  )
}

/* ───────────────────────── Counter ───────────────────────── */
export function Counter({ value, duration = 1600, suffix = '' }: { value: number; duration?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [display, setDisplay] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    if (!inView) return
    const start = performance.now()
    const a = from.current
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const e = 1 - Math.pow(1 - p, 4)
      setDisplay(Math.round(a + (value - a) * e))
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = value
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration])
  return (
    <span ref={ref} className="tabular-nums">
      {display}
      {suffix}
    </span>
  )
}

/* ───────────────────────── Badges ───────────────────────── */
export function TypeBadge({ type, className }: { type: ReportType; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em]',
        type === 'found' ? 'bg-forest text-white' : 'bg-orange text-ink',
        className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', type === 'found' ? 'bg-mint' : 'bg-ink')} />
      {type}
    </span>
  )
}

export function Pill({ children, tone, className }: { children: ReactNode; tone: string; className?: string }) {
  return <span className={cn('inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold', tone, className)}>{children}</span>
}

/* ───────────────────────── Item image ───────────────────────── */
export function ItemImage({ item, className, imgClassName }: { item: Pick<Item, 'image' | 'category' | 'title' | 'ref'>; className?: string; imgClassName?: string }) {
  const [broken, setBroken] = useState(false)
  const Icon = CATEGORY_ICON[item.category]
  if (!item.image || broken) {
    return (
      <div className={cn('relative flex items-center justify-center overflow-hidden bg-sage grid-paper', className)}>
        <div className="flex flex-col items-center gap-3 text-forest">
          <div className="relative flex h-20 w-20 items-center justify-center rounded-[22px] border border-forest/15 bg-paper shadow-[0_10px_30px_-12px_rgba(23,35,33,0.35)]">
            <Icon className="h-9 w-9" strokeWidth={1.4} />
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-forest/60">No photo · {item.ref}</span>
        </div>
      </div>
    )
  }
  return (
    <div className={cn('overflow-hidden bg-[#F2F1EC]', className)}>
      <img
        src={item.image}
        alt={item.title}
        loading="lazy"
        onError={() => setBroken(true)}
        className={cn('h-full w-full object-cover', imgClassName)}
      />
    </div>
  )
}

/* ───────────────────────── Avatar ───────────────────────── */
export function Avatar({ name, tone = 'forest', size = 36 }: { name: string; tone?: string; size?: number }) {
  return (
    <span
      className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-display font-bold', AVATAR_TONE[tone] ?? AVATAR_TONE.forest)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  )
}

/* ───────────────────────── Modal ───────────────────────── */
export function Modal({
  open,
  onClose,
  children,
  className,
  label,
}: {
  open: boolean
  onClose: () => void
  children: ReactNode
  className?: string
  label?: string
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label={label}
        >
          <div className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]" onClick={onClose} />
          <motion.div
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className={cn(
              'relative max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] bg-paper shadow-2xl sm:max-w-lg sm:rounded-[28px]',
              className,
            )}
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 rounded-full bg-white p-2 text-ink/70 transition hover:bg-ink hover:text-paper"
            >
              <X className="h-4 w-4" />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

/* ───────────────────────── Confirm ───────────────────────── */
export function Confirm({
  open,
  title,
  body,
  confirmLabel,
  tone = 'primary',
  onConfirm,
  onClose,
  children,
}: {
  open: boolean
  title: string
  body?: ReactNode
  confirmLabel: string
  tone?: 'primary' | 'danger'
  onConfirm: () => void
  onClose: () => void
  children?: ReactNode
}) {
  return (
    <Modal open={open} onClose={onClose} label={title}>
      <div className="p-7 sm:p-8">
        <h3 className="pr-10 text-2xl font-bold">{title}</h3>
        {body && <div className="mt-3 text-[15px] leading-relaxed text-ink/70">{body}</div>}
        {children}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className={tone === 'danger' ? 'btn bg-red-700 text-white hover:bg-red-800' : 'btn-primary'}
            onClick={() => {
              onConfirm()
              onClose()
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  )
}

/* ───────────────────────── Toasts ───────────────────────── */
type Toast = { id: number; title: string; body?: string; tone?: 'success' | 'info' }
const ToastCtx = createContext<(t: Omit<Toast, 'id'>) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const push = useCallback((t: Omit<Toast, 'id'>) => {
    const id = Date.now() + Math.random()
    setToasts((x) => [...x, { ...t, id }])
    setTimeout(() => setToasts((x) => x.filter((y) => y.id !== id)), 4200)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed bottom-24 left-1/2 z-[90] flex w-[min(92vw,420px)] -translate-x-1/2 flex-col gap-2 sm:bottom-6 sm:left-auto sm:right-6 sm:translate-x-0">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="pointer-events-auto flex items-start gap-3 rounded-2xl bg-ink px-4 py-3.5 text-paper shadow-2xl"
            >
              {t.tone === 'info' ? <Info className="mt-0.5 h-5 w-5 shrink-0 text-mint" /> : <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-mint" />}
              <div>
                <p className="text-sm font-semibold">{t.title}</p>
                {t.body && <p className="mt-0.5 text-[13px] text-paper/70">{t.body}</p>}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastCtx)

/* ───────────────────────── Empty state ───────────────────────── */
export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[28px] border border-dashed border-ink/15 bg-white/50 px-6 py-16 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-sage text-forest">{icon}</div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="mt-2 max-w-sm text-[15px] text-muted">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

/* ───────────────────────── Page header ───────────────────────── */
export function PageHeader({ eyebrow, title, body, children }: { eyebrow: string; title: ReactNode; body?: ReactNode; children?: ReactNode }) {
  return (
    <header className="container-x pb-10 pt-32 sm:pt-40">
      <Reveal>
        <p className="eyebrow mb-5 flex items-center gap-3">
          <span className="h-px w-8 bg-ink/30" />
          {eyebrow}
        </p>
      </Reveal>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <Reveal delay={0.05}>
          <h1 className="max-w-4xl text-[clamp(2.4rem,5.6vw,5rem)] font-extrabold leading-[0.95]">{title}</h1>
        </Reveal>
        {children && <Reveal delay={0.1}>{children}</Reveal>}
      </div>
      {body && (
        <Reveal delay={0.1}>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/65">{body}</p>
        </Reveal>
      )}
    </header>
  )
}
