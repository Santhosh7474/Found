import { ArrowRight, FlaskConical, Shield, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Avatar, Logo, Reveal, useToast } from '../components/ui'
import { useStore } from '../lib/store'
import { cn } from '../lib/utils'

export default function SignIn() {
  const { db, user, signIn } = useStore()
  const [params] = useSearchParams()
  const nav = useNavigate()
  const toast = useToast()

  const nextParam = params.get('next')
  const safeNext = nextParam && nextParam.startsWith('/') ? nextParam : null
  const wantsAdmin = params.get('admin') === '1'

  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const completeSignIn = (uId: string) => {
    const targetUser = db.users.find((u) => u.id === uId)
    if (!targetUser) return
    if (targetUser.status === 'suspended') {
      setError('This demo account is currently suspended in the Admin portal.')
      return
    }
    signIn(targetUser.id)
    toast({ title: `Welcome, ${targetUser.name}`, body: targetUser.persona ?? targetUser.department, tone: 'info' })
    if (safeNext) {
      nav(safeNext, { replace: true })
    } else {
      nav(targetUser.role === 'admin' ? '/admin' : '/dashboard', { replace: true })
    }
  }

  const handleEmailSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    const found = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (!found) {
      setError('No demo user found with that email. Try aisha@campus.edu, rohan@campus.edu, or admin@campus.edu — or click any persona card.')
      return
    }
    completeSignIn(found.id)
  }

  const featured = db.users.filter((u) => u.persona)
  const others = db.users.filter((u) => !u.persona)

  return (
    <div className="container-x pb-20 pt-28 sm:pt-36">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.95fr_1.15fr] lg:gap-14">
        {/* Left editorial panel */}
        <Reveal className="flex min-w-0 flex-col justify-between overflow-hidden rounded-[28px] bg-forest p-6 text-paper sm:rounded-[36px] sm:p-10">
          <div className="min-w-0">
            <Logo light />
            <h1 className="mt-8 text-[clamp(2rem,8vw,3.1rem)] font-extrabold leading-[0.98]">
              Step into your <span className="text-mint">campus archive.</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-paper/75">
              Sign in with one click to report lost or found belongings, verify ownership claims, and see smart matching notifications update live.
            </p>
          </div>

          <div className="mt-8 overflow-hidden rounded-[22px] border border-paper/15 sm:mt-10 sm:rounded-[24px]">
            <img src="/images/editorial/campus.jpg" alt="University campus buildings" className="aspect-[16/10] w-full object-cover" />
          </div>

          <div className="mt-6 rounded-2xl bg-paper/10 p-4 text-xs leading-relaxed text-paper/80 sm:mt-8">
            <FlaskConical className="mr-1.5 inline h-4 w-4 text-orange" />
            <b>Expo Demonstration Environment:</b> Accounts below are simulated demo personas persisted locally in your browser. This is not production authentication.
          </div>
        </Reveal>

        {/* Right workspace */}
        <Reveal delay={0.06} className="min-w-0">
          <div className="rounded-[28px] border border-line bg-white p-5 sm:rounded-[36px] sm:p-10">
            {wantsAdmin && (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-orange/40 bg-orange/15 px-4 py-3 text-sm text-[#7a3d14]">
                <Shield className="h-4 w-4 shrink-0" />
                <span>Administrator access is required for that page. Pick the Campus Admin persona below.</span>
              </div>
            )}

            {user && (
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-forest/20 bg-sage/60 px-4 py-3 text-sm">
                <span>
                  Currently signed in as <b>{user.name}</b> ({user.persona ?? user.role})
                </span>
                <Link to={user.role === 'admin' ? '/admin' : '/dashboard'} className="font-semibold text-forest underline underline-offset-4">
                  Go to {user.role === 'admin' ? 'Admin' : 'Dashboard'}
                </Link>
              </div>
            )}

            <p className="eyebrow flex items-center gap-2 !text-forest">
              <Sparkles className="h-3.5 w-3.5 text-orange" /> One-click expo personas
            </p>
            <h2 className="mt-2 text-2xl font-extrabold">Choose a demo account</h2>

            <div className="mt-5 grid grid-cols-1 gap-3">
              {featured.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => completeSignIn(p.id)}
                  className={cn(
                    'group flex w-full min-w-0 items-center gap-3.5 rounded-2xl border p-4 text-left transition hover:border-forest hover:bg-sage/40',
                    user?.id === p.id ? 'border-forest bg-sage/50' : 'border-line bg-paper/40',
                  )}
                >
                  <Avatar name={p.name} tone={p.avatar} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-bold">{p.name}</span>
                      <span className={cn('rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em]', p.role === 'admin' ? 'bg-ink text-paper' : 'bg-mint text-forest')}>
                        {p.persona}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {p.email} · {p.department}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted transition group-hover:translate-x-1 group-hover:text-forest" />
                </button>
              ))}
            </div>

            <div className="mt-6">
              <p className="eyebrow">Other seeded campus students</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {others.map((u) => (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => completeSignIn(u.id)}
                    className="chip hover:border-forest"
                  >
                    <Avatar name={u.name} tone={u.avatar} size={22} />
                    <span>{u.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="my-8 flex items-center gap-4 text-xs text-muted">
              <span className="h-px flex-1 bg-line" />
              <span>or enter a demo campus email</span>
              <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="label" htmlFor="signin-email">
                  Campus email
                </label>
                <input
                  id="signin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="aisha@campus.edu"
                  className="input"
                  required
                />
              </div>
              {error && <p className="text-sm font-medium text-red-700">{error}</p>}
              <button type="submit" className="btn-primary w-full !py-3.5">
                Sign in to demo <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </Reveal>
      </div>
    </div>
  )
}
