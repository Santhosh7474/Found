import { ArrowRight, Bell, CheckCircle2, FileStack, Inbox, Plus, Sparkles } from 'lucide-react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { AccountNav } from '../components/AccountNav'
import { Counter, EmptyState, ItemImage, PageHeader, Pill, Reveal, TypeBadge } from '../components/ui'
import { findMatches, similarityLabel } from '../lib/matching'
import { useStore } from '../lib/store'
import { CLAIM_STATUS, ITEM_STATUS, formatDate, relativeTime } from '../lib/utils'

export default function Dashboard() {
  const { db, user, getItem, markRead } = useStore()

  const myItems = useMemo(
    () => (user ? db.items.filter((i) => i.reporterId === user.id && i.status !== 'removed') : []),
    [db.items, user],
  )
  const activeLost = myItems.filter((i) => i.type === 'lost' && i.status === 'open')
  const activeFound = myItems.filter((i) => i.type === 'found' && (i.status === 'open' || i.status === 'claimed'))

  const myItemIds = useMemo(() => new Set(myItems.map((i) => i.id)), [myItems])
  const myClaimsSent = user ? db.claims.filter((c) => c.claimantId === user.id) : []
  const myClaimsReceived = db.claims.filter((c) => myItemIds.has(c.itemId))
  const pendingClaims = [...myClaimsSent, ...myClaimsReceived].filter((c) =>
    ['submitted', 'under_review', 'info_required', 'approved'].includes(c.status),
  )

  const myNotifications = user ? db.notifications.filter((n) => n.userId === user.id) : []
  const unreadCount = myNotifications.filter((n) => !n.read).length

  const potentialMatches = useMemo(() => {
    const out: { myItem: (typeof myItems)[0]; match: ReturnType<typeof findMatches>[0] }[] = []
    myItems
      .filter((i) => i.status === 'open')
      .forEach((mine) => {
        findMatches(mine, db.items, 2).forEach((m) => out.push({ myItem: mine, match: m }))
      })
    return out.sort((a, b) => b.match.score - a.match.score).slice(0, 4)
  }, [myItems, db.items])

  if (!user) return null

  const cards = [
    { k: 'Active lost reports', v: activeLost.length, to: '/my-reports', tone: 'bg-white' },
    { k: 'Active found reports', v: activeFound.length, to: '/my-reports', tone: 'bg-white' },
    { k: 'Pending claims', v: pendingClaims.length, to: '/my-claims', tone: 'bg-sage/60' },
    { k: 'Unread notifications', v: unreadCount, to: '/notifications', tone: 'bg-white' },
  ]

  return (
    <div>
      <PageHeader
        eyebrow={user.persona ? `${user.persona} · ${user.department}` : user.department}
        title={
          <>
            Welcome back, <span className="text-forest">{user.name.split(' ')[0]}.</span>
          </>
        }
        body="Track your active reports, review ownership claims, and catch smart match alerts across campus."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/report" className="btn-primary">
            <Plus className="h-4 w-4" /> Report an Item
          </Link>
          <Link to="/explore" className="btn-ghost">
            Explore listings
          </Link>
        </div>
      </PageHeader>

      <AccountNav />

      <div className="container-x py-12">
        {/* Summary counters */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map((c, idx) => (
            <Reveal key={c.k} delay={idx * 0.05}>
              <Link to={c.to} className={`block rounded-[24px] border border-line p-6 transition hover:border-forest ${c.tone}`}>
                <p className="eyebrow !text-[10px]">{c.k}</p>
                <p className="mt-3 font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">
                  <Counter value={c.v} />
                </p>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Active Reports & Smart Matches */}
          <div className="space-y-10">
            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-extrabold">Your recent reports</h2>
                <Link to="/my-reports" className="text-sm font-semibold text-forest underline underline-offset-4">
                  Manage all ({myItems.length})
                </Link>
              </div>
              {myItems.length === 0 ? (
                <div className="mt-4">
                  <EmptyState
                    icon={<FileStack className="h-6 w-6" />}
                    title="No reports yet"
                    body="Missing something or spotted an unattended item? Publish a report in under a minute."
                    action={
                      <Link to="/report" className="btn-primary">
                        Create your first report
                      </Link>
                    }
                  />
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {myItems.slice(0, 4).map((it) => (
                    <Link
                      key={it.id}
                      to={`/items/${it.id}`}
                      className="flex items-center gap-4 rounded-[22px] border border-line bg-white p-4 transition hover:border-forest"
                    >
                      <ItemImage item={it} className="h-16 w-16 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <TypeBadge type={it.type} />
                          <Pill tone={ITEM_STATUS[it.status].tone}>{ITEM_STATUS[it.status].label}</Pill>
                        </div>
                        <p className="mt-1.5 truncate font-display font-bold">{it.title}</p>
                        <p className="text-xs text-muted">
                          {it.location} · {formatDate(it.date)}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
                    </Link>
                  ))}
                </div>
              )}
            </section>

            {/* Potential Matches */}
            <section>
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-2xl font-extrabold">
                  <Sparkles className="h-5 w-5 text-orange" /> Potential matches
                </h2>
              </div>
              {potentialMatches.length === 0 ? (
                <p className="mt-4 rounded-[22px] border border-dashed border-line bg-white/60 p-6 text-sm text-muted">
                  No algorithmic matches yet for your open reports. FOUND checks every new campus report automatically.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {potentialMatches.map(({ myItem, match }) => (
                    <Link
                      key={`${myItem.id}-${match.item.id}`}
                      to={`/items/${match.item.id}`}
                      className="flex items-center gap-4 rounded-[22px] border border-forest/20 bg-sage/45 p-4 transition hover:border-forest"
                    >
                      <ItemImage item={match.item} className="h-16 w-16 shrink-0 rounded-xl" />
                      <div className="min-w-0 flex-1">
                        <span className="rounded-full bg-mint px-2.5 py-0.5 font-mono text-[10px] font-semibold text-forest">
                          {similarityLabel(match.score)} · For your {myItem.type} “{myItem.title}”
                        </span>
                        <p className="mt-1.5 truncate font-display font-bold">{match.item.title}</p>
                        <p className="text-xs text-muted">
                          {match.item.location} · {formatDate(match.item.date)}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-forest" />
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Pending Claims & Recent Notifications */}
          <div className="space-y-10">
            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-extrabold">Claims requiring attention</h2>
                <Link to="/my-claims" className="text-sm font-semibold text-forest underline underline-offset-4">
                  Open My Claims
                </Link>
              </div>
              {pendingClaims.length === 0 ? (
                <div className="mt-4 flex items-center gap-3 rounded-[22px] border border-line bg-white p-6 text-sm text-muted">
                  <Inbox className="h-5 w-5 text-forest" /> No pending claims right now.
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {pendingClaims.slice(0, 4).map((c) => {
                    const it = getItem(c.itemId)
                    const isIncoming = myItemIds.has(c.itemId)
                    return (
                      <Link
                        key={c.id}
                        to={isIncoming ? '/my-claims?tab=received' : '/my-claims'}
                        className="block rounded-[22px] border border-line bg-white p-4 transition hover:border-forest"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="eyebrow !text-[10px]">{isIncoming ? 'Incoming claim on your item' : 'Your submitted claim'}</span>
                          <Pill tone={CLAIM_STATUS[c.status].tone}>{CLAIM_STATUS[c.status].label}</Pill>
                        </div>
                        <p className="mt-2 font-display font-bold">{it?.title ?? 'Item'}</p>
                        <p className="mt-1 line-clamp-1 text-xs text-muted">{c.evidence}</p>
                      </Link>
                    )
                  })}
                </div>
              )}
            </section>

            <section>
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-extrabold">Recent notifications</h2>
                <Link to="/notifications" className="text-sm font-semibold text-forest underline underline-offset-4">
                  View all ({myNotifications.length})
                </Link>
              </div>
              {myNotifications.length === 0 ? (
                <div className="mt-4 flex items-center gap-3 rounded-[22px] border border-line bg-white p-6 text-sm text-muted">
                  <CheckCircle2 className="h-5 w-5 text-forest" /> You’re all caught up.
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {myNotifications.slice(0, 5).map((n) => (
                    <Link
                      key={n.id}
                      to={n.link ?? '/notifications'}
                      onClick={() => markRead(n.id)}
                      className={`flex items-start gap-3 rounded-[20px] border p-4 transition hover:border-forest ${n.read ? 'border-line bg-white/60' : 'border-forest/25 bg-white shadow-sm'}`}
                    >
                      <span className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${n.read ? 'bg-paper text-muted' : 'bg-mint text-forest'}`}>
                        <Bell className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="truncate text-sm font-bold">{n.title}</p>
                          <span className="shrink-0 font-mono text-[10px] text-muted">{relativeTime(n.createdAt)}</span>
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-xs text-muted">{n.body}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
