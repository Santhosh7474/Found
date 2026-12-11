import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createSeed, DB_VERSION } from './seed'
import { findMatches } from './matching'
import type { Claim, ClaimStatus, DB, Item, ItemStatus, Notification, User } from './types'

const DB_KEY = 'found.demo.db'
const SESSION_KEY = 'found.demo.session'

const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`
const now = () => new Date().toISOString()

function load(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) {
      const db = JSON.parse(raw) as DB
      if (db.version === DB_VERSION) return db
    }
  } catch {
    /* ignore */
  }
  return createSeed()
}

export interface NewItemInput {
  type: Item['type']
  title: string
  category: Item['category']
  description: string
  image?: string
  location: string
  area: string
  date: string
  time: string
  privateDetails: string
}

interface Store {
  db: DB
  user: User | null
  signIn: (userId: string) => void
  signOut: () => void
  resetDemo: () => void
  getUser: (id: string) => User | undefined
  getItem: (id: string) => Item | undefined
  createItem: (input: NewItemInput) => { item: Item; matches: number }
  updateItem: (id: string, patch: Partial<Item>) => void
  setItemStatus: (id: string, status: ItemStatus) => void
  flagItem: (id: string, reason: string) => void
  dismissFlag: (id: string) => void
  createClaim: (input: { itemId: string; evidence: string; answers: { q: string; a: string }[]; linkedLostId?: string }) => Claim
  claimAction: (
    claimId: string,
    action: 'review' | 'request_info' | 'respond' | 'approve' | 'reject' | 'returned' | 'escalate' | 'withdraw',
    note?: string,
  ) => void
  markRead: (id: string) => void
  markAllRead: () => void
  setUserStatus: (id: string, status: User['status']) => void
  setUserRole: (id: string, role: User['role']) => void
  addLocation: (name: string, description: string) => void
  toggleLocation: (id: string) => void
  /** Increments when the user successfully completes a return → triggers celebration */
  celebration: { claimId: string; key: number } | null
  clearCelebration: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(load)
  const [userId, setUserId] = useState<string | null>(() => localStorage.getItem(SESSION_KEY))
  const [celebration, setCelebration] = useState<Store['celebration']>(null)
  const skipSave = useRef(false)

  // persist
  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false
      return
    }
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db))
    } catch (e) {
      console.warn('FOUND: could not persist demo data', e)
    }
  }, [db])

  // sync between browser tabs/windows (great for side-by-side expo demos)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === DB_KEY && e.newValue) {
        skipSave.current = true
        setDb(JSON.parse(e.newValue))
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const user = useMemo(() => db.users.find((u) => u.id === userId) ?? null, [db.users, userId])

  const mutate = useCallback((fn: (d: DB) => void) => {
    setDb((prev) => {
      const next = structuredClone(prev)
      fn(next)
      return next
    })
  }, [])

  const notify = (d: DB, n: Omit<Notification, 'id' | 'read' | 'createdAt'>) => {
    d.notifications.unshift({ ...n, id: uid('ntf'), read: false, createdAt: now() })
  }

  const signIn = useCallback((id: string) => {
    localStorage.setItem(SESSION_KEY, id)
    setUserId(id)
  }, [])
  const signOut = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setUserId(null)
  }, [])

  const resetDemo = useCallback(() => {
    const fresh = createSeed()
    setDb(fresh)
    setCelebration(null)
  }, [])

  const getUser = useCallback((id: string) => db.users.find((u) => u.id === id), [db.users])
  const getItem = useCallback((id: string) => db.items.find((i) => i.id === id), [db.items])

  const createItem: Store['createItem'] = (input) => {
    if (!user) throw new Error('Sign in required')
    const ts = now()
    const item: Item = {
      ...input,
      id: uid('itm'),
      ref: `FND-${String(Math.floor(1000 + Math.random() * 8999))}`,
      reporterId: user.id,
      status: 'open',
      createdAt: ts,
      updatedAt: ts,
    }
    const matches = findMatches(item, db.items)
    mutate((d) => {
      d.items.unshift(item)
      notify(d, {
        userId: user.id,
        type: 'system',
        title: input.type === 'lost' ? 'Your lost report is live' : 'Thanks for reporting a found item',
        body: `“${item.title}” is now listed on FOUND${matches.length ? ` with ${matches.length} potential match${matches.length > 1 ? 'es' : ''}` : ''}.`,
        link: `/items/${item.id}`,
      })
      for (const m of matches) {
        notify(d, {
          userId: m.item.reporterId,
          type: 'match',
          title: 'Potential match found',
          body: `A ${item.type} report “${item.title}” at ${item.location} looks similar to your ${m.item.type} report “${m.item.title}”. Similarity is not confirmation of ownership.`,
          link: `/items/${item.id}`,
        })
        notify(d, {
          userId: user.id,
          type: 'match',
          title: 'Potential match found',
          body: `“${m.item.title}” (${m.item.type}) at ${m.item.location} may be similar to your report. Take a look.`,
          link: `/items/${m.item.id}`,
        })
      }
    })
    return { item, matches: matches.length }
  }

  const updateItem: Store['updateItem'] = (id, patch) =>
    mutate((d) => {
      const it = d.items.find((i) => i.id === id)
      if (it) Object.assign(it, patch, { updatedAt: now() })
    })

  const setItemStatus: Store['setItemStatus'] = (id, status) =>
    mutate((d) => {
      const it = d.items.find((i) => i.id === id)
      if (!it) return
      it.status = status
      it.updatedAt = now()
      if (status === 'recovered') {
        notify(d, {
          userId: it.reporterId,
          type: 'reunited',
          title: 'Back where it belongs',
          body: `You marked “${it.title}” as recovered. We’re glad it found its way home.`,
          link: `/items/${it.id}`,
        })
      }
      if (status === 'removed') {
        notify(d, {
          userId: it.reporterId,
          type: 'system',
          title: 'Listing removed by moderators',
          body: `“${it.title}” was removed for not meeting FOUND community guidelines.`,
        })
        // cancel active claims
        d.claims
          .filter((c) => c.itemId === id && !['rejected', 'returned'].includes(c.status))
          .forEach((c) => {
            c.status = 'rejected'
            c.updatedAt = now()
            c.history.push({ status: 'rejected', at: now(), note: 'Listing removed by an administrator.' })
          })
      }
    })

  const flagItem: Store['flagItem'] = (id, reason) =>
    mutate((d) => {
      const it = d.items.find((i) => i.id === id)
      if (!it) return
      it.flagged = true
      it.flagReason = reason
      d.users
        .filter((u) => u.role === 'admin')
        .forEach((a) =>
          notify(d, {
            userId: a.id,
            type: 'system',
            title: 'Listing flagged for review',
            body: `“${it.title}” was flagged: ${reason}`,
            link: '/admin?tab=moderation',
          }),
        )
    })

  const dismissFlag: Store['dismissFlag'] = (id) =>
    mutate((d) => {
      const it = d.items.find((i) => i.id === id)
      if (it) {
        it.flagged = false
        it.flagReason = undefined
      }
    })

  const createClaim: Store['createClaim'] = ({ itemId, evidence, answers, linkedLostId }) => {
    if (!user) throw new Error('Sign in required')
    const ts = now()
    const claim: Claim = {
      id: uid('clm'),
      itemId,
      claimantId: user.id,
      evidence,
      answers,
      linkedLostId,
      status: 'submitted',
      createdAt: ts,
      updatedAt: ts,
      history: [{ status: 'submitted', at: ts, by: user.id }],
    }
    mutate((d) => {
      d.claims.unshift(claim)
      const it = d.items.find((i) => i.id === itemId)
      if (!it) return
      notify(d, {
        userId: it.reporterId,
        type: 'claim_new',
        title: 'New claim on your found item',
        body: `${user.name} submitted an ownership claim for “${it.title}”. Review their evidence before approving.`,
        link: '/my-claims?tab=received',
      })
      notify(d, {
        userId: user.id,
        type: 'claim_update',
        title: 'Claim submitted',
        body: `Your claim for “${it.title}” was sent to the finder. You’ll be notified when it is reviewed.`,
        link: '/my-claims',
      })
    })
    return claim
  }

  const claimAction: Store['claimAction'] = (claimId, action, note) => {
    let celebrate = false
    mutate((d) => {
      const c = d.claims.find((x) => x.id === claimId)
      if (!c) return
      const it = d.items.find((i) => i.id === c.itemId)
      if (!it) return
      const ts = now()
      const push = (status: ClaimStatus, n?: string) => {
        c.status = status
        c.updatedAt = ts
        c.history.push({ status, at: ts, note: n, by: user?.id })
      }
      switch (action) {
        case 'review':
          push('under_review', 'Finder started reviewing the claim.')
          notify(d, { userId: c.claimantId, type: 'claim_update', title: 'Your claim is under review', body: `The finder is reviewing your claim for “${it.title}”.`, link: '/my-claims' })
          break
        case 'request_info':
          c.infoRequest = note
          push('info_required', note)
          notify(d, { userId: c.claimantId, type: 'info_required', title: 'More information requested', body: `The finder of “${it.title}” asked: “${note}”`, link: '/my-claims' })
          break
        case 'respond':
          c.extraInfo = note
          push('under_review', 'Claimant provided additional information.')
          notify(d, { userId: it.reporterId, type: 'claim_update', title: 'Claimant responded', body: `New verification details were added to a claim on “${it.title}”.`, link: '/my-claims?tab=received' })
          break
        case 'approve':
          push('approved', note || 'Ownership verified by the finder.')
          c.escalated = false
          it.status = 'claimed'
          it.updatedAt = ts
          notify(d, { userId: c.claimantId, type: 'claim_approved', title: 'Claim approved 🎉', body: `Your claim for “${it.title}” was approved. Contact details are now shared so you can arrange the hand-over.`, link: '/my-claims' })
          break
        case 'reject':
          push('rejected', note || 'The finder could not verify ownership.')
          c.escalated = false
          notify(d, { userId: c.claimantId, type: 'claim_rejected', title: 'Claim not approved', body: `Your claim for “${it.title}” was not approved.${note ? ` Reason: ${note}` : ''} You may escalate to campus administrators.`, link: '/my-claims' })
          break
        case 'escalate':
          c.escalated = true
          c.updatedAt = ts
          c.history.push({ status: c.status, at: ts, note: 'Escalated to campus administrators.', by: user?.id })
          d.users.filter((u) => u.role === 'admin').forEach((a) =>
            notify(d, { userId: a.id, type: 'system', title: 'Escalated claim', body: `A claim for “${it.title}” needs administrator review.`, link: '/admin?tab=claims' }),
          )
          break
        case 'withdraw':
          push('rejected', 'Withdrawn by claimant.')
          break
        case 'returned': {
          push('returned', note || 'Item handed back to its owner.')
          it.status = 'returned'
          it.updatedAt = ts
          if (c.linkedLostId) {
            const lost = d.items.find((i) => i.id === c.linkedLostId)
            if (lost && lost.status === 'open') {
              lost.status = 'recovered'
              lost.updatedAt = ts
            }
          }
          d.claims
            .filter((o) => o.itemId === it.id && o.id !== c.id && !['rejected', 'returned'].includes(o.status))
            .forEach((o) => {
              o.status = 'rejected'
              o.updatedAt = ts
              o.history.push({ status: 'rejected', at: ts, note: 'Item was returned to another verified owner.' })
              notify(d, { userId: o.claimantId, type: 'claim_rejected', title: 'Claim closed', body: `“${it.title}” was returned to its verified owner.`, link: '/my-claims' })
            })
          notify(d, { userId: c.claimantId, type: 'reunited', title: 'Back where it belongs', body: `“${it.title}” has been successfully returned to you.`, link: `/items/${it.id}` })
          notify(d, { userId: it.reporterId, type: 'reunited', title: 'You made someone’s day', body: `“${it.title}” is back with its owner. Thank you for helping your campus.`, link: `/items/${it.id}` })
          celebrate = true
          break
        }
      }
    })
    // defer celebration until after state applied
    if (action === 'returned' || celebrate) setCelebration({ claimId, key: Date.now() })
  }

  const markRead: Store['markRead'] = (id) =>
    mutate((d) => {
      const n = d.notifications.find((x) => x.id === id)
      if (n) n.read = true
    })
  const markAllRead = () =>
    mutate((d) => {
      d.notifications.filter((x) => x.userId === user?.id).forEach((x) => (x.read = true))
    })

  const setUserStatus: Store['setUserStatus'] = (id, status) =>
    mutate((d) => {
      const u = d.users.find((x) => x.id === id)
      if (u) u.status = status
    })
  const setUserRole: Store['setUserRole'] = (id, role) =>
    mutate((d) => {
      const u = d.users.find((x) => x.id === id)
      if (u) u.role = role
    })
  const addLocation: Store['addLocation'] = (name, description) =>
    mutate((d) => {
      d.locations.push({ id: uid('loc'), name, description, active: true })
    })
  const toggleLocation: Store['toggleLocation'] = (id) =>
    mutate((d) => {
      const l = d.locations.find((x) => x.id === id)
      if (l) l.active = !l.active
    })

  const value: Store = {
    db,
    user,
    signIn,
    signOut,
    resetDemo,
    getUser,
    getItem,
    createItem,
    updateItem,
    setItemStatus,
    flagItem,
    dismissFlag,
    createClaim,
    claimAction,
    markRead,
    markAllRead,
    setUserStatus,
    setUserRole,
    addLocation,
    toggleLocation,
    celebration,
    clearCelebration: () => setCelebration(null),
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside provider')
  return s
}

/** Derived public statistics — computed from live data. */
// eslint-disable-next-line react-refresh/only-export-components
export function useStats() {
  const { db } = useStore()
  return useMemo(() => {
    const visible = db.items.filter((i) => i.status !== 'removed')
    const reported = visible.length
    const found = visible.filter((i) => i.type === 'found').length
    const lost = visible.filter((i) => i.type === 'lost').length
    const reunited = visible.filter((i) => i.status === 'returned' || i.status === 'recovered').length
    const active = visible.filter((i) => i.status === 'open' || i.status === 'claimed').length
    const pendingClaims = db.claims.filter((c) => ['submitted', 'under_review', 'info_required'].includes(c.status)).length
    const rate = reported ? Math.round((reunited / reported) * 100) : 0
    return { reported, found, lost, reunited, active, pendingClaims, rate, users: db.users.length }
  }, [db])
}

/** Items visible to the public. */
export function publicItems(items: Item[]) {
  return items.filter((i) => i.status !== 'removed')
}
