import { Bell, FileStack, Inbox, LayoutDashboard, Shield } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useStore } from '../lib/store'
import { cn } from '../lib/utils'

export function AccountNav() {
  const { user, db } = useStore()
  if (!user) return null

  const unread = db.notifications.filter((n) => n.userId === user.id && !n.read).length
  const myFoundIds = new Set(db.items.filter((i) => i.reporterId === user.id && i.type === 'found').map((i) => i.id))
  const pendingReceived = db.claims.filter(
    (c) => myFoundIds.has(c.itemId) && ['submitted', 'under_review', 'info_required'].includes(c.status),
  ).length

  const links = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/my-reports', label: 'My reports', icon: FileStack },
    { to: '/my-claims', label: 'My claims', icon: Inbox, badge: pendingReceived },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unread },
    ...(user.role === 'admin' ? [{ to: '/admin', label: 'Admin portal', icon: Shield }] : []),
  ]

  return (
    <div className="border-y border-line bg-white/50">
      <div className="container-x no-scrollbar flex items-center gap-2 overflow-x-auto py-3">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            className={({ isActive }) =>
              cn(
                'inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13px] font-semibold transition',
                isActive ? 'bg-ink text-paper' : 'text-ink/70 hover:bg-white hover:text-ink',
              )
            }
          >
            <l.icon className="h-4 w-4" />
            <span>{l.label}</span>
            {'badge' in l && l.badge ? (
              <span className="rounded-full bg-orange px-2 py-0.5 font-mono text-[10px] font-bold text-ink">{l.badge}</span>
            ) : null}
          </NavLink>
        ))}
      </div>
    </div>
  )
}
