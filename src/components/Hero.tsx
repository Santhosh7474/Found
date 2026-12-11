import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { ArrowRight, MapPin, Plus, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStats } from '../lib/store'
import { Counter } from './ui'

type Obj = {
  src: string
  label: string
  type: 'lost' | 'found'
  place: string
  ref: string
  style: React.CSSProperties
  rotate: number
  depth: number
  delay: number
}

const OBJECTS: Obj[] = [
  { src: '/images/items/headphones.jpg', label: 'Wireless headphones', type: 'found', place: 'Library', ref: 'FND-0412', style: { left: '25%', top: '14%', width: '40%' }, rotate: -4, depth: 26, delay: 0.25 },
  { src: '/images/items/backpack.jpg', label: 'Green backpack', type: 'lost', place: 'Eng. Block', ref: 'FND-0408', style: { right: '0%', top: '2%', width: '30%' }, rotate: 6, depth: 14, delay: 0.4 },
  { src: '/images/items/keys.jpg', label: 'Key ring', type: 'found', place: 'Parking', ref: 'FND-0422', style: { left: '0%', top: '52%', width: '28%' }, rotate: 7, depth: 18, delay: 0.55 },
  { src: '/images/items/bottle.jpg', label: 'Steel bottle', type: 'lost', place: 'Sports Ground', ref: 'FND-0429', style: { right: '3%', top: '54%', width: '27%' }, rotate: -6, depth: 22, delay: 0.7 },
  { src: '/images/items/notebook.jpg', label: 'Notebook', type: 'found', place: 'Cafeteria', ref: 'FND-0436', style: { left: '34%', top: '64%', width: '25%' }, rotate: 3, depth: 10, delay: 0.85 },
]

function Tag({ o, mx, my }: { o: Obj; mx: MotionValue<number>; my: MotionValue<number> }) {
  const x = useTransform(mx, (v) => v * o.depth)
  const y = useTransform(my, (v) => v * o.depth)
  return (
    <motion.div className="absolute" style={{ ...o.style, x, y }}>
      <motion.div
        initial={{ opacity: 0, y: 60, rotate: o.rotate * 2, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, rotate: o.rotate, scale: 1 }}
        transition={{ delay: o.delay, duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ rotate: 0, scale: 1.05, zIndex: 20 }}
        className="group relative cursor-default rounded-[18px] bg-white p-2 pb-3 shadow-[0_24px_50px_-22px_rgba(23,35,33,0.45)] ring-1 ring-ink/[0.06]"
      >
        {/* tag string + hole */}
        <svg className="pointer-events-none absolute -top-7 left-1/2 h-8 w-6 -translate-x-1/2" viewBox="0 0 24 32" aria-hidden>
          <path d="M12 0 C 4 10, 20 18, 12 30" stroke="#172321" strokeOpacity=".35" strokeWidth="1.2" fill="none" />
        </svg>
        <span className="absolute left-1/2 top-[7px] z-10 h-2.5 w-2.5 -translate-x-1/2 rounded-full border border-ink/25 bg-paper" />
        <div className="overflow-hidden rounded-[12px] bg-[#F2F1EC]">
          <img src={o.src} alt="" className="aspect-square w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 px-1">
          <span className="truncate font-display text-[12px] font-bold leading-tight tracking-[-0.01em] sm:text-[13px]">{o.label}</span>
          <span className={`shrink-0 rounded-full px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.12em] ${o.type === 'found' ? 'bg-forest text-white' : 'bg-orange text-ink'}`}>
            {o.type}
          </span>
        </div>
        <div className="mt-1 hidden items-center gap-1 px-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted sm:flex">
          <MapPin className="h-2.5 w-2.5" /> {o.place}
          <span className="ml-auto">{o.ref}</span>
        </div>
      </motion.div>
    </motion.div>
  )
}

const PINS = [
  { x: '12%', y: '22%', label: 'Library' },
  { x: '88%', y: '44%', label: 'Engineering' },
  { x: '57%', y: '94%', label: 'Cafeteria' },
  { x: '8%', y: '92%', label: 'Parking' },
]

