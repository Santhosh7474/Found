import { AnimatePresence, motion } from 'framer-motion'
import { FlaskConical, RotateCcw, X, ChevronRight, Check } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '../lib/store'
import { cn } from '../lib/utils'
import { Avatar, Confirm, useToast } from './ui'

const STEPS = [
  { t: 'Open the FOUND homepage', to: '/' },
  { t: 'Explore lost & found items', to: '/explore' },
  { t: 'Sign in as Student A (Aisha)', persona: 'u-aisha' },
  { t: 'Report lost wireless headphones', to: '/report?type=lost&sample=headphones' },
  { t: 'Switch to Student B (Rohan)', persona: 'u-rohan' },
  { t: 'Report found wireless headphones', to: '/report?type=found&sample=headphones' },
  { t: 'As Aisha, open the match & claim it', persona: 'u-aisha', to: '/notifications' },
  { t: 'As Rohan, approve the claim', persona: 'u-rohan', to: '/my-claims?tab=received' },
  { t: 'Mark it as successfully returned', to: '/my-claims?tab=received' },
  { t: 'Back to Home — see updated stats', to: '/#stats' },
]

export function DemoBar() {
  const { db, user, signIn, resetDemo } = useStore()
  const [open, setOpen] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const toast = useToast()
  const nav = useNavigate()
  const personas = db.users.filter((u) => u.persona)

  return (
    <>
      <div className="fixed bottom-4 left-4 z-[60] sm:bottom-6 sm:left-6">
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.97 }}
              transition={{ duration: 0.22 }}
              className="mb-3 max-h-[78vh] w-[min(92vw,360px)] origin-bottom-left overflow-y-auto rounded-[26px] border border-line bg-white p-5 shadow-[0_40px_80px_-24px_rgba(23,35,33,0.45)]"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="eyebrow !text-orange-600">Expo demonstration</p>
                  <h3 className="mt-1 text-lg font-bold">Demo control room</h3>
                </div>
                <button onClick={() => setOpen(false)} className="rounded-full p-1.5 hover:bg-paper" aria-label="Close demo panel">
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 rounded-xl bg-orange/15 px-3 py-2 text-[12px] leading-relaxed text-[#7a3d14]">
                Demo environment. Accounts are simulated personas, data is stored in this browser only — this is <b>not</b> secure production authentication.
              </p>

              <p className="eyebrow mt-5">Switch persona</p>
              <div className="mt-2 grid gap-1.5">
                {personas.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => {
                      signIn(p.id)
                      toast({ title: `Signed in as ${p.name}`, body: p.persona, tone: 'info' })
                    }}
                    className={cn(
                      'flex items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition',
                      user?.id === p.id ? 'border-forest bg-sage/70' : 'border-line hover:border-ink/40',
                    )}
                  >
                    <Avatar name={p.name} tone={p.avatar} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold">{p.name}</span>
                      <span className="block text-[11px] text-muted">{p.persona}</span>
                    </span>
                    {user?.id === p.id && <Check className="h-4 w-4 text-forest" />}
                  </button>
                ))}
              </div>

              <p className="eyebrow mt-5">One-minute journey</p>
              <ol className="mt-2 space-y-1">
                {STEPS.map((s, i) => (
                  <li key={i}>
                    <button
                      onClick={() => {
                        if (s.persona) signIn(s.persona)
                        if (s.to) {
                          if (s.to.startsWith('/#')) {
                            nav('/')
                            setTimeout(() => document.getElementById('stats')?.scrollIntoView({ behavior: 'smooth' }), 450)
                          } else nav(s.to)
                        }
                      }}
                      className="group flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left text-[13px] transition hover:bg-paper"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage font-mono text-[11px] font-semibold text-forest">{i + 1}</span>
                      <span className="flex-1 text-ink/80 group-hover:text-ink">{s.t}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted opacity-0 transition group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </ol>

              <div className="mt-5 flex gap-2">
                <button onClick={() => setConfirm(true)} className="btn-ghost flex-1 !px-3 !py-2.5 text-[13px]">
                  <RotateCcw className="h-4 w-4" /> Reset demo data
                </button>
                <Link to="/admin" onClick={() => signIn('u-admin')} className="btn-dark flex-1 !px-3 !py-2.5 text-[13px]">
                  Admin portal
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 rounded-full bg-ink py-2.5 pl-3 pr-4 text-[13px] font-semibold text-paper shadow-xl transition hover:bg-forest"
          aria-expanded={open}
        >
          <FlaskConical className="h-4 w-4 text-orange" />
          Demo mode
          {user && <span className="hidden rounded-full bg-paper/15 px-2 py-0.5 text-[11px] sm:inline">{user.persona ?? user.name.split(' ')[0]}</span>}
        </button>
      </div>
      <Confirm
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Reset demo data?"
        body="All reports, claims and notifications created in this browser will be replaced with the original seeded listings."
        confirmLabel="Reset data"
        tone="danger"
        onConfirm={() => {
          resetDemo()
          toast({ title: 'Demo data reset', body: 'Seeded listings restored.' })
          nav('/')
        }}
      />
    </>
  )
}
