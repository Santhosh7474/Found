import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Flag,
  Lock,
  MapPin,
  Maximize2,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ItemCard } from '../components/ItemCard'
import { Avatar, Confirm, EmptyState, ItemImage, Modal, Pill, Reveal, TypeBadge, useToast } from '../components/ui'
import { findMatches, similarityLabel } from '../lib/matching'
import { STD_QUESTIONS } from '../lib/seed'
import { publicItems, useStore } from '../lib/store'
import { CLAIM_STATUS, ITEM_STATUS, cn, formatDate, publicName, relativeTime } from '../lib/utils'

export default function ItemDetail() {
  const { id } = useParams<{ id: string }>()
  const { db, user, getItem, getUser, createClaim, flagItem, setItemStatus } = useStore()
  const toast = useToast()
  const nav = useNavigate()

  const item = id ? getItem(id) : undefined
  const reporter = item ? getUser(item.reporterId) : undefined

  const [zoom, setZoom] = useState(false)
  const [claimOpen, setClaimOpen] = useState(false)
  const [flagOpen, setFlagOpen] = useState(false)
  const [recoverConfirm, setRecoverConfirm] = useState(false)

  // Claim form state
  const [evidence, setEvidence] = useState('')
  const [answer1, setAnswer1] = useState('')
  const [answer2, setAnswer2] = useState('')
  const [linkedLostId, setLinkedLostId] = useState<string>('')
  const [claimError, setClaimError] = useState('')

  // Flag form state
  const [flagReason, setFlagReason] = useState('')

  const matches = useMemo(() => (item ? findMatches(item, db.items, 4) : []), [item, db.items])

  const myOpenLost = useMemo(() => {
    if (!user) return []
    return db.items.filter((i) => i.reporterId === user.id && i.type === 'lost' && i.status === 'open')
  }, [db.items, user])

  const existingClaim = useMemo(() => {
    if (!user || !item) return undefined
    return db.claims.find((c) => c.itemId === item.id && c.claimantId === user.id && c.status !== 'rejected')
  }, [db.claims, item, user])

  const similarItems = useMemo(() => {
    if (!item) return []
    const matchIds = new Set(matches.map((m) => m.item.id))
    return publicItems(db.items)
      .filter((i) => i.id !== item.id && !i.flagged && i.status === 'open' && !matchIds.has(i.id))
      .sort((a, b) => {
        const sa = (a.category === item.category ? 2 : 0) + (a.location === item.location ? 1 : 0)
        const sb = (b.category === item.category ? 2 : 0) + (b.location === item.location ? 1 : 0)
        return sb - sa || b.createdAt.localeCompare(a.createdAt)
      })
      .slice(0, 4)
  }, [db.items, item, matches])

  const canSeePrivate = !!user && !!item && (user.id === item.reporterId || user.role === 'admin')
  const isHidden = !item || (item.status === 'removed' && !canSeePrivate)

  if (isHidden || !item) {
    return (
      <div className="container-x pb-24 pt-36">
        <EmptyState
          icon={<Tag className="h-7 w-7" />}
          title="Listing unavailable"
          body="This item listing could not be found or was removed by campus moderators."
          action={
            <Link to="/explore" className="btn-primary">
              Browse all listings
            </Link>
          }
        />
      </div>
    )
  }

  const st = ITEM_STATUS[item.status]
  const isReporter = user?.id === item.reporterId
  const incomingClaims = db.claims.filter((c) => c.itemId === item.id)

  const openClaimModal = () => {
    if (!user) {
      nav(`/signin?next=${encodeURIComponent(`/items/${item.id}`)}`)
      return
    }
    const matchingLost = myOpenLost.find((l) => matches.some((m) => m.item.id === l.id))
    setLinkedLostId(matchingLost?.id ?? myOpenLost[0]?.id ?? '')
    setClaimError('')
    setClaimOpen(true)
  }

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (evidence.trim().length < 15) {
      setClaimError('Please provide at least 15 characters of private ownership evidence so the finder can verify.')
      return
    }
    if (!answer1.trim() || !answer2.trim()) {
      setClaimError('Please answer both verification questions.')
      return
    }
    createClaim({
      itemId: item.id,
      evidence: evidence.trim(),
      answers: [
        { q: STD_QUESTIONS[0], a: answer1.trim() },
        { q: STD_QUESTIONS[1], a: answer2.trim() },
      ],
      linkedLostId: linkedLostId || undefined,
    })
    setClaimOpen(false)
    setEvidence('')
    setAnswer1('')
    setAnswer2('')
    toast({
      title: 'Ownership claim submitted',
      body: 'The finder has been notified and will review your evidence.',
    })
  }

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!flagReason.trim()) return
    flagItem(item.id, flagReason.trim())
    setFlagOpen(false)
    setFlagReason('')
    toast({ title: 'Listing flagged for review', body: 'Campus moderators will review this report.' })
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast({ title: 'Link copied', body: `Catalogue ref ${item.ref}`, tone: 'info' })
    } catch {
      toast({ title: 'Ready to share', body: `Catalogue ref ${item.ref}`, tone: 'info' })
    }
  }

  return (
    <div className="pt-28 sm:pt-32">
      {/* Top breadcrumb bar */}
      <div className="container-x mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <Link to="/explore" className="inline-flex items-center gap-2 text-sm font-semibold text-ink/75 transition hover:text-forest">
          <ArrowLeft className="h-4 w-4" /> Back to Explore
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs uppercase tracking-[0.16em] text-muted">{item.ref}</span>
          <button onClick={copyLink} className="chip !py-1.5 text-xs">
            <Copy className="h-3.5 w-3.5" /> Share
          </button>
          {!isReporter && item.status !== 'removed' && (
            <button onClick={() => setFlagOpen(true)} className="chip !py-1.5 text-xs text-muted hover:text-ink">
              <Flag className="h-3.5 w-3.5" /> Flag
            </button>
          )}
        </div>
      </div>

      {/* Main editorial two-column detail */}
      <section className="container-x grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        {/* Left: Catalogue visual */}
        <Reveal className="min-w-0">
          <div className="sticky top-28">
            <div className="group relative overflow-hidden rounded-[28px] border border-line bg-white p-3 sm:p-4">
              <div className="relative overflow-hidden rounded-[20px]">
                <ItemImage item={item} className="aspect-square w-full" imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" />
                <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                  <TypeBadge type={item.type} />
                  <Pill tone={st.tone}>{st.label}</Pill>
                </div>
                {item.image && (
                  <button
                    onClick={() => setZoom(true)}
                    aria-label="Enlarge item photo"
                    className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-ink/85 text-paper backdrop-blur transition hover:bg-forest"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="mt-3 flex items-center justify-between px-2 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
                <span>Catalogue · {item.ref}</span>
                <span>Updated {relativeTime(item.updatedAt)}</span>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Right: Information & Actions */}
        <Reveal delay={0.06}>
          <div>
            <p className="eyebrow">{item.category}</p>
            <h1 className="mt-3 text-[clamp(2.2rem,4.5vw,3.6rem)] font-extrabold leading-[0.98]">{item.title}</h1>

            {/* Key facts strip */}
            <dl className="mt-8 grid grid-cols-1 gap-4 border-y border-line py-6 sm:grid-cols-3">
              <div>
                <dt className="eyebrow !text-[10px]">Campus location</dt>
                <dd className="mt-1.5 flex items-start gap-2 text-[15px] font-semibold">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                  <span>
                    {item.location}
                    {item.area && <span className="block text-[13px] font-normal text-muted">{item.area}</span>}
                  </span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow !text-[10px]">Date {item.type}</dt>
                <dd className="mt-1.5 flex items-center gap-2 text-[15px] font-semibold">
                  <Calendar className="h-4 w-4 shrink-0 text-forest" />
                  <span>{formatDate(item.date, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                </dd>
              </div>
              <div>
                <dt className="eyebrow !text-[10px]">Time &amp; logged</dt>
                <dd className="mt-1.5 flex items-center gap-2 text-[15px] font-semibold">
                  <Clock className="h-4 w-4 shrink-0 text-forest" />
                  <span>{item.time || 'Approx. daytime'}</span>
                </dd>
              </div>
            </dl>

            {/* Description */}
            <div className="mt-8">
              <h2 className="eyebrow mb-3">Description</h2>
              <p className="text-[17px] leading-relaxed text-ink/80">{item.description}</p>
            </div>

            {/* Private details — strictly restricted */}
            {canSeePrivate && item.privateDetails && (
              <div className="mt-7 rounded-2xl border border-forest/20 bg-sage/60 p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.15em] text-forest">
                  <Lock className="h-3.5 w-3.5" /> Private identifying details (visible only to you &amp; admins)
                </div>
                <p className="mt-2 text-[15px] text-ink/85">{item.privateDetails}</p>
              </div>
            )}

            {/* Status / Primary CTAs */}
            <div className="mt-9">
              {item.status === 'returned' || item.status === 'recovered' ? (
                <div className="flex items-center gap-4 rounded-[24px] bg-forest p-6 text-paper">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-mint text-forest">
                    <CheckCircle2 className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="font-display text-xl font-bold">Back where it belongs.</p>
                    <p className="mt-0.5 text-sm text-paper/75">
                      This item was successfully {item.status === 'returned' ? 'returned to its verified owner' : 'recovered by its owner'}.
                    </p>
                  </div>
                </div>
              ) : item.status === 'closed' || item.status === 'removed' ? (
                <div className="rounded-[24px] border border-line bg-white p-6">
                  <p className="font-display text-lg font-bold">Listing {item.status}</p>
                  <p className="mt-1 text-sm text-muted">This report is no longer accepting new claims.</p>
                </div>
              ) : isReporter ? (
                <div className="rounded-[24px] border border-forest/20 bg-sage/50 p-6">
                  <p className="eyebrow !text-forest">Your report</p>
                  <p className="mt-2 text-[15px] text-ink/80">
                    {item.type === 'found'
                      ? `${incomingClaims.length} ownership claim${incomingClaims.length === 1 ? '' : 's'} received on this item.`
                      : 'Your lost report is live and continuously checked for potential matches.'}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {item.type === 'found' ? (
                      <Link to="/my-claims?tab=received" className="btn-primary">
                        Review incoming claims ({incomingClaims.length})
                      </Link>
                    ) : (
                      <button onClick={() => setRecoverConfirm(true)} className="btn-primary">
                        <CheckCircle2 className="h-4 w-4" /> Mark as recovered
                      </button>
                    )}
                    <Link to="/my-reports" className="btn-ghost">
                      Manage in My Reports
                    </Link>
                  </div>
                </div>
              ) : item.type === 'found' ? (
                existingClaim ? (
                  <div className="rounded-[24px] border border-forest/25 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="eyebrow">Your ownership claim</span>
                      <Pill tone={CLAIM_STATUS[existingClaim.status].tone}>{CLAIM_STATUS[existingClaim.status].label}</Pill>
                    </div>
                    <p className="mt-3 text-[15px] text-ink/75">
                      You submitted a claim for this item. Track verification updates or respond to finder questions in My Claims.
                    </p>
                    <Link to="/my-claims" className="btn-primary mt-5">
                      Open My Claims <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="rounded-[26px] border border-line bg-white p-6 shadow-[0_24px_48px_-32px_rgba(23,35,33,0.4)]">
                    <div className="flex items-start gap-3">
                      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest" />
                      <div>
                        <p className="font-display text-lg font-bold">Recognize this item?</p>
                        <p className="mt-1 text-sm text-muted">
                          Submit private ownership evidence. The finder reviews every claim manually before sharing hand-over details.
                        </p>
                      </div>
                    </div>
                    <button onClick={openClaimModal} className="btn-primary mt-5 w-full !py-4 text-[15px]">
                      This is mine — Claim item <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                )
              ) : (
                <div className="rounded-[26px] border border-line bg-white p-6 shadow-[0_24px_48px_-32px_rgba(23,35,33,0.4)]">
                  <p className="font-display text-lg font-bold">Have you spotted this on campus?</p>
                  <p className="mt-1 text-sm text-muted">
                    Report finding this item so FOUND can connect you privately with the owner while protecting everyone’s details.
                  </p>
                  <Link to={`/report?type=found&from=${item.id}`} className="btn-primary mt-5 w-full !py-4 text-[15px]">
                    I found this item <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>

            {/* Reporter privacy card */}
            {reporter && (
              <div className="mt-8 rounded-[22px] border border-line bg-white/70 p-5">
                <div className="flex items-center gap-3.5">
                  <Avatar name={reporter.name} tone={reporter.avatar} size={44} />
                  <div className="min-w-0 flex-1">
                    <p className="eyebrow !text-[10px]">Reported by</p>
                    <p className="mt-0.5 font-display font-bold">{publicName(reporter.name)}</p>
                    <p className="text-xs text-muted">
                      {reporter.department}
                      {reporter.year ? ` · ${reporter.year}` : ''}
                    </p>
                  </div>
                </div>
                <p className="mt-4 flex items-center gap-2 border-t border-line pt-3 text-[12px] text-muted">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-forest" />
                  Email and phone stay hidden publicly and are shared only after a claim is approved.
                </p>
              </div>
            )}
          </div>
        </Reveal>
      </section>

      {/* Smart Matching Section */}
      {matches.length > 0 && (
        <section className="mt-20 border-y border-line bg-sage/45 py-16">
          <div className="container-x">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="eyebrow flex items-center gap-2 !text-forest">
                  <Sparkles className="h-3.5 w-3.5 text-orange" /> Smart Matching
                </p>
                <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">
                  Potential {item.type === 'lost' ? 'found' : 'lost'} matches
                </h2>
              </div>
              <p className="max-w-md text-[13px] text-ink/70">
                Algorithmic similarity based on item name, category, keywords, location and date — <b>similarity is never confirmed ownership</b>.
              </p>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-2">
              {matches.map((m) => (
                <Link
                  key={m.item.id}
                  to={`/items/${m.item.id}`}
                  className="group flex flex-col gap-5 rounded-[24px] border border-line bg-white p-5 transition hover:border-forest sm:flex-row sm:items-center"
                >
                  <ItemImage item={m.item} className="aspect-square w-full shrink-0 rounded-2xl sm:w-32" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <TypeBadge type={m.item.type} />
                      <span className="rounded-full bg-mint px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-forest">
                        {similarityLabel(m.score)} · {Math.round(m.score * 100)}%
                      </span>
                    </div>
                    <h3 className="mt-2.5 truncate font-display text-xl font-bold group-hover:text-forest">{m.item.title}</h3>
                    <p className="mt-1 text-xs text-muted">
                      {m.item.location} · {formatDate(m.item.date)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {m.reasons.slice(0, 3).map((r) => (
                        <span key={r} className="rounded-full bg-paper px-2.5 py-0.5 text-[11px] font-medium text-ink/75">
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Similar listings */}
      {similarItems.length > 0 && (
        <section className="container-x pt-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">More from the archive</p>
              <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Similar campus listings</h2>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-forest underline decoration-orange decoration-2 underline-offset-4">
              Explore all
            </Link>
          </div>
          <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {similarItems.map((it) => (
              <ItemCard key={it.id} item={it} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      <Modal open={zoom} onClose={() => setZoom(false)} label={item.title} className="sm:max-w-2xl">
        <div className="p-4 sm:p-6">
          <ItemImage item={item} className="aspect-square w-full rounded-[20px]" />
          <p className="mt-4 text-center font-mono text-xs uppercase tracking-[0.16em] text-muted">
            {item.ref} · {item.title}
          </p>
        </div>
      </Modal>

      {/* Claim Submission Modal */}
      <Modal open={claimOpen} onClose={() => setClaimOpen(false)} label="Claim this item" className="sm:max-w-xl">
        <form onSubmit={handleClaimSubmit} className="p-6 sm:p-8">
          <p className="eyebrow !text-forest">Ownership verification</p>
          <h3 className="mt-1 text-2xl font-bold">Claim “{item.title}”</h3>
          <p className="mt-2 rounded-2xl bg-sage/60 px-4 py-3 text-[13px] leading-relaxed text-ink/80">
            <ShieldCheck className="mr-1.5 inline h-4 w-4 text-forest" />
            Claims are reviewed manually by the finder — never auto-approved. Your private evidence is never shown publicly.
          </p>

          <div className="mt-6 space-y-5">
            <div>
              <label className="label" htmlFor="claim-evidence">
                Private ownership evidence *
              </label>
              <textarea
                id="claim-evidence"
                rows={3}
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                placeholder="Describe serial numbers, stickers, paired Bluetooth names, contents inside, or anything only the owner knows…"
                className="input"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="claim-q1">
                {STD_QUESTIONS[0]} *
              </label>
              <input
                id="claim-q1"
                value={answer1}
                onChange={(e) => setAnswer1(e.target.value)}
                placeholder="Specific scratch, engraving, sticker, keychain or inner detail"
                className="input"
                required
              />
            </div>

            <div>
              <label className="label" htmlFor="claim-q2">
                {STD_QUESTIONS[1]} *
              </label>
              <input
                id="claim-q2"
                value={answer2}
                onChange={(e) => setAnswer2(e.target.value)}
                placeholder="e.g. Library second floor reading desk around 2 pm"
                className="input"
                required
              />
            </div>

            {myOpenLost.length > 0 && (
              <div>
                <label className="label" htmlFor="claim-lost">
                  Link your lost report (optional)
                </label>
                <select id="claim-lost" value={linkedLostId} onChange={(e) => setLinkedLostId(e.target.value)} className="input">
                  <option value="">Do not link a lost report</option>
                  {myOpenLost.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.ref} — {l.title} ({l.location})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {claimError && <p className="text-sm font-medium text-red-700">{claimError}</p>}
          </div>

          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setClaimOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit claim for review
            </button>
          </div>
        </form>
      </Modal>

      {/* Flag Modal */}
      <Modal open={flagOpen} onClose={() => setFlagOpen(false)} label="Flag listing">
        <form onSubmit={handleFlagSubmit} className="p-6 sm:p-8">
          <h3 className="text-2xl font-bold">Flag this listing</h3>
          <p className="mt-2 text-sm text-muted">Tell campus administrators why this listing should be reviewed (e.g. spam, advertisement, incorrect details).</p>
          <textarea
            rows={3}
            value={flagReason}
            onChange={(e) => setFlagReason(e.target.value)}
            placeholder="Reason for flagging…"
            className="input mt-4"
            required
          />
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setFlagOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" className={cn('btn bg-red-700 text-white hover:bg-red-800')}>
              Submit flag
            </button>
          </div>
        </form>
      </Modal>

      <Confirm
        open={recoverConfirm}
        onClose={() => setRecoverConfirm(false)}
        title="Mark item as recovered?"
        body="Glad you found it! This will close your lost report and update FOUND’s live reunion statistics."
        confirmLabel="Mark as recovered"
        onConfirm={() => {
          setItemStatus(item.id, 'recovered')
          toast({ title: 'Back where it belongs!', body: 'Your lost report is marked as recovered.' })
        }}
      />
    </div>
  )
}