export function Hero() {
  const stats = useStats()
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const [toastIdx, setToastIdx] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setToastIdx((i) => (i + 1) % 3), 4200)
    return () => clearInterval(t)
  }, [])

  const toasts = [
    { title: 'Potential match', body: 'Black headphones · Library', tone: 'bg-mint' },
    { title: 'Claim approved', body: 'Orange notebook · Cafeteria', tone: 'bg-orange' },
    { title: 'Back where it belongs', body: 'Student ID · Auditorium', tone: 'bg-sage' },
  ]

  return (
    <section
      className="relative overflow-hidden pt-28 sm:pt-32 lg:pt-36"
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => {
        mx.set(0)
        my.set(0)
      }}
    >
      {/* background typographic watermark */}
      <div aria-hidden className="pointer-events-none absolute -right-10 top-24 hidden select-none font-display text-[22rem] font-extrabold leading-none tracking-[-0.08em] text-ink/[0.025] xl:block">
        found
      </div>

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-[1.02fr_1fr] lg:gap-10">
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mb-8 inline-flex items-center gap-3 rounded-full border border-ink/10 bg-white/70 py-1.5 pl-1.5 pr-4 text-[13px] backdrop-blur"
          >
            <span className="flex items-center gap-1.5 rounded-full bg-forest px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-mint opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
              </span>
              Live
            </span>
            <span className="text-ink/70">
              <b className="font-semibold text-ink">{stats.active}</b> active reports on campus right now
            </span>
          </motion.div>

          <h1 className="font-display text-[clamp(3rem,7.4vw,7.2rem)] font-extrabold leading-[0.9] tracking-[-0.055em]">
            {['Lost', 'something?'].map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-2 align-bottom">
                <motion.span className="inline-block" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.1 + i * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
            <br />
            {["Let's", 'bring', 'it'].map((w, i) => (
              <span key={w} className="inline-block overflow-hidden pb-2 align-bottom">
                <motion.span className="inline-block text-ink/35" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.28 + i * 0.08, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                  {w}&nbsp;
                </motion.span>
              </span>
            ))}
            <span className="relative inline-block overflow-hidden pb-2 align-bottom">
              <motion.span className="relative inline-block text-forest" initial={{ y: '105%' }} animate={{ y: 0 }} transition={{ delay: 0.52, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
                home.
                <svg viewBox="0 0 300 24" className="absolute -bottom-1 left-0 w-full" preserveAspectRatio="none" aria-hidden>
                  <motion.path
                    d="M4 16 C 70 4, 160 4, 296 14"
                    stroke="#F29A62"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="none"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 1.1, duration: 0.9, ease: 'easeInOut' }}
                  />
                </svg>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.8 }}
            className="mt-8 max-w-[30rem] text-[19px] leading-relaxed text-ink/65"
          >
            One campus. Thousands of connections. A smarter way to find what matters.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85, duration: 0.8 }} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to="/explore" className="btn-primary group !px-7 !py-4 text-[15px]">
              Explore Lost &amp; Found
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link to="/report" className="btn-ghost !px-7 !py-4 text-[15px]">
              <Plus className="h-4 w-4" /> Report an Item
            </Link>
          </motion.div>

          <motion.dl initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }} className="mt-14 grid max-w-md grid-cols-3 divide-x divide-line border-y border-line">
            {[
              { k: 'Reported', v: stats.reported },
              { k: 'Reunited', v: stats.reunited },
              { k: 'Recovery', v: stats.rate, s: '%' },
            ].map((s) => (
              <div key={s.k} className="px-4 py-4 first:pl-0">
                <dt className="eyebrow !text-[10px]">{s.k}</dt>
                <dd className="mt-1 font-display text-3xl font-extrabold tracking-[-0.04em]">
                  <Counter value={s.v} suffix={s.s} />
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Object board */}
        <div className="relative mx-auto aspect-[1/1.02] w-full max-w-[640px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-[4%] rounded-[40px] bg-sage grid-paper"
          />
          {/* campus map line drawing */}
          <svg className="absolute inset-[4%] h-[92%] w-[92%]" viewBox="0 0 400 400" fill="none" aria-hidden>
            <motion.path
              d="M40 80 H170 V150 H260 V60 M260 150 H360 M170 150 V250 H90 V350 M170 250 H300 V340 M300 250 V180 H360"
              stroke="#214D40"
              strokeOpacity=".16"
              strokeWidth="10"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2.4, ease: 'easeInOut', delay: 0.2 }}
            />
            <rect x="60" y="100" width="70" height="30" rx="6" fill="#214D40" fillOpacity=".07" />
            <rect x="200" y="80" width="40" height="50" rx="6" fill="#214D40" fillOpacity=".07" />
            <rect x="200" y="180" width="70" height="50" rx="6" fill="#214D40" fillOpacity=".07" />
            <circle cx="120" cy="300" r="26" fill="#214D40" fillOpacity=".06" />
            <motion.path
              d="M150 120 C 220 140, 260 180, 330 250"
              stroke="#F29A62"
              strokeWidth="2"
              strokeDasharray="5 7"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.6, delay: 1.4 }}
            />
            <motion.path
              d="M70 260 C 120 220, 150 200, 180 140"
              stroke="#214D40"
              strokeOpacity=".5"
              strokeWidth="1.5"
              strokeDasharray="4 6"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.6, delay: 1.7 }}
            />
          </svg>

          {PINS.map((p, i) => (
            <motion.div
              key={p.label}
              className="absolute z-[5] -translate-x-1/2 -translate-y-1/2"
              style={{ left: p.x, top: p.y }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 1.2 + i * 0.12, type: 'spring' }}
            >
              <span className="flex items-center gap-1.5 whitespace-nowrap rounded-full bg-ink px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-paper shadow-lg">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-80" style={{ animationDelay: `${i * 0.4}s` }} />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-orange" />
                </span>
                {p.label}
              </span>
            </motion.div>
          ))}

          {OBJECTS.map((o) => (
            <Tag key={o.ref} o={o} mx={mx} my={my} />
          ))}

          {/* match chip */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 2.1, type: 'spring' }}
            className="absolute left-[56%] top-[44%] z-10 hidden items-center gap-1.5 rounded-full border border-orange/40 bg-white px-3 py-1.5 text-[11px] font-semibold shadow-lg sm:flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-orange" /> Potential match
          </motion.div>

          {/* live notification */}
          <div className="absolute -bottom-2 left-1/2 z-20 w-[min(88%,320px)] -translate-x-1/2 sm:-left-6 sm:bottom-10 sm:translate-x-0 lg:-left-14">
            <motion.div
              key={toastIdx}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-center gap-3 rounded-2xl bg-ink p-3 pr-5 text-paper shadow-2xl"
            >
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toasts[toastIdx].tone} text-ink`}>
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-semibold">{toasts[toastIdx].title}</span>
                <span className="block truncate text-[12px] text-paper/60">{toasts[toastIdx].body}</span>
              </span>
              <span className="ml-auto font-mono text-[10px] text-paper/40">now</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
