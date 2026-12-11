import {
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Eye,
  FileStack,
  Flag,
  Lock,
  MapPin,
  Plus,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  Users,
  XCircle,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar, Confirm, Counter, EmptyState, ItemImage, Logo, Pill, TypeBadge, useToast } from '../components/ui'
import { useStats, useStore } from '../lib/store'
import { CATEGORIES, type Claim, type Item } from '../lib/types'
import { CLAIM_STATUS, ITEM_STATUS, cn, formatDate } from '../lib/utils'

type Tab = 'overview' | 'listings' | 'moderation' | 'claims' | 'users' | 'locations'

export default function Admin() {
  const {
    db,
    user,
    getItem,
    getUser,
    setItemStatus,
    dismissFlag,
    claimAction,
    setUserStatus,
    setUserRole,
    addLocation,
    toggleLocation,
    resetDemo,
  } = useStore()
  const stats = useStats()
  const toast = useToast()
  const [params, setParams] = useSearchParams()

  const tab = (params.get('tab') as Tab | null) ?? 'overview'
  const setTab = (t: Tab) => {
    const next = new URLSearchParams(params)
    if (t === 'overview') next.delete('tab')
    else next.set('tab', t)
    setParams(next, { replace: true })
  }

  // Listings filter state
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  // Claims filter state
  const [claimFilter, setClaimFilter] = useState<'escalated' | 'all'>('escalated')

  // Add location form
  const [locName, setLocName] = useState('')
  const [locDesc, setLocDesc] = useState('')

  // Confirmations
  const [confirmItem, setConfirmItem] = useState<{ item: Item; next: 'removed' | 'open' } | null>(null)
  const [confirmClaim, setConfirmClaim] = useState<{ claim: Claim; action: 'approve' | 'reject' | 'returned' } | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const flaggedItems = useMemo(() => db.items.filter((i) => i.flagged && i.status !== 'removed'), [db.items])
  const escalatedClaims = useMemo(() => db.claims.filter((c) => c.escalated), [db.claims])

  const filteredListings = useMemo(() => {
    const q = search.trim().toLowerCase()
    return db.items
      .filter((i) => (typeFilter === 'all' ? true : i.type === typeFilter))
      .filter((i) => (statusFilter === 'all' ? true : i.status === statusFilter))
      .filter((i) => !q || `${i.title} ${i.ref} ${i.location} ${i.category}`.toLowerCase().includes(q))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [db.items, search, typeFilter, statusFilter])

  const shownClaims = useMemo(() => {
    const list = claimFilter === 'escalated' ? escalatedClaims : db.claims
    return [...list].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [db.claims, escalatedClaims, claimFilter])

  const categoryCounts = useMemo(() => {
    return CATEGORIES.map((c) => ({
      name: c,
      count: db.items.filter((i) => i.status !== 'removed' && i.category === c).length,
    })).sort((a, b) => b.count - a.count)
  }, [db.items])

  const locationCounts = useMemo(() => {
    return db.locations
      .map((l) => ({
        name: l.name,
        count: db.items.filter((i) => i.status !== 'removed' && i.location === l.name).length,
      }))
      .sort((a, b) => b.count - a.count)
  }, [db.items, db.locations])

  const maxCat = Math.max(1, ...categoryCounts.map((c) => c.count))
  const maxLoc = Math.max(1, ...locationCounts.map((l) => l.count))

  if (!user || user.role !== 'admin') return null

  const tabs: { id: Tab; label: string; icon: typeof BarChart3; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'listings', label: 'Listings', icon: FileStack, badge: db.items.length },
    { id: 'moderation', label: 'Moderation', icon: Flag, badge: flaggedItems.length },
    { id: 'claims', label: 'Claims', icon: ShieldAlert, badge: escalatedClaims.length },
    { id: 'users', label: 'Users', icon: Users, badge: db.users.length },
    { id: 'locations', label: 'Locations', icon: MapPin, badge: db.locations.length },
  ]

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault()
    if (!locName.trim()) return
    addLocation(locName.trim(), locDesc.trim() || 'Campus location')
    toast({ title: 'Campus location added', body: locName.trim() })
    setLocName('')
    setLocDesc('')
  }

  return (
    <div className="min-h-screen pb-24 pt-24 sm:pt-28">
      {/* Top admin bar */}
      <div className="border-b border-line bg-white/75">
        <div className="container-x flex flex-wrap items-center justify-between gap-4 py-6">
          <div>
            <div className="flex items-center gap-3">
              <Logo />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-paper">
                <Shield className="h-3 w-3 text-orange" /> Admin portal
              </span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">Campus operations &amp; moderation</h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/" className="btn-ghost !py-2.5 text-sm">
              <ArrowLeft className="h-4 w-4" /> Public website
            </Link>
            <button onClick={() => setConfirmReset(true)} className="btn-dark !py-2.5 text-sm">
              <RotateCcw className="h-4 w-4" /> Reset demo data
            </button>
          </div>
        </div>

        {/* Navigation tabs */}
        <div className="container-x no-scrollbar flex items-center gap-2 overflow-x-auto pb-4">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition',
                tab === t.id ? 'bg-forest text-white' : 'border border-line bg-white text-ink/75 hover:border-ink/40',
              )}
            >
              <t.icon className="h-4 w-4" />
              <span>{t.label}</span>
              {typeof t.badge === 'number' && t.badge > 0 && (
                <span
                  className={cn(
                    'rounded-full px-2 py-0.5 font-mono text-[10px] font-bold',
                    t.id === 'moderation' || t.id === 'claims' ? 'bg-orange text-ink' : tab === t.id ? 'bg-white/20 text-white' : 'bg-paper text-muted',
                  )}
                >
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="container-x pt-10">
        {/* ───────── OVERVIEW TAB ───────── */}
        {tab === 'overview' && (
          <div className="space-y-10">
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
              {[
                { k: 'Total users', v: stats.users },
                { k: 'Total reports', v: stats.reported },
                { k: 'Lost listings', v: stats.lost },
                { k: 'Found listings', v: stats.found },
                { k: 'Pending claims', v: stats.pendingClaims },
                { k: 'Reunited items', v: stats.reunited },
              ].map((s) => (
                <div key={s.k} className="rounded-[22px] border border-line bg-white p-5">
                  <p className="eyebrow !text-[10px]">{s.k}</p>
                  <p className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
                    <Counter value={s.v} />
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <button
                onClick={() => setTab('moderation')}
                className="flex items-center justify-between rounded-[26px] border border-orange/40 bg-orange/15 p-6 text-left transition hover:border-orange"
              >
                <div>
                  <p className="eyebrow !text-[#8a4317]">Moderation queue</p>
                  <p className="mt-1 font-display text-2xl font-extrabold">{flaggedItems.length} flagged listing{flaggedItems.length === 1 ? '' : 's'}</p>
                  <p className="mt-1 text-sm text-ink/70">Inspect community flags and remove spam or policy violations.</p>
                </div>
                <Flag className="h-8 w-8 shrink-0 text-[#8a4317]" />
              </button>

              <button
                onClick={() => setTab('claims')}
                className="flex items-center justify-between rounded-[26px] border border-forest/25 bg-sage/60 p-6 text-left transition hover:border-forest"
              >
                <div>
                  <p className="eyebrow !text-forest">Escalated claims</p>
                  <p className="mt-1 font-display text-2xl font-extrabold">{escalatedClaims.length} escalated claim{escalatedClaims.length === 1 ? '' : 's'}</p>
                  <p className="mt-1 text-sm text-ink/70">Compare private item notes against claimant evidence to resolve disputes.</p>
                </div>
                <ShieldAlert className="h-8 w-8 shrink-0 text-forest" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              <div className="rounded-[28px] border border-line bg-white p-7">
                <p className="eyebrow">Recovery statistics by category</p>
                <ul className="mt-5 space-y-3.5">
                  {categoryCounts.map((c) => (
                    <li key={c.name} className="grid grid-cols-[110px_1fr_30px] items-center gap-4 text-sm">
                      <span className="truncate font-medium">{c.name}</span>
                      <span className="h-2.5 overflow-hidden rounded-full bg-paper">
                        <span className="block h-full rounded-full bg-forest" style={{ width: `${(c.count / maxCat) * 100}%` }} />
                      </span>
                      <span className="text-right font-mono text-xs text-muted">{c.count}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[28px] border border-line bg-white p-7">
                <p className="eyebrow">Reports by campus location</p>
                <ul className="mt-5 space-y-3.5">
                  {locationCounts.map((l) => (
                    <li key={l.name} className="grid grid-cols-[130px_1fr_30px] items-center gap-4 text-sm">
                      <span className="truncate font-medium">{l.name}</span>
                      <span className="h-2.5 overflow-hidden rounded-full bg-paper">
                        <span className="block h-full rounded-full bg-orange" style={{ width: `${(l.count / maxLoc) * 100}%` }} />
                      </span>
                      <span className="text-right font-mono text-xs text-muted">{l.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* ───────── LISTINGS TAB ───────── */}
        {tab === 'listings' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex min-w-[240px] flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 py-2">
                <Search className="h-4 w-4 text-muted" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by title, ref, category or location…"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
              <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as 'all' | 'lost' | 'found')} className="chip !py-2">
                <option value="all">All types</option>
                <option value="lost">Lost</option>
                <option value="found">Found</option>
              </select>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="chip !py-2">
                <option value="all">All statuses</option>
                <option value="open">Active</option>
                <option value="claimed">Claim approved</option>
                <option value="returned">Returned</option>
                <option value="recovered">Recovered</option>
                <option value="closed">Closed</option>
                <option value="removed">Removed</option>
              </select>
            </div>

            <div className="overflow-x-auto rounded-[24px] border border-line bg-white">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-line bg-paper/60 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  <tr>
                    <th className="px-5 py-4">Item</th>
                    <th className="px-4 py-4">Type</th>
                    <th className="px-4 py-4">Location</th>
                    <th className="px-4 py-4">Reporter</th>
                    <th className="px-4 py-4">Status</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredListings.map((it) => {
                    const rep = getUser(it.reporterId)
                    return (
                      <tr key={it.id} className="hover:bg-paper/40">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <ItemImage item={it} className="h-11 w-11 shrink-0 rounded-xl" />
                            <div>
                              <p className="font-bold">{it.title}</p>
                              <p className="font-mono text-[11px] text-muted">
                                {it.ref} · {it.category}
                                {it.flagged ? ' · Flagged' : ''}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <TypeBadge type={it.type} />
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-medium">{it.location}</p>
                          <p className="text-xs text-muted">{formatDate(it.date)}</p>
                        </td>
                        <td className="px-4 py-4">{rep?.name ?? 'Unknown'}</td>
                        <td className="px-4 py-4">
                          <Pill tone={ITEM_STATUS[it.status].tone}>{ITEM_STATUS[it.status].label}</Pill>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link to={`/items/${it.id}`} className="chip !py-1.5 text-xs">
                              <Eye className="h-3.5 w-3.5" /> View
                            </Link>
                            {it.flagged && it.status !== 'removed' && (
                              <button
                                onClick={() => {
                                  dismissFlag(it.id)
                                  toast({ title: 'Flag dismissed', tone: 'info' })
                                }}
                                className="chip !py-1.5 text-xs"
                              >
                                Dismiss flag
                              </button>
                            )}
                            {it.status !== 'removed' ? (
                              <button onClick={() => setConfirmItem({ item: it, next: 'removed' })} className="chip !py-1.5 text-xs text-red-700 hover:border-red-400">
                                <Trash2 className="h-3.5 w-3.5" /> Remove
                              </button>
                            ) : (
                              <button onClick={() => setConfirmItem({ item: it, next: 'open' })} className="chip !py-1.5 text-xs text-forest">
                                Restore
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ───────── MODERATION TAB ───────── */}
        {tab === 'moderation' && (
          <div>
            {flaggedItems.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-7 w-7" />}
                title="Moderation queue is clear"
                body="No flagged reports need review right now."
              />
            ) : (
              <div className="space-y-4">
                {flaggedItems.map((it) => {
                  const rep = getUser(it.reporterId)
                  return (
                    <div key={it.id} className="flex flex-col gap-6 rounded-[26px] border border-orange/40 bg-white p-6 lg:flex-row lg:items-center">
                      <ItemImage item={it} className="h-28 w-28 shrink-0 rounded-2xl" />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-orange/25 px-3 py-1 font-mono text-[10.5px] font-semibold uppercase text-[#8a4317]">
                            <Flag className="h-3 w-3" /> Flagged
                          </span>
                          <span className="font-mono text-xs text-muted">{it.ref}</span>
                        </div>
                        <h3 className="mt-2 text-xl font-bold">{it.title}</h3>
                        <p className="mt-1 text-sm text-ink/75">{it.description}</p>
                        {it.flagReason && (
                          <p className="mt-3 rounded-xl bg-orange/15 px-3.5 py-2 text-xs font-medium text-[#7a3d14]">
                            <b>Flag reason:</b> {it.flagReason}
                          </p>
                        )}
                        <p className="mt-2 text-xs text-muted">
                          Reported by {rep?.name ?? 'Unknown'} ({rep?.email}) · {it.location}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => {
                            dismissFlag(it.id)
                            toast({ title: 'Flag dismissed', body: `“${it.title}” kept active.` })
                          }}
                          className="btn-ghost !py-2.5 text-sm"
                        >
                          Dismiss flag
                        </button>
                        <button onClick={() => setConfirmItem({ item: it, next: 'removed' })} className="btn bg-red-700 !py-2.5 text-sm text-white hover:bg-red-800">
                          <Trash2 className="h-4 w-4" /> Remove listing
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ───────── CLAIMS TAB ───────── */}
        {tab === 'claims' && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              <button onClick={() => setClaimFilter('escalated')} className={cn('chip', claimFilter === 'escalated' && 'chip-active')}>
                Escalated ({escalatedClaims.length})
              </button>
              <button onClick={() => setClaimFilter('all')} className={cn('chip', claimFilter === 'all' && 'chip-active')}>
                All claims ({db.claims.length})
              </button>
            </div>

            {shownClaims.length === 0 ? (
              <EmptyState icon={<CheckCircle2 className="h-7 w-7" />} title="No claims in this filter" body="Escalated claims appear here when a student requests administrator arbitration." />
            ) : (
              <div className="space-y-5">
                {shownClaims.map((c) => {
                  const it = getItem(c.itemId)
                  const finder = it ? getUser(it.reporterId) : undefined
                  const claimant = getUser(c.claimantId)
                  if (!it) return null
                  return (
                    <div key={c.id} className="rounded-[26px] border border-line bg-white p-6">
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Pill tone={CLAIM_STATUS[c.status].tone}>{CLAIM_STATUS[c.status].label}</Pill>
                            {c.escalated && <span className="rounded-full bg-orange px-2.5 py-0.5 font-mono text-[10px] font-bold text-ink">ESCALATED</span>}
                            <span className="font-mono text-xs text-muted">{it.ref}</span>
                          </div>
                          <Link to={`/items/${it.id}`} className="mt-2 block text-xl font-bold hover:text-forest">
                            {it.title}
                          </Link>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {['submitted', 'under_review', 'info_required'].includes(c.status) && (
                            <>
                              <button onClick={() => setConfirmClaim({ claim: c, action: 'approve' })} className="btn-primary !px-4 !py-2 text-xs">
                                Approve claim
                              </button>
                              <button onClick={() => setConfirmClaim({ claim: c, action: 'reject' })} className="chip text-red-700">
                                <XCircle className="h-3.5 w-3.5" /> Reject
                              </button>
                            </>
                          )}
                          {c.status === 'approved' && (
                            <button onClick={() => setConfirmClaim({ claim: c, action: 'returned' })} className="btn-orange !px-4 !py-2 text-xs">
                              Mark returned
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="mt-5 grid gap-5 md:grid-cols-2">
                        <div className="rounded-2xl border border-forest/20 bg-sage/50 p-4 text-sm">
                          <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-forest">
                            <Lock className="h-3 w-3" /> Finder’s private note ({finder?.name})
                          </p>
                          <p className="mt-2 text-ink/85">{it.privateDetails || 'No private note provided.'}</p>
                        </div>
                        <div className="rounded-2xl bg-paper p-4 text-sm">
                          <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-muted">
                            Claimant’s evidence ({claimant?.name})
                          </p>
                          <p className="mt-2 text-ink/85">{c.evidence}</p>
                          {c.infoRequest && (
                            <p className="mt-2 text-xs text-muted">
                              <b>Finder asked:</b> {c.infoRequest} {c.extraInfo ? `— Reply: ${c.extraInfo}` : '(awaiting reply)'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* ───────── USERS TAB ───────── */}
        {tab === 'users' && (
          <div className="overflow-x-auto rounded-[24px] border border-line bg-white">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-line bg-paper/60 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-5 py-4">User</th>
                  <th className="px-4 py-4">Department</th>
                  <th className="px-4 py-4">Activity</th>
                  <th className="px-4 py-4">Role</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {db.users.map((u) => {
                  const reps = db.items.filter((i) => i.reporterId === u.id).length
                  const clms = db.claims.filter((c) => c.claimantId === u.id).length
                  const isSelf = u.id === user.id
                  return (
                    <tr key={u.id} className="hover:bg-paper/40">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.name} tone={u.avatar} size={36} />
                          <div>
                            <p className="font-bold">
                              {u.name} {u.persona && <span className="ml-1 font-mono text-[10px] text-forest">({u.persona})</span>}
                            </p>
                            <p className="text-xs text-muted">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">{u.department}</td>
                      <td className="px-4 py-4 font-mono text-xs text-muted">
                        {reps} reports · {clms} claims
                      </td>
                      <td className="px-4 py-4">
                        <Pill tone={u.role === 'admin' ? 'bg-ink text-paper' : 'bg-sage text-forest'}>{u.role}</Pill>
                      </td>
                      <td className="px-4 py-4">
                        <Pill tone={u.status === 'active' ? 'bg-mint text-forest' : 'bg-red-100 text-red-800'}>{u.status}</Pill>
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isSelf ? (
                          <span className="font-mono text-xs text-muted">Current admin</span>
                        ) : (
                          <div className="inline-flex gap-2">
                            <button
                              onClick={() => {
                                const next = u.role === 'admin' ? 'student' : 'admin'
                                setUserRole(u.id, next)
                                toast({ title: `${u.name} role updated`, body: `Now ${next}`, tone: 'info' })
                              }}
                              className="chip !py-1.5 text-xs"
                            >
                              Make {u.role === 'admin' ? 'student' : 'admin'}
                            </button>
                            <button
                              onClick={() => {
                                const next = u.status === 'active' ? 'suspended' : 'active'
                                setUserStatus(u.id, next)
                                toast({ title: `${u.name} ${next}`, tone: 'info' })
                              }}
                              className={cn('chip !py-1.5 text-xs', u.status === 'active' ? 'text-red-700' : 'text-forest')}
                            >
                              {u.status === 'active' ? 'Suspend' : 'Activate'}
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* ───────── LOCATIONS TAB ───────── */}
        {tab === 'locations' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-3">
              {db.locations.map((l) => {
                const count = db.items.filter((i) => i.location === l.name && i.status !== 'removed').length
                return (
                  <div key={l.id} className="flex items-center justify-between gap-4 rounded-[22px] border border-line bg-white p-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4 text-forest" />
                        <p className="font-display text-lg font-bold">{l.name}</p>
                        <Pill tone={l.active ? 'bg-mint text-forest' : 'bg-line text-muted'}>{l.active ? 'Active' : 'Hidden'}</Pill>
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {l.description} · {count} listings
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        toggleLocation(l.id)
                        toast({ title: `${l.name} ${l.active ? 'hidden' : 'activated'}`, tone: 'info' })
                      }}
                      className="chip"
                    >
                      {l.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                )
              })}
            </div>

            <form onSubmit={handleAddLocation} className="h-fit rounded-[28px] border border-line bg-white p-7">
              <p className="eyebrow">Campus directory</p>
              <h2 className="mt-1 text-2xl font-extrabold">Add campus location</h2>
              <p className="mt-1 text-sm text-muted">New locations appear immediately in the Report wizard and Explore filters.</p>
              <div className="mt-6 space-y-4">
                <div>
                  <label className="label" htmlFor="loc-name">Location name *</label>
                  <input id="loc-name" value={locName} onChange={(e) => setLocName(e.target.value)} placeholder="e.g. Innovation Hub" className="input" required />
                </div>
                <div>
                  <label className="label" htmlFor="loc-desc">Description</label>
                  <input id="loc-desc" value={locDesc} onChange={(e) => setLocDesc(e.target.value)} placeholder="e.g. Maker space & expo hall" className="input" />
                </div>
                <button type="submit" className="btn-primary w-full !py-3.5">
                  <Plus className="h-4 w-4" /> Add location
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      <Confirm
        open={!!confirmItem}
        onClose={() => setConfirmItem(null)}
        title={confirmItem?.next === 'removed' ? 'Remove this listing?' : 'Restore this listing?'}
        body={
          confirmItem?.next === 'removed'
            ? 'Removing hides this listing publicly and cancels any active claims on it.'
            : 'Restoring makes this listing searchable again on Explore.'
        }
        confirmLabel={confirmItem?.next === 'removed' ? 'Remove listing' : 'Restore'}
        tone={confirmItem?.next === 'removed' ? 'danger' : 'primary'}
        onConfirm={() => {
          if (!confirmItem) return
          setItemStatus(confirmItem.item.id, confirmItem.next)
          toast({ title: confirmItem.next === 'removed' ? 'Listing removed' : 'Listing restored' })
        }}
      />

      <Confirm
        open={!!confirmClaim}
        onClose={() => setConfirmClaim(null)}
        title={
          confirmClaim?.action === 'approve'
            ? 'Approve claim as administrator?'
            : confirmClaim?.action === 'reject'
              ? 'Reject this claim?'
              : 'Mark item as returned?'
        }
        confirmLabel={confirmClaim?.action === 'approve' ? 'Approve' : confirmClaim?.action === 'reject' ? 'Reject' : 'Mark returned'}
        tone={confirmClaim?.action === 'reject' ? 'danger' : 'primary'}
        onConfirm={() => {
          if (!confirmClaim) return
          claimAction(confirmClaim.claim.id, confirmClaim.action, `Resolved by administrator (${user.name}).`)
          toast({ title: `Claim ${confirmClaim.action === 'returned' ? 'marked returned' : confirmClaim.action + 'd'}` })
        }}
      />

      <Confirm
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset all demo data?"
        body="Restores the original seeded campus reports, claims, notifications and locations."
        confirmLabel="Reset data"
        tone="danger"
        onConfirm={() => {
          resetDemo()
          toast({ title: 'Demo data reset', body: 'Seeded dataset restored.' })
        }}
      />
    </div>
  )
}
