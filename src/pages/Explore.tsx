import { AnimatePresence, motion } from 'framer-motion'
import { LayoutGrid, List, MapPin, Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ItemCard, ItemCardSkeleton, ItemRow } from '../components/ItemCard'
import { EmptyState, Reveal } from '../components/ui'
import { publicItems, useStore } from '../lib/store'
import { CATEGORIES, type Category } from '../lib/types'
import { CATEGORY_ICON, cn } from '../lib/utils'
import { tokens } from '../lib/matching'

type Sort = 'recent' | 'oldest' | 'updated'

export default function Explore() {
  const { db } = useStore()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)

  const type = (params.get('type') ?? 'all') as 'all' | 'lost' | 'found'
  const category = params.get('category') as Category | null
  const location = params.get('location')
  const sort = (params.get('sort') ?? 'recent') as Sort
  const view = (params.get('view') ?? 'grid') as 'grid' | 'list'
  const includeClosed = params.get('closed') === '1'

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (v === null || v === '' || v === 'all') next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: true })
  }

  // debounce search into URL
  useEffect(() => {
    const t = setTimeout(() => set('q', q.trim() || null), 220)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q])

  // brief loading state for perceived responsiveness when filters change
  const key = params.toString()
  useEffect(() => {
    setLoading(true)
    const t = setTimeout(() => setLoading(false), 380)
    return () => clearTimeout(t)
  }, [key])

  const locations = db.locations.filter((l) => l.active).map((l) => l.name)

  const results = useMemo(() => {
    const qt = tokens(params.get('q') ?? '')
    const raw = (params.get('q') ?? '').toLowerCase().trim()
    let list = publicItems(db.items).filter((i) => !i.flagged)
    if (!includeClosed) list = list.filter((i) => i.status === 'open' || i.status === 'claimed')
    if (type !== 'all') list = list.filter((i) => i.type === type)
    if (category) list = list.filter((i) => i.category === category)
    if (location) list = list.filter((i) => i.location === location)
    if (raw) {
      list = list.filter((i) => {
        const hay = `${i.title} ${i.category} ${i.description} ${i.location} ${i.area}`.toLowerCase()
        if (hay.includes(raw)) return true
        const ht = new Set(tokens(hay))
        return qt.length > 0 && qt.every((t) => ht.has(t) || [...ht].some((h) => h.startsWith(t)))
      })
    }
    const by = {
      recent: (a: typeof list[0], b: typeof list[0]) => b.createdAt.localeCompare(a.createdAt),
      oldest: (a: typeof list[0], b: typeof list[0]) => a.createdAt.localeCompare(b.createdAt),
      updated: (a: typeof list[0], b: typeof list[0]) => b.updatedAt.localeCompare(a.updatedAt),
    }[sort]
    return [...list].sort(by)
  }, [db.items, params, type, category, location, sort, includeClosed])

  const activeCount = [type !== 'all', !!category, !!location, includeClosed].filter(Boolean).length
  const clearAll = () => {
    setQ('')
    setParams(new URLSearchParams(view === 'list' ? { view: 'list' } : {}), { replace: true })
  }

  const suggestions = ['headphones', 'backpack', 'keys', 'bottle', 'wallet', 'ID card']

  return (
    <div>
      {/* Hero search */}
      <section className="relative overflow-hidden pb-14 pt-32 sm:pt-40">
        <div className="container-x relative">
          <Reveal>
            <p className="eyebrow mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/30" /> Explore · {publicItems(db.items).filter((i) => !i.flagged && i.status === 'open').length} active listings
            </p>
          </Reveal>
          <Reveal delay={0.05}>
            <h1 className="max-w-4xl text-[clamp(2.6rem,6.4vw,6rem)] font-extrabold leading-[0.92]">
              Find what you’ve <span className="text-forest">been looking for.</span>
            </h1>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="mt-10 flex items-center gap-3 rounded-[28px] border border-ink/10 bg-white p-2 pl-6 shadow-[0_30px_60px_-35px_rgba(23,35,33,0.45)] transition focus-within:border-forest focus-within:ring-4 focus-within:ring-mint/60 sm:rounded-full">
              <Search className="h-5 w-5 shrink-0 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search item name, category, description or campus location…"
                className="min-w-0 flex-1 bg-transparent py-3 text-[17px] outline-none placeholder:text-muted/80"
                aria-label="Search items"
              />
              {q && (
                <button onClick={() => setQ('')} className="rounded-full p-2 text-muted hover:bg-paper hover:text-ink" aria-label="Clear search">
                  <X className="h-4 w-4" />
                </button>
              )}
              <button className="btn-primary hidden !py-3.5 sm:inline-flex" onClick={() => set('q', q.trim() || null)}>
                Search
              </button>
            </div>
          </Reveal>
          <Reveal delay={0.15} className="mt-5 flex flex-wrap items-center gap-2 text-[13px]">
            <span className="text-muted">Try:</span>
            {suggestions.map((s) => (
              <button key={s} onClick={() => setQ(s)} className="rounded-full px-3 py-1 text-ink/70 underline decoration-line underline-offset-4 transition hover:text-forest hover:decoration-orange">
                {s}
              </button>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Filter bar */}
      <div className="sticky top-[72px] z-30 border-y border-line bg-paper/90 backdrop-blur-xl sm:top-20">
        <div className="container-x flex items-center gap-3 py-3">
          <div className="flex shrink-0 rounded-full border border-line bg-white p-1">
            {(['all', 'lost', 'found'] as const).map((t) => (
              <button key={t} onClick={() => set('type', t)} className={cn('relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold capitalize transition sm:px-4', type === t ? 'text-paper' : 'text-ink/60 hover:text-ink')}>
                {type === t && <motion.span layoutId="type-pill" className={cn('absolute inset-0 rounded-full', t === 'lost' ? 'bg-orange' : t === 'found' ? 'bg-forest' : 'bg-ink')} />}
                <span className={cn('relative', type === t && t === 'lost' && 'text-ink')}>{t}</span>
              </button>
            ))}
          </div>

          <div className="no-scrollbar hidden flex-1 gap-2 overflow-x-auto lg:flex">
            {CATEGORIES.map((c) => {
              const Icon = CATEGORY_ICON[c]
              return (
                <button key={c} onClick={() => set('category', category === c ? null : c)} className={cn('chip shrink-0', category === c && 'chip-active')}>
                  <Icon className="h-3.5 w-3.5" /> {c}
                </button>
              )
            })}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setShowFilters((s) => !s)} className={cn('chip', (showFilters || activeCount > 0) && 'border-ink')}>
              <SlidersHorizontal className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Filters</span>
              {activeCount > 0 && <span className="rounded-full bg-orange px-1.5 text-[11px] font-bold text-ink">{activeCount}</span>}
            </button>
            <div className="hidden rounded-full border border-line bg-white p-1 sm:flex">
              {(['grid', 'list'] as const).map((v) => (
                <button key={v} onClick={() => set('view', v === 'grid' ? null : v)} aria-label={`${v} view`} className={cn('rounded-full p-2 transition', view === v ? 'bg-ink text-paper' : 'text-ink/60 hover:text-ink')}>
                  {v === 'grid' ? <LayoutGrid className="h-4 w-4" /> : <List className="h-4 w-4" />}
                </button>
              ))}
            </div>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-line">
              <div className="container-x grid gap-6 py-6 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
                <div className="lg:hidden sm:col-span-2">
                  <p className="label">Category</p>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <button key={c} onClick={() => set('category', category === c ? null : c)} className={cn('chip', category === c && 'chip-active')}>
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="label">Campus location</p>
                  <div className="flex flex-wrap gap-2">
                    {locations.map((l) => (
                      <button key={l} onClick={() => set('location', location === l ? null : l)} className={cn('chip', location === l && 'chip-active')}>
                        <MapPin className="h-3 w-3" /> {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label" htmlFor="sort">
                    Sort by
                  </label>
                  <select id="sort" value={sort} onChange={(e) => set('sort', e.target.value === 'recent' ? null : e.target.value)} className="input !py-2.5">
                    <option value="recent">Recently reported</option>
                    <option value="oldest">Oldest</option>
                    <option value="updated">Recently updated</option>
                  </select>
                </div>
                <div>
                  <p className="label">Status</p>
                  <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-line bg-white px-4 py-2.5 text-sm">
                    <input type="checkbox" checked={includeClosed} onChange={(e) => set('closed', e.target.checked ? '1' : null)} className="h-4 w-4 accent-[#214D40]" />
                    Include reunited &amp; closed
                  </label>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results */}
      <section className="container-x pt-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[15px] text-ink/70" aria-live="polite">
            <b className="font-display text-2xl font-extrabold text-ink">{results.length}</b> {results.length === 1 ? 'item' : 'items'}
            {params.get('q') && (
              <>
                {' '}
                for “<span className="font-semibold text-ink">{params.get('q')}</span>”
              </>
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <button onClick={() => set('category', null)} className="chip !bg-sage">
                {category} <X className="h-3 w-3" />
              </button>
            )}
            {location && (
              <button onClick={() => set('location', null)} className="chip !bg-sage">
                {location} <X className="h-3 w-3" />
              </button>
            )}
            {(activeCount > 0 || params.get('q')) && (
              <button onClick={clearAll} className="text-[13px] font-semibold text-forest underline underline-offset-4">
                Clear all
              </button>
            )}
            <select value={sort} onChange={(e) => set('sort', e.target.value === 'recent' ? null : e.target.value)} className="rounded-full border border-line bg-white px-3 py-1.5 text-[13px] font-medium outline-none" aria-label="Sort">
              <option value="recent">Recently reported</option>
              <option value="oldest">Oldest</option>
              <option value="updated">Recently updated</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <ItemCardSkeleton key={i} />
            ))}
          </div>
        ) : results.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-7 w-7" />}
            title="Nothing here — yet."
            body="No listings match your search. Try different words, clear some filters, or report the item so the campus can help."
            action={
              <div className="flex flex-col gap-2 sm:flex-row">
                <button onClick={clearAll} className="btn-ghost">
                  Clear filters
                </button>
                <Link to="/report" className="btn-primary">
                  Report an item
                </Link>
              </div>
            }
          />
        ) : view === 'grid' ? (
          <motion.div layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {results.map((it, i) => (
              <motion.div key={it.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 10) * 0.04, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
                <ItemCard item={it} />
              </motion.div>
            ))}
          </motion.div>
        ) : (
          <div className="border-t border-line">
            {results.map((it) => (
              <ItemRow key={it.id} item={it} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
