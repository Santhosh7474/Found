import { ArrowUpRight, Calendar, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Item } from '../lib/types'
import { ITEM_STATUS, cn, relativeDay } from '../lib/utils'
import { ItemImage, Pill, TypeBadge } from './ui'

export function ItemCard({ item, className, size = 'md' }: { item: Item; className?: string; size?: 'md' | 'lg' }) {
  const st = ITEM_STATUS[item.status]
  return (
    <Link
      to={`/items/${item.id}`}
      className={cn('group relative block focus-visible:outline-offset-4', className)}
      aria-label={`${item.type} — ${item.title}`}
    >
      <div className="relative overflow-hidden rounded-[22px] bg-white">
        <ItemImage
          item={item}
          className={cn('w-full', size === 'lg' ? 'aspect-[4/5]' : 'aspect-[5/4]')}
          imgClassName="transition-transform duration-[1200ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]"
        />
        <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
          <TypeBadge type={item.type} />
          {item.status !== 'open' && <Pill tone={st.tone}>{st.label}</Pill>}
        </div>
        <span className="absolute right-3.5 top-3.5 font-mono text-[10px] tracking-[0.14em] text-ink/45">{item.ref}</span>
        <span className="absolute bottom-3.5 right-3.5 flex h-10 w-10 translate-y-3 items-center justify-center rounded-full bg-ink text-paper opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      <div className="px-1 pt-4">
        <p className="eyebrow !text-[10.5px]">{item.category}</p>
        <h3 className="mt-1.5 text-[19px] font-bold leading-snug tracking-[-0.02em] transition-colors group-hover:text-forest">{item.title}</h3>
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" /> {item.location}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> {relativeDay(item.date)}
          </span>
        </div>
      </div>
    </Link>
  )
}

export function ItemRow({ item }: { item: Item }) {
  const st = ITEM_STATUS[item.status]
  return (
    <Link
      to={`/items/${item.id}`}
      className="group grid grid-cols-[88px_1fr] items-center gap-4 border-b border-line py-4 transition-colors hover:bg-white/60 sm:grid-cols-[112px_1.6fr_1fr_1fr_auto] sm:gap-6 sm:px-3"
    >
      <ItemImage item={item} className="aspect-square w-full rounded-2xl" imgClassName="transition-transform duration-700 group-hover:scale-105" />
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <TypeBadge type={item.type} />
          <span className="font-mono text-[10px] text-muted">{item.ref}</span>
        </div>
        <h3 className="mt-2 truncate text-lg font-bold tracking-[-0.02em] group-hover:text-forest">{item.title}</h3>
        <p className="mt-0.5 text-[13px] text-muted sm:hidden">
          {item.location} · {relativeDay(item.date)}
        </p>
        <p className="mt-1 hidden text-[13px] text-muted sm:block">{item.category}</p>
      </div>
      <div className="hidden text-sm sm:block">
        <p className="eyebrow !text-[10px]">Location</p>
        <p className="mt-1 font-medium">{item.location}</p>
      </div>
      <div className="hidden text-sm sm:block">
        <p className="eyebrow !text-[10px]">Date</p>
        <p className="mt-1 font-medium">{relativeDay(item.date)}</p>
      </div>
      <div className="hidden items-center gap-3 sm:flex">
        <Pill tone={st.tone}>{st.label}</Pill>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-line transition group-hover:border-ink group-hover:bg-ink group-hover:text-paper">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  )
}

export function ItemCardSkeleton() {
  return (
    <div>
      <div className="skeleton aspect-[5/4] rounded-[22px]" />
      <div className="skeleton mt-4 h-3 w-20 rounded" />
      <div className="skeleton mt-3 h-5 w-3/4 rounded" />
      <div className="skeleton mt-3 h-3 w-1/2 rounded" />
    </div>
  )
}
