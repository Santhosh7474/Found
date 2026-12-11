import { AnimatePresence, motion } from 'framer-motion'
import { Check, FileSearch, MapPin, Search, ShieldCheck, Sparkles, Upload } from 'lucide-react'
import { useEffect, useState } from 'react'
import { cn } from '../lib/utils'

export const STEPS = [
  { n: '01', title: 'Report it.', body: "Tell us what you've lost or found.", detail: 'A guided, four-step report with photo upload takes under a minute. Private details stay private.' },
  { n: '02', title: 'Discover it.', body: 'Browse campus listings and potential matches.', detail: 'Search by name, category, description or location — and let smart matching surface similar reports.' },
  { n: '03', title: 'Verify it.', body: 'Submit a claim and confirm ownership.', detail: 'Owners answer private verification questions. Finders review evidence — nothing is approved automatically.' },
  { n: '04', title: 'Reunite.', body: 'Get your belongings back.', detail: 'Arrange a safe hand-over, mark it returned, and watch campus recovery stats update live.' },
]

function Visual({ i }: { i: number }) {
  if (i === 0)
    return (
      <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-[0_30px_60px_-30px_rgba(23,35,33,0.5)]">
        <p className="eyebrow">New report · Step 2 of 4</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-2xl border-2 border-orange bg-orange/10 p-3 text-[13px] font-bold">I lost something</div>
          <div className="rounded-2xl border border-line p-3 text-[13px] font-bold text-ink/50">I found something</div>
        </div>
        <div className="mt-3 rounded-xl border border-line px-3 py-2.5 text-sm">Wireless headphones</div>
        <div className="mt-2 flex gap-2">
          <span className="chip chip-active">Electronics</span>
          <span className="chip">Accessories</span>
        </div>
        <div className="mt-3 flex items-center gap-3 rounded-2xl border border-dashed border-ink/20 p-2.5">
          <img src="/images/items/headphones.jpg" className="h-14 w-14 rounded-xl object-cover" alt="" />
          <span className="text-[13px] text-muted">
            <Upload className="mr-1 inline h-3.5 w-3.5" /> headphones.jpg
          </span>
        </div>
      </div>
    )
  if (i === 1)
    return (
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 rounded-full bg-white px-4 py-3 shadow-lg">
          <Search className="h-4 w-4 text-muted" />
          <span className="text-sm">headphones</span>
          <span className="ml-auto rounded-full bg-sage px-2 py-0.5 font-mono text-[10px]">Library</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3">
          {['headphones', 'earbuds'].map((n, k) => (
            <div key={n} className="rounded-2xl bg-white p-2 shadow-md">
              <img src={`/images/items/${n}.jpg`} className="aspect-square w-full rounded-xl object-cover" alt="" />
              <p className="mt-2 px-1 text-[12px] font-bold">{k ? 'White earbuds' : 'Black headphones'}</p>
              <p className="px-1 text-[10px] text-muted">
                <MapPin className="inline h-2.5 w-2.5" /> Library
              </p>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-[12px] text-paper">
          <Sparkles className="h-4 w-4 text-orange" /> 2 potential matches · not confirmed ownership
        </div>
      </div>
    )
  if (i === 2)
    return (
      <div className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-[0_30px_60px_-30px_rgba(23,35,33,0.5)]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-forest" />
          <p className="text-sm font-bold">Private ownership claim</p>
        </div>
        <p className="mt-4 text-[12px] font-semibold">Describe a unique mark only the owner would know</p>
        <div className="mt-2 rounded-xl bg-paper px-3 py-2.5 text-[13px] text-ink/70">Small scratch on the left ear cup, paired as “Aisha’s Pixel”.</div>
        <div className="mt-4 space-y-2">
          {['Submitted', 'Under review', 'Approved'].map((s, k) => (
            <div key={s} className="flex items-center gap-3 text-[13px]">
              <span className={cn('flex h-6 w-6 items-center justify-center rounded-full', k < 2 ? 'bg-forest text-white' : 'border border-line text-muted')}>
                {k < 2 ? <Check className="h-3.5 w-3.5" /> : k + 1}
              </span>
              <span className={k < 2 ? 'font-semibold' : 'text-muted'}>{s}</span>
            </div>
          ))}
        </div>
      </div>
    )
  return (
    <div className="relative w-full max-w-sm">
      <img src="/images/editorial/handover.jpg" alt="Two students handing over headphones" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-2xl" />
      <div className="absolute -bottom-5 left-5 right-5 flex items-center gap-3 rounded-2xl bg-forest p-4 text-paper shadow-xl">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-orange text-ink">
          <Check className="h-5 w-5" />
        </span>
        <div>
          <p className="text-sm font-bold">Back where it belongs.</p>
          <p className="text-[11px] text-paper/60">Successfully returned · just now</p>
        </div>
      </div>
    </div>
  )
}

export function StepsShowcase() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setActive((a) => (a + 1) % 4), 4200)
    return () => clearInterval(t)
  }, [paused])
  const icons = [FileSearch, Search, ShieldCheck, Check]

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <ol className="border-t border-line">
        {STEPS.map((s, i) => {
          const Icon = icons[i]
          return (
            <li key={s.n} className="border-b border-line">
              <button onClick={() => setActive(i)} onFocus={() => setActive(i)} className="group grid w-full grid-cols-[auto_1fr_auto] items-start gap-5 py-7 text-left sm:gap-8" aria-expanded={active === i}>
                <span className={cn('font-mono text-sm transition-colors', active === i ? 'text-orange-600' : 'text-muted')}>{s.n}</span>
                <span>
                  <span className={cn('block font-display text-[clamp(1.9rem,3.6vw,3.2rem)] font-extrabold leading-none tracking-[-0.045em] transition-colors duration-500', active === i ? 'text-ink' : 'text-ink/25 group-hover:text-ink/50')}>
                    {s.title}
                  </span>
                  <AnimatePresence initial={false}>
                    {active === i && (
                      <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="block overflow-hidden">
                        <span className="block pt-3 text-lg font-medium text-ink/80">{s.body}</span>
                        <span className="block pt-1 text-[15px] text-muted">{s.detail}</span>
                        <span className="mt-5 block h-[3px] w-full overflow-hidden rounded bg-line">
                          <motion.span key={`${active}-${paused}`} className="block h-full bg-forest" initial={{ width: '0%' }} animate={{ width: paused ? '100%' : '100%' }} transition={{ duration: paused ? 0.3 : 4.2, ease: 'linear' }} />
                        </span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className={cn('mt-1 flex h-11 w-11 items-center justify-center rounded-full transition-all duration-500', active === i ? 'rotate-0 bg-forest text-white' : '-rotate-12 bg-sage text-forest')}>
                  <Icon className="h-5 w-5" />
                </span>
              </button>
            </li>
          )
        })}
      </ol>
      <div className="relative flex min-h-[440px] items-center justify-center overflow-hidden rounded-[36px] bg-sage grid-paper p-8">
        <span className="absolute left-6 top-6 font-mono text-[11px] uppercase tracking-[0.18em] text-forest/60">Step {STEPS[active].n}</span>
        <span className="absolute bottom-2 right-6 font-display text-[9rem] font-extrabold leading-none tracking-[-0.08em] text-forest/[0.07]">{STEPS[active].n}</span>
        <AnimatePresence mode="wait">
          <motion.div key={active} initial={{ opacity: 0, y: 24, rotate: -1 }} animate={{ opacity: 1, y: 0, rotate: 0 }} exit={{ opacity: 0, y: -16 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="relative flex w-full justify-center">
            <Visual i={active} />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
