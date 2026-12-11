import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Hero } from '../components/Hero'
import { ItemCard } from '../components/ItemCard'
import { StepsShowcase } from '../components/Steps'
import { Counter, Reveal } from '../components/ui'
import { publicItems, useStats, useStore } from '../lib/store'
import { cn } from '../lib/utils'

function Marquee() {
  const { db } = useStore()
  const items = publicItems(db.items).filter((i) => i.status === 'open').slice(0, 10)
  const row = [...items, ...items]
  return (
    <div className="relative mt-20 overflow-hidden border-y border-line bg-white/50 py-4 sm:mt-24">
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap hover:[animation-play-state:paused]">
        {row.map((i, k) => (
          <Link key={k} to={`/items/${i.id}`} className="flex items-center gap-3 text-[15px] transition hover:text-forest">
            <span className={cn('rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]', i.type === 'found' ? 'bg-forest text-white' : 'bg-orange text-ink')}>{i.type}</span>
            <span className="font-semibold">{i.title}</span>
            <span className="text-muted">— {i.location}</span>
            <span className="text-orange">✦</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

function Recent() {
  const { db } = useStore()
  const [filter, setFilter] = useState<'all' | 'lost' | 'found'>('all')
  const scroller = useRef<HTMLDivElement>(null)
  const items = useMemo(
    () =>
      publicItems(db.items)
        .filter((i) => !i.flagged)
        .filter((i) => filter === 'all' || i.type === filter)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 10),
    [db.items, filter],
  )
  const scroll = (d: number) => scroller.current?.scrollBy({ left: d * scroller.current.clientWidth * 0.7, behavior: 'smooth' })

  return (
    <section className="py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Reveal>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-ink/30" /> 03 — Recently spotted
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="max-w-3xl text-[clamp(2.3rem,5vw,4.4rem)] font-extrabold leading-[0.95]">
                Things looking for <span className="text-forest">their way home.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-full border border-line bg-white p-1">
              {(['all', 'lost', 'found'] as const).map((f) => (
                <button key={f} onClick={() => setFilter(f)} className={cn('relative rounded-full px-4 py-2 text-[13px] font-semibold capitalize transition', filter === f ? 'text-paper' : 'text-ink/60 hover:text-ink')}>
                  {filter === f && <motion.span layoutId="recent-pill" className="absolute inset-0 rounded-full bg-ink" />}
                  <span className="relative">{f}</span>
                </button>
              ))}
            </div>
            <div className="hidden gap-2 sm:flex">
              <button onClick={() => scroll(-1)} aria-label="Scroll left" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white transition hover:border-ink">
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button onClick={() => scroll(1)} aria-label="Scroll right" className="flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white transition hover:border-ink">
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </div>
      <div ref={scroller} className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-5 sm:gap-7 sm:px-8 lg:px-[max(3rem,calc((100vw-1360px)/2+3rem))]">
        {items.map((it, k) => (
          <motion.div
            key={it.id}
            layout
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: (k % 5) * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="w-[76vw] shrink-0 snap-start sm:w-[340px] lg:w-[360px]"
          >
            <ItemCard item={it} size="lg" />
          </motion.div>
        ))}
        <Link to="/explore" className="group flex w-[60vw] shrink-0 snap-start flex-col justify-between rounded-[22px] bg-ink p-8 text-paper sm:w-[300px]">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">{publicItems(db.items).length} listings</span>
          <span>
            <span className="block font-display text-4xl font-extrabold leading-none tracking-[-0.04em]">Explore all items</span>
            <span className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-orange text-ink transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="h-6 w-6" />
            </span>
          </span>
        </Link>
      </div>
      <div className="container-x mt-10">
        <Link to="/explore" className="btn-dark group">
          Explore all items <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  )
}

function Stats() {
  const s = useStats()
  const { db } = useStore()
  const hotspots = useMemo(() => {
    const m = new Map<string, number>()
    publicItems(db.items).forEach((i) => m.set(i.location, (m.get(i.location) ?? 0) + 1))
    return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  }, [db.items])
  const max = Math.max(1, ...hotspots.map((h) => h[1]))

  const cells = [
    { k: 'Items reported', v: s.reported, d: 'Every lost & found report on campus' },
    { k: 'Items found', v: s.found, d: 'Found reports submitted by students' },
    { k: 'Items reunited', v: s.reunited, d: 'Returned or recovered by their owners' },
    { k: 'Active campus reports', v: s.active, d: 'Listings currently looking for a match' },
  ]
  return (
    <section id="stats" className="scroll-mt-20 bg-forest py-24 text-paper sm:py-32">
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Reveal>
              <p className="mb-5 flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.18em] text-mint/80">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-orange" />
                </span>
                04 — Live campus recovery
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="max-w-3xl text-[clamp(2.3rem,5vw,4.4rem)] font-extrabold leading-[0.95]">
                Every number is <span className="text-mint">someone’s relief.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-paper/65">Computed in real time from every report, claim and reunion on FOUND — update a report and watch these move.</p>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-2 border-t border-paper/15 lg:grid-cols-4">
          {cells.map((c, i) => (
            <Reveal key={c.k} delay={i * 0.08} className={cn('border-b border-paper/15 py-8 pr-4 lg:border-b-0 lg:py-10', i % 2 === 1 && 'pl-5 lg:pl-0', i > 0 && 'lg:border-l lg:pl-8', i % 2 === 1 && 'border-l lg:border-l')}>
              <p className="font-display text-[clamp(3.4rem,8vw,7rem)] font-extrabold leading-none tracking-[-0.06em]">
                <Counter value={c.v} />
              </p>
              <p className="mt-4 font-semibold">{c.k}</p>
              <p className="mt-1 text-[13px] text-paper/55">{c.d}</p>
            </Reveal>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <Reveal className="rounded-[28px] bg-paper/[0.06] p-8 ring-1 ring-paper/10">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">Recovery rate</p>
            <p className="mt-3 font-display text-6xl font-extrabold tracking-[-0.05em] text-orange">
              <Counter value={s.rate} suffix="%" />
            </p>
            <div className="mt-6 h-3 overflow-hidden rounded-full bg-paper/10">
              <motion.div className="h-full rounded-full bg-mint" initial={{ width: 0 }} whileInView={{ width: `${s.rate}%` }} viewport={{ once: false }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} />
            </div>
            <p className="mt-4 text-[13px] text-paper/55">
              {s.pendingClaims} ownership claim{s.pendingClaims === 1 ? '' : 's'} currently in verification.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="rounded-[28px] bg-paper/[0.06] p-8 ring-1 ring-paper/10">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-paper/50">Campus hotspots</p>
            <ul className="mt-5 space-y-4">
              {hotspots.map(([name, count]) => (
                <li key={name} className="grid grid-cols-[120px_1fr_32px] items-center gap-4 text-sm sm:grid-cols-[160px_1fr_40px]">
                  <span className="truncate text-paper/80">{name}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-paper/10">
                    <motion.span className="block h-full rounded-full bg-orange" initial={{ width: 0 }} whileInView={{ width: `${(count / max) * 100}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
                  </span>
                  <span className="text-right font-mono text-paper/70">{count}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

function Story() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], [80, -80])
  const y2 = useTransform(scrollYProgress, [0, 1], [-40, 60])
  const y3 = useTransform(scrollYProgress, [0, 1], [120, -40])

  return (
    <section ref={ref} className="relative overflow-hidden py-24 sm:py-36">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow mb-6 flex items-center gap-3">
            <span className="h-px w-8 bg-ink/30" /> 05 — Why it matters
          </p>
        </Reveal>
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal delay={0.05}>
              <h2 className="text-[clamp(3rem,7.6vw,7.4rem)] font-extrabold leading-[0.88] tracking-[-0.06em]">
                One small <br />
                discovery.
                <br />
                <span className="text-forest">A big relief.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-10 max-w-xl text-xl leading-relaxed text-ink/70">
                A forgotten backpack in the library. A key ring by the bike stands. A notebook full of a semester’s sketches. FOUND turns a campus of strangers into a network of people
                quietly looking out for one another — connecting the person who lost something with the person who found it, safely and privately.
              </p>
            </Reveal>
            <div className="mt-14 grid gap-8 sm:grid-cols-3">
              {[
                { i: Sparkles, t: 'Smart matching', d: 'Names, categories, keywords, places and dates — compared locally.' },
                { i: ShieldCheck, t: 'Verified claims', d: 'Finders review private evidence. Nothing is auto-approved.' },
                { i: Lock, t: 'Private by design', d: 'Contact details and identifying marks never appear publicly.' },
              ].map((f, k) => (
                <Reveal key={f.t} delay={0.1 + k * 0.06}>
                  <f.i className="h-6 w-6 text-forest" strokeWidth={1.6} />
                  <p className="mt-4 font-display text-lg font-bold tracking-[-0.02em]">{f.t}</p>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{f.d}</p>
                </Reveal>
              ))}
            </div>
          </div>

          <div className="relative min-h-[560px] lg:col-span-5 lg:min-h-[720px]">
            <motion.div style={{ y: y1 }} className="absolute right-0 top-0 w-[72%] overflow-hidden rounded-[28px] shadow-2xl">
              <img src="/images/editorial/reunion.jpg" alt="A relieved student holding a recovered backpack" className="aspect-[3/4] w-full object-cover" />
            </motion.div>
            <motion.div style={{ y: y2 }} className="absolute bottom-[6%] left-0 w-[62%] overflow-hidden rounded-[24px] border-[6px] border-paper shadow-2xl">
              <img src="/images/editorial/handover.jpg" alt="Hands exchanging headphones on a campus bench" className="aspect-[4/3] w-full object-cover" />
            </motion.div>
            <motion.figure style={{ y: y3 }} className="absolute bottom-0 right-[4%] w-[58%] rounded-[22px] bg-ink p-6 text-paper shadow-2xl sm:right-0">
              <p className="font-display text-[17px] font-semibold leading-snug tracking-[-0.02em]">
                “I’d given up on my backpack. Two hours later, someone who found it in the cafeteria had already listed it.”
              </p>
              <figcaption className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper/50">Daniel · Economics, Year 1</figcaption>
            </motion.figure>
          </div>
        </div>
      </div>
    </section>
  )
}

function FinalCTA() {
  return (
    <section className="container-x">
      <Reveal>
        <div className="relative overflow-hidden rounded-[40px] bg-mint px-7 py-20 sm:px-14 sm:py-28">
          <img src="/images/editorial/campus.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.13] mix-blend-multiply" />
          <div aria-hidden className="absolute -right-16 -top-16 h-72 w-72 rounded-full border-[40px] border-forest/10" />
          <svg aria-hidden viewBox="0 0 120 160" className="absolute bottom-10 right-10 hidden w-36 rotate-12 lg:block">
            <path d="M10 30 L40 4 H110 V156 H10 Z" fill="#F7F6F2" stroke="#172321" strokeOpacity=".15" />
            <circle cx="40" cy="32" r="8" fill="#C9E6D7" stroke="#172321" strokeOpacity=".3" />
            <path d="M30 80 H90 M30 98 H76 M30 116 H84" stroke="#214D40" strokeOpacity=".35" strokeWidth="5" strokeLinecap="round" />
            <path d="M40 32 C 20 0, 0 10, -10 -20" stroke="#172321" strokeOpacity=".4" fill="none" />
          </svg>
          <div className="relative max-w-4xl">
            <p className="eyebrow !text-forest/70">06 — Pay it forward</p>
            <h2 className="mt-6 text-[clamp(2.4rem,5.6vw,5.2rem)] font-extrabold leading-[0.92] tracking-[-0.05em] text-ink">
              Someone might be looking for what you <span className="text-forest underline decoration-orange decoration-[6px] underline-offset-[10px]">just found.</span>
            </h2>
            <div className="mt-12 flex flex-col gap-3 sm:flex-row">
              <Link to="/report?type=found" className="btn-dark group !px-8 !py-4 text-[15px]">
                Report a Found Item <ArrowUpRight className="h-4 w-4 transition-transform group-hover:rotate-45" />
              </Link>
              <Link to="/explore?type=lost" className="btn-light !px-8 !py-4 text-[15px]">
                Browse Lost Items
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

function HowSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="container-x">
        <div className="mb-14 grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <Reveal>
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-ink/30" /> 02 — How it works
              </p>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="text-[clamp(2.3rem,5vw,4.4rem)] font-extrabold leading-[0.95]">
                Four steps. <br />
                <span className="text-ink/35">One less thing to worry about.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="flex items-end">
            <p className="max-w-md text-lg leading-relaxed text-ink/65">
              From the moment something goes missing to the moment it’s back in your hands — FOUND keeps every step simple, private and verified.{' '}
              <Link to="/how-it-works" className="font-semibold text-forest underline decoration-orange decoration-2 underline-offset-4">
                Learn more
              </Link>
            </p>
          </Reveal>
        </div>
        <StepsShowcase />
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <HowSection />
      <Recent />
      <Stats />
      <Story />
      <FinalCTA />
    </>
  )
}
