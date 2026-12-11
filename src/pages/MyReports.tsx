import { CheckCircle2, Edit3, Eye, FileStack, Lock, Plus, RotateCcw, Sparkles, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AccountNav } from '../components/AccountNav'
import { Confirm, EmptyState, ItemImage, Modal, PageHeader, Pill, TypeBadge, useToast } from '../components/ui'
import { findMatches } from '../lib/matching'
import { useStore } from '../lib/store'
import { CATEGORIES, type Category, type Item } from '../lib/types'
import { ITEM_STATUS, cn, formatDate } from '../lib/utils'

type Filter = 'all' | 'lost' | 'found' | 'active' | 'resolved'

export default function MyReports() {
  const { db, user, updateItem, setItemStatus } = useStore()
  const toast = useToast()
  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<Item | null>(null)
  const [confirmAction, setConfirmAction] = useState<{ item: Item; status: 'recovered' | 'closed' | 'open' } | null>(null)

  // Edit form fields
  const [eTitle, setETitle] = useState('')
  const [eCategory, setECategory] = useState<Category>('Electronics')
  const [eDescription, setEDescription] = useState('')
  const [eLocation, setELocation] = useState('')
  const [eArea, setEArea] = useState('')
  const [ePrivate, setEPrivate] = useState('')

  const myItems = useMemo(() => {
    if (!user) return []
    return db.items
      .filter((i) => i.reporterId === user.id && i.status !== 'removed')
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [db.items, user])

  const filtered = useMemo(() => {
    return myItems.filter((i) => {
      if (filter === 'lost') return i.type === 'lost'
      if (filter === 'found') return i.type === 'found'
      if (filter === 'active') return i.status === 'open' || i.status === 'claimed'
      if (filter === 'resolved') return i.status === 'returned' || i.status === 'recovered' || i.status === 'closed'
      return true
    })
  }, [myItems, filter])

  if (!user) return null

  const openEdit = (it: Item) => {
    setEditing(it)
    setETitle(it.title)
    setECategory(it.category)
    setEDescription(it.description)
    setELocation(it.location)
    setEArea(it.area)
    setEPrivate(it.privateDetails)
  }

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!editing) return
    updateItem(editing.id, {
      title: eTitle.trim(),
      category: eCategory,
      description: eDescription.trim(),
      location: eLocation,
      area: eArea.trim(),
      privateDetails: ePrivate.trim(),
    })
    toast({ title: 'Report updated', body: eTitle.trim() })
    setEditing(null)
  }

  const activeLocations = db.locations.filter((l) => l.active)

  return (
    <div>
      <PageHeader
        eyebrow="Personal archive"
        title="My reports"
        body="Edit details, check incoming claims or smart matches, close listings, or mark lost belongings as recovered."
      >
        <Link to="/report" className="btn-primary">
          <Plus className="h-4 w-4" /> New report
        </Link>
      </PageHeader>

      <AccountNav />

      <section className="container-x py-12">
        <div className="mb-8 flex flex-wrap gap-2">
          {(['all', 'lost', 'found', 'active', 'resolved'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={cn('chip capitalize', filter === f && 'chip-active')}>
              {f}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={<FileStack className="h-7 w-7" />}
            title={myItems.length === 0 ? 'You have not filed any reports yet' : 'No reports match this filter'}
            body={myItems.length === 0 ? 'Report a lost or found item on campus to start tracking.' : 'Switch filters to view your other reports.'}
            action={
              myItems.length === 0 ? (
                <Link to="/report" className="btn-primary">
                  Report an Item
                </Link>
              ) : (
                <button onClick={() => setFilter('all')} className="btn-ghost">
                  Show all reports
                </button>
              )
            }
          />
        ) : (
          <div className="space-y-4">
            {filtered.map((it) => {
              const st = ITEM_STATUS[it.status]
              const claimCount = db.claims.filter((c) => c.itemId === it.id).length
              const matchCount = it.status === 'open' ? findMatches(it, db.items, 3).length : 0
              return (
                <div key={it.id} className="flex flex-col gap-5 rounded-[24px] border border-line bg-white p-5 sm:flex-row sm:items-center">
                  <Link to={`/items/${it.id}`} className="w-full shrink-0 sm:w-28">
                    <ItemImage item={it} className="aspect-square rounded-2xl" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TypeBadge type={it.type} />
                      <Pill tone={st.tone}>{st.label}</Pill>
                      <span className="font-mono text-[11px] text-muted">{it.ref}</span>
                      {matchCount > 0 && (
                        <Link to={`/items/${it.id}`} className="inline-flex items-center gap-1 rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-semibold text-forest">
                          <Sparkles className="h-3 w-3 text-orange-600" /> {matchCount} potential match{matchCount > 1 ? 'es' : ''}
                        </Link>
                      )}
                    </div>
                    <Link to={`/items/${it.id}`} className="mt-2 block font-display text-xl font-bold hover:text-forest">
                      {it.title}
                    </Link>
                    <p className="mt-1 text-sm text-muted">
                      {it.category} · {it.location}
                      {it.area ? ` (${it.area})` : ''} · {formatDate(it.date)}
                    </p>
                    {it.privateDetails && (
                      <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-sage/50 px-2.5 py-1 text-xs text-forest">
                        <Lock className="h-3 w-3" /> Private note saved
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <Link to={`/items/${it.id}`} className="chip">
                      <Eye className="h-3.5 w-3.5" /> View
                    </Link>
                    {it.type === 'found' && claimCount > 0 && (
                      <Link to="/my-claims?tab=received" className="chip !border-forest/30 !bg-sage/60 !text-forest">
                        Claims ({claimCount})
                      </Link>
                    )}
                    {it.status === 'open' && (
                      <>
                        <button onClick={() => openEdit(it)} className="chip">
                          <Edit3 className="h-3.5 w-3.5" /> Edit
                        </button>
                        {it.type === 'lost' && (
                          <button onClick={() => setConfirmAction({ item: it, status: 'recovered' })} className="btn-primary !px-4 !py-1.5 text-[13px]">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Mark recovered
                          </button>
                        )}
                        <button onClick={() => setConfirmAction({ item: it, status: 'closed' })} className="chip text-muted hover:text-ink">
                          <XCircle className="h-3.5 w-3.5" /> Close
                        </button>
                      </>
                    )}
                    {it.status === 'closed' && (
                      <button onClick={() => setConfirmAction({ item: it, status: 'open' })} className="chip">
                        <RotateCcw className="h-3.5 w-3.5" /> Reopen
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Edit Modal */}
      <Modal open={!!editing} onClose={() => setEditing(null)} label="Edit report" className="sm:max-w-xl">
        <form onSubmit={saveEdit} className="p-6 sm:p-8">
          <p className="eyebrow">Update listing · {editing?.ref}</p>
          <h3 className="mt-1 text-2xl font-bold">Edit report</h3>
          <div className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="edit-title">Item name</label>
              <input id="edit-title" value={eTitle} onChange={(e) => setETitle(e.target.value)} className="input" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label" htmlFor="edit-cat">Category</label>
                <select id="edit-cat" value={eCategory} onChange={(e) => setECategory(e.target.value as Category)} className="input">
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="edit-loc">Campus location</label>
                <select id="edit-loc" value={eLocation} onChange={(e) => setELocation(e.target.value)} className="input">
                  {activeLocations.map((l) => (
                    <option key={l.id} value={l.name}>{l.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="label" htmlFor="edit-area">Building or spot</label>
              <input id="edit-area" value={eArea} onChange={(e) => setEArea(e.target.value)} className="input" />
            </div>
            <div>
              <label className="label" htmlFor="edit-desc">Public description</label>
              <textarea id="edit-desc" rows={3} value={eDescription} onChange={(e) => setEDescription(e.target.value)} className="input" required />
            </div>
            <div>
              <label className="label" htmlFor="edit-priv">Private identifying details</label>
              <input id="edit-priv" value={ePrivate} onChange={(e) => setEPrivate(e.target.value)} className="input" />
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setEditing(null)} className="btn-ghost">Cancel</button>
            <button type="submit" className="btn-primary">Save changes</button>
          </div>
        </form>
      </Modal>

      <Confirm
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction?.status === 'recovered'
            ? 'Mark item as recovered?'
            : confirmAction?.status === 'closed'
              ? 'Close this report?'
              : 'Reopen this report?'
        }
        body={
          confirmAction?.status === 'recovered'
            ? 'Wonderful news! This updates live campus recovery statistics and closes the lost listing.'
            : confirmAction?.status === 'closed'
              ? 'Closing removes it from active search results. You can reopen it anytime.'
              : 'Your report will become active and searchable again.'
        }
        confirmLabel={
          confirmAction?.status === 'recovered' ? 'Mark recovered' : confirmAction?.status === 'closed' ? 'Close report' : 'Reopen'
        }
        onConfirm={() => {
          if (!confirmAction) return
          setItemStatus(confirmAction.item.id, confirmAction.status)
          toast({
            title:
              confirmAction.status === 'recovered'
                ? 'Back where it belongs!'
                : confirmAction.status === 'closed'
                  ? 'Report closed'
                  : 'Report reopened',
          })
        }}
      />
    </div>
  )
}
