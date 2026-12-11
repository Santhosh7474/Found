import { AlertCircle, Bell, CheckCheck, CheckCircle2, Info, Sparkles, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AccountNav } from '../components/AccountNav'
import { EmptyState, PageHeader, useToast } from '../components/ui'
import { useStore } from '../lib/store'
import type { NotificationType } from '../lib/types'
import { cn, relativeTime } from '../lib/utils'

type Filter = 'all' | 'unread' | 'match' | 'claims' | 'reunited'

function nIcon(t: NotificationType) {
  switch (t) {
    case 'match':
      return { Icon: Sparkles, bg: 'bg-orange/25 text-[#8a4317]' }
    case 'claim_approved':
    case 'reunited':
      return { Icon: CheckCircle2, bg: 'bg-mint text-forest' }
    case 'claim_rejected':
      return { Icon: XCircle, bg: 'bg-red-100 text-red-700' }
    case 'info_required':
      return { Icon: AlertCircle, bg: 'bg-orange/20 text-[#9a4d1c]' }
    case 'claim_new':
    case 'claim_update':
      return { Icon: Bell, bg: 'bg-sage text-forest' }
    default:
      return { Icon: Info, bg: 'bg-paper text-ink' }
  }
}

export default function Notifications() {
  const { db, user, markRead, markAllRead } = useStore()
  const [filter, setFilter] = useState<Filter>('all')
  const nav = useNavigate()
  const toast = useToast()

  const mine = useMemo(() => {
    if (!user) return []
    return db.notifications
      .filter((n) => n.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }, [db.notifications, user])

  const filtered = useMemo(() => {
    return mine.filter((n) => {
      if (filter === 'unread') return !n.read
      if (filter === 'match') return n.type === 'match'
      if (filter === 'claims') return ['claim_new', 'claim_update', 'claim_approved', 'claim_rejected', 'info_required'].includes(n.type)
      if (filter === 'reunited') return n.type === 'reunited'
      return true
    })
  }, [mine, filter])

  if (!user) return null

  const unreadCount = mine.filter((n) => !n.read).length

  return (
    <div>
      <PageHeader
        eyebrow="Activity feed"
        title="Notifications"
        body="Real-time alerts for potential smart matches, incoming ownership claims, verification requests, and campus reunions."
      >
        {unreadCount > 0 && (
          <button
            onClick={() => {
              markAllRead()
              toast({ title: 'All notifications marked as read', tone: 'info' })
            }}
            className="btn-ghost"
          >
            <CheckCheck className="h-4 w-4" /> Mark all read ({unreadCount})
          </button>
        )}
      </PageHeader>

      <AccountNav />

      <section className="container-x py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {(
            [
              ['all', 'All'],
              ['unread', `Unread (${unreadCount})`],
              ['match', 'Matches'],
              ['claims', 'Claims'],
              ['reunited', 'Reunions'],
            ] as const
          ).map(([k, lbl]) => (
            <button key={k} onClick={() => setFilter(k)} className={cn('chip', filter === k && 'chip-active')}>
              {lbl}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-7 w-7" />}
            title="No notifications in this view"
            body="When new matches, claim updates, or reunions happen for your account, they appear here immediately."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => {
              const { Icon, bg } = nIcon(n.type)
              return (
                <button
                  key={n.id}
                  onClick={() => {
                    markRead(n.id)
                    if (n.link) nav(n.link)
                  }}
                  className={cn(
                    'flex w-full items-start gap-4 rounded-[22px] border p-5 text-left transition hover:border-forest',
                    n.read ? 'border-line bg-white/65' : 'border-forest/30 bg-white shadow-sm',
                  )}
                >
                  <span className={cn('mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl', bg)}>
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-base font-bold">
                        {n.title}
                        {!n.read && <span className="ml-2 inline-block h-2 w-2 rounded-full bg-orange align-middle" />}
                      </p>
                      <span className="font-mono text-[11px] text-muted">{relativeTime(n.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-ink/75">{n.body}</p>
                    {n.link && <p className="mt-2 text-xs font-semibold text-forest underline underline-offset-4">Open details</p>}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
