import { AnimatePresence, motion } from 'framer-motion'
import { useMemo } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useStore } from '../lib/store'
import { ItemImage } from './ui'

/** Full-screen "Back where it belongs." celebration after a successful return. */
export function Celebration() {
  const { celebration, clearCelebration, db } = useStore()
  const claim = celebration ? db.claims.find((c) => c.id === celebration.claimId) : undefined
  const item = claim ? db.items.find((i) => i.id === claim.itemId) : undefined

  const pieces = useMemo(
    () =>
      Array.from({ length: 34 }, (_, i) => ({
        id: i,
        x: (Math.random() - 0.5) * 900,
        y: -(Math.random() * 520 + 120),
        r: (Math.random() - 0.5) * 540,
        s: Math.random() * 0.7 + 0.6,
        c: ['#C9E6D7', '#F29A62', '#E4EDE6', '#F7F6F2', '#C9E6D7'][i % 5],
        shape: i % 3,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [celebration?.key],
  )

  return (
    <AnimatePresence>
      {celebration && item && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-forest p-6"
          initial={{ clipPath: 'circle(0% at 50% 50%)' }}
          animate={{ clipPath: 'circle(150% at 50% 50%)' }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-label="Item successfully returned"
        >
          <div className="pointer-events-none absolute inset-0 grid-paper opacity-30" />
          {pieces.map((p) => (
            <motion.span
              key={p.id}
              className="absolute left-1/2 top-1/2"
              initial={{ x: 0, y: 40, rotate: 0, opacity: 0, scale: 0 }}
              animate={{ x: p.x, y: [40, p.y, p.y + 700], rotate: p.r, opacity: [0, 1, 1, 0], scale: p.s }}
              transition={{ duration: 3.2, delay: 0.5 + (p.id % 6) * 0.05, ease: 'easeOut' }}
              style={{ background: p.c, width: p.shape === 0 ? 14 : 10, height: p.shape === 0 ? 20 : 10, borderRadius: p.shape === 1 ? 99 : 3 }}
            />
          ))}

          <div className="relative flex max-w-3xl flex-col items-center text-center text-paper">
            <motion.div
              initial={{ scale: 0.6, opacity: 0, rotate: -8 }}
              animate={{ scale: 1, opacity: 1, rotate: -3 }}
              transition={{ delay: 0.35, type: 'spring', damping: 14 }}
              className="relative w-56 rounded-[22px] bg-paper p-3 pb-4 text-ink shadow-2xl sm:w-64"
            >
              <span className="absolute left-1/2 top-[-34px] h-9 w-px bg-paper/60" />
              <span className="absolute left-1/2 top-2 h-3 w-3 -translate-x-1/2 rounded-full border border-ink/25 bg-forest" />
              <ItemImage item={item} className="mt-4 aspect-square rounded-2xl" />
              <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{item.ref} · Returned</p>
              <p className="mt-1 font-display text-lg font-bold leading-tight">{item.title}</p>
              <motion.svg viewBox="0 0 52 52" className="absolute -right-5 -top-5 h-14 w-14">
                <circle cx="26" cy="26" r="25" fill="#F29A62" />
                <motion.path
                  d="M15 27l7 7 15-16"
                  fill="none"
                  stroke="#172321"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.9, duration: 0.5 }}
                />
              </motion.svg>
            </motion.div>

            <motion.h2
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.75, duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="mt-12 text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[0.92]"
            >
              Back where <br /> it <span className="text-orange">belongs.</span>
            </motion.h2>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-5 max-w-md text-lg text-paper/75">
              Another reunion on campus. Recovery statistics have been updated in real time.
            </motion.p>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.3 }} className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/"
                onClick={() => {
                  clearCelebration()
                  setTimeout(() => document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' }), 500)
                }}
                className="btn-orange !px-7 !py-3.5"
              >
                See updated campus stats
              </Link>
              <button onClick={clearCelebration} className="btn border border-paper/30 !px-7 !py-3.5 text-paper hover:bg-paper/10">
                Continue
              </button>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useStore()
  const loc = useLocation()
  if (!user) return <Navigate to={`/signin?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />
  if (admin && user.role !== 'admin') return <Navigate to="/signin?next=/admin&admin=1" replace />
  return <>{children}</>
}
