import { AnimatePresence, motion } from 'framer-motion'
import { Bell, ChevronDown, LayoutDashboard, LogOut, Menu, Inbox, FileStack, Shield, Plus, X, UserRound } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { cn } from '../lib/utils'
import { Avatar, Logo } from './ui'

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/how-it-works', label: 'How It Works' },
]

export function Header() {
  const { user, db, signOut } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [menu, setMenu] = useState(false)
  const loc = useLocation()
  const nav = useNavigate()
  const menuRef = useRef<HTMLDivElement>(null)

  const unread = user ? db.notifications.filter((n) => n.userId === user.id && !n.read).length : 0

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    setMobile(false)
    setMenu(false)
  }, [loc.pathname])
  useEffect(() => {
    const close = (e: MouseEvent) => menuRef.current && !menuRef.current.contains(e.target as Node) && setMenu(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])
  useEffect(() => {
    document.body.style.overflow = mobile ? 'hidden' : ''
  }, [mobile])

  const isActive = (to: string) => (to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(to) || (to === '/explore' && loc.pathname.startsWith('/items')))

  const userLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/my-reports', label: 'My reports', icon: FileStack },
    { to: '/my-claims', label: 'My claims', icon: Inbox },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unread },
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin portal', icon: Shield }] : []),
  ]

  return (
    <>
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-50 transition-all duration-500',
          scrolled || mobile ? 'bg-paper/85 shadow-[0_1px_0_rgba(23,35,33,0.08)] backdrop-blur-xl' : 'bg-transparent',
        )}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-6 sm:h-20">
          <Link to="/" aria-label="FOUND home" className="relative z-10">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-ink/[0.07] bg-white/60 p-1.5 backdrop-blur lg:flex" aria-label="Primary">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} className="relative rounded-full px-5 py-2 text-[14px] font-medium">
                {isActive(n.to) && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span className={cn('relative transition-colors', isActive(n.to) ? 'text-paper' : 'text-ink/70 hover:text-ink')}>{n.label}</span>
              </NavLink>
            ))}
            {user && (
              <NavLink to="/dashboard" className="relative rounded-full px-5 py-2 text-[14px] font-medium">
                {['/dashboard', '/my-reports', '/my-claims', '/notifications', '/admin'].some((p) => loc.pathname.startsWith(p)) && (
                  <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
                )}
                <span
                  className={cn(
                    'relative transition-colors',
                    ['/dashboard', '/my-reports', '/my-claims', '/notifications', '/admin'].some((p) => loc.pathname.startsWith(p)) ? 'text-paper' : 'text-ink/70 hover:text-ink',
                  )}
                >
                  My FOUND
                </span>
              </NavLink>
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {user && (
              <Link to="/notifications" aria-label={`Notifications (${unread} unread)`} className="relative hidden h-11 w-11 items-center justify-center rounded-full border border-ink/10 bg-white/70 transition hover:border-ink sm:flex">
                <Bell className="h-[18px] w-[18px]" />
                {unread > 0 && (
                  <motion.span
                    key={unread}
                    initial={{ scale: 0.4 }}
                    animate={{ scale: 1 }}
                    className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange px-1 text-[11px] font-bold text-ink"
                  >
                    {unread}
                  </motion.span>
                )}
              </Link>
            )}
            <Link to="/report" className={cn('btn-primary hidden !py-2.5 sm:inline-flex', loc.pathname === '/report' && 'ring-4 ring-mint')}>
              <Plus className="h-4 w-4" /> Report an Item
            </Link>

            {user ? (
              <div className="relative hidden lg:block" ref={menuRef}>
                <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 py-1 pl-1 pr-3 transition hover:border-ink" aria-expanded={menu}>
                  <Avatar name={user.name} tone={user.avatar} size={34} />
                  <span className="text-[13px] font-semibold">{user.name.split(' ')[0]}</span>
                  <ChevronDown className={cn('h-4 w-4 transition', menu && 'rotate-180')} />
                </button>
                <AnimatePresence>
                  {menu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 mt-3 w-72 origin-top-right overflow-hidden rounded-3xl border border-line bg-white p-2 shadow-[0_30px_60px_-20px_rgba(23,35,33,0.35)]"
                    >
                      <div className="flex items-center gap-3 rounded-2xl bg-sage/60 p-3">
                        <Avatar name={user.name} tone={user.avatar} size={42} />
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{user.name}</p>
                          <p className="truncate text-xs text-muted">{user.role === 'admin' ? 'Administrator' : user.department}</p>
                        </div>
                      </div>
                      <div className="mt-1.5">
                        {userLinks.map((l) => (
                          <Link key={l.to} to={l.to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-ink/80 transition hover:bg-paper hover:text-ink">
                            <l.icon className="h-4 w-4 text-muted" />
                            {l.label}
                            {'badge' in l && l.badge ? <span className="ml-auto rounded-full bg-orange px-2 text-[11px] font-bold">{l.badge}</span> : null}
                          </Link>
                        ))}
                      </div>
                      <div className="mt-1.5 border-t border-line pt-1.5">
                        <Link to="/signin" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-ink/80 transition hover:bg-paper">
                          <UserRound className="h-4 w-4 text-muted" /> Switch demo account
                        </Link>
                        <button
                          onClick={() => {
                            signOut()
                            nav('/')
                          }}
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium text-ink/80 transition hover:bg-paper"
                        >
                          <LogOut className="h-4 w-4 text-muted" /> Sign out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link to={`/signin?next=${encodeURIComponent(loc.pathname)}`} className="btn-ghost hidden !py-2.5 lg:inline-flex">
                Sign in
              </Link>
            )}

            <button onClick={() => setMobile((m) => !m)} className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper lg:hidden" aria-label="Menu" aria-expanded={mobile}>
              {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              {!mobile && unread > 0 && <span className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-paper bg-orange" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-paper pt-24 lg:hidden"
          >
            <div className="container-x flex min-h-full flex-col pb-10">
              <nav className="flex flex-col">
                {[...NAV, { to: '/report', label: 'Report an Item' }].map((n, i) => (
                  <motion.div key={n.to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i }}>
                    <Link to={n.to} className={cn('flex items-center justify-between border-b border-line py-5 font-display text-[34px] font-extrabold tracking-[-0.04em]', isActive(n.to) ? 'text-forest' : 'text-ink')}>
                      {n.label}
                      {isActive(n.to) && <span className="h-2.5 w-2.5 rounded-full bg-orange" />}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              {user ? (
                <div className="mt-8">
                  <div className="flex items-center gap-3">
                    <Avatar name={user.name} tone={user.avatar} size={44} />
                    <div>
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-xs text-muted">{user.role === 'admin' ? 'Administrator' : user.department}</p>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2">
                    {userLinks.map((l) => (
                      <Link key={l.to} to={l.to} className="flex items-center gap-2.5 rounded-2xl border border-line bg-white px-4 py-3.5 text-sm font-semibold">
                        <l.icon className="h-4 w-4 text-forest" /> {l.label}
                        {'badge' in l && l.badge ? <span className="ml-auto rounded-full bg-orange px-2 text-[11px] font-bold">{l.badge}</span> : null}
                      </Link>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Link to="/signin" className="btn-ghost flex-1">Switch account</Link>
                    <button className="btn-dark flex-1" onClick={() => { signOut(); nav('/') }}>Sign out</button>
                  </div>
                </div>
              ) : (
                <Link to="/signin" className="btn-primary mt-8 !py-4">
                  Sign in to FOUND
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
