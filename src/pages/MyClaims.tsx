import { AlertCircle, ArrowUpRight, CheckCircle2, Inbox, Lock, Mail, MessageSquare, Phone, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AccountNav } from '../components/AccountNav'
import { Avatar, Confirm, EmptyState, ItemImage, Modal, PageHeader, Pill, useToast } from '../components/ui'
import { useStore } from '../lib/store'
import type { Claim } from '../lib/types'
import { CLAIM_STATUS, cn, publicName, relativeTime } from '../lib/utils'

const STAGE_LABELS = ['Submitted', 'Under Review', 'Verified', 'Returned']

export default function MyClaims() {
  const { db, user, getItem, getUser, claimAction } = useStore()
  const [params, setParams] = useSearchParams()
  const toast = useToast()

  const tab = params.get('tab') === 'received' ? 'received' : 'sent'
  const setTab = (t: 'sent' | 'received') => {
    const next = new URLSearchParams(params)
    if (t === 'sent') next.delete('tab')
    else next.set('tab', 'received')
    setParams(next, { replace: true })
  }

  const [confirmState, setConfirmState] = useState<{ claim: Claim; action: 'approve' | 'returned' | 'withdraw' | 'escalate' } | null>(null)
  const [promptModal, setPromptModal] = useState<{ claim: Claim; action: 'request_info' | 'reject' | 'respond' } | null>(null)
  const [noteInput, setNoteInput] = useState('')

  const myFoundIds = useMemo(() => {
    if (!user) return new Set<string>()
    return new Set(db.items.filter((i) => i.reporterId === user.id).map((i) => i.id))
  }, [db.items, user])

  const sent = useMemo(() => {
    if (!user) return []
    return db.claims.filter((c) => c.claimantId === user.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [db.claims, user])

  const received = useMemo(() => {
    return db.claims.filter((c) => myFoundIds.has(c.itemId)).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [db.claims, myFoundIds])

  if (!user) return null

  const activeList = tab === 'sent' ? sent : received

  const openPrompt = (claim: Claim, action: 'request_info' | 'reject' | 'respond') => {
    setNoteInput('')
    setPromptModal({ claim, action })
  }

  const submitPrompt = (e: React.FormEvent) => {
    e.preventDefault()
    if (!promptModal || !noteInput.trim()) return
    claimAction(promptModal.claim.id, promptModal.action, noteInput.trim())
    const msg =
      promptModal.action === 'request_info'
        ? 'Requested additional info from claimant'
        : promptModal.action === 'reject'
          ? 'Claim rejected'
          : 'Response sent to finder'
    toast({ title: msg })
    setPromptModal(null)
  }

  return (
    <div>
      <PageHeader
        eyebrow="Verification desk"
        title="My claims"
        body="Track ownership claims you have submitted or review incoming evidence for items you found on campus."
      />

      <AccountNav />

      <section className="container-x py-12">
        {/* Tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          <button onClick={() => setTab('sent')} className={cn('chip !px-5 !py-2.5 text-sm', tab === 'sent' && 'chip-active')}>
            Claims I submitted ({sent.length})
          </button>
          <button onClick={() => setTab('received')} className={cn('chip !px-5 !py-2.5 text-sm', tab === 'received' && 'chip-active')}>
            Claims on my found items ({received.length})
          </button>
        </div>

        {activeList.length === 0 ? (
          <EmptyState
            icon={<Inbox className="h-7 w-7" />}
            title={tab === 'sent' ? 'No claims submitted yet' : 'No incoming claims yet'}
            body={
              tab === 'sent'
                ? 'When you recognize a found item on FOUND, open its listing and submit private ownership evidence.'
                : 'When a student claims an item you reported finding, their verification answers appear here for your review.'
            }
            action={
              <Link to="/explore" className="btn-primary">
                Explore campus listings
              </Link>
            }
          />
        ) : (
          <div className="space-y-6">
            {activeList.map((c) => {
              const item = getItem(c.itemId)
              if (!item) return null
              const st = CLAIM_STATUS[c.status]
              const counterparty = getUser(tab === 'sent' ? item.reporterId : c.claimantId)
              const canRevealContact = c.status === 'approved' || c.status === 'returned'

              return (
                <article key={c.id} className="rounded-[28px] border border-line bg-white p-6 sm:p-8">
                  <div className="flex flex-col justify-between gap-6 border-b border-line pb-6 lg:flex-row lg:items-center">
                    <div className="flex items-center gap-4">
                      <Link to={`/items/${item.id}`} className="shrink-0">
                        <ItemImage item={item} className="h-20 w-20 rounded-2xl" />
                      </Link>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <Pill tone={st.tone}>{st.label}</Pill>
                          {c.escalated && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-orange/25 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#8a4317]">
                              <ShieldAlert className="h-3 w-3" /> Escalated to admin
                            </span>
                          )}
                          <span className="font-mono text-[11px] text-muted">{item.ref}</span>
                        </div>
                        <Link to={`/items/${item.id}`} className="mt-2 inline-flex items-center gap-1.5 font-display text-2xl font-bold hover:text-forest">
                          {item.title} <ArrowUpRight className="h-4 w-4" />
                        </Link>
                        <p className="mt-0.5 text-sm text-muted">
                          {item.location} · Updated {relativeTime(c.updatedAt)}
                        </p>
                      </div>
                    </div>

                    {/* 4-stage visual progress bar */}
                    <div className="grid grid-cols-4 gap-2 lg:w-96">
                      {STAGE_LABELS.map((lbl, idx) => {
                        const rejectedAt = c.status === 'rejected' && idx === 2
                        const active = c.status !== 'rejected' && idx <= st.step
                        return (
                          <div key={lbl}>
                            <div className={cn('h-1.5 rounded-full', rejectedAt ? 'bg-red-500' : active ? 'bg-forest' : 'bg-line')} />
                            <p className={cn('mt-1.5 font-mono text-[10px] uppercase tracking-[0.1em]', rejectedAt ? 'text-red-700' : active ? 'font-semibold text-ink' : 'text-muted')}>
                              {rejectedAt ? 'Rejected' : lbl}
                            </p>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Evidence & verification Q&A */}
                  <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
                    <div className="space-y-4">
                      <div>
                        <p className="eyebrow !text-[10px]">Private ownership evidence</p>
                        <p className="mt-1.5 rounded-2xl bg-paper p-4 text-[15px] leading-relaxed text-ink/85">{c.evidence}</p>
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        {c.answers.map((qa) => (
                          <div key={qa.q} className="rounded-2xl border border-line p-4">
                            <p className="text-xs font-semibold text-muted">{qa.q}</p>
                            <p className="mt-1.5 text-sm font-medium text-ink">{qa.a}</p>
                          </div>
                        ))}
                      </div>

                      {tab === 'received' && item.privateDetails && (
                        <div className="rounded-2xl border border-forest/20 bg-sage/55 p-4 text-sm">
                          <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-forest">
                            <Lock className="h-3 w-3" /> Your private note on this found item
                          </span>
                          <p className="mt-1 text-ink/85">{item.privateDetails}</p>
                        </div>
                      )}

                      {c.infoRequest && (
                        <div className="rounded-2xl border border-orange/40 bg-orange/15 p-4 text-sm">
                          <p className="font-semibold text-[#7a3d14]">
                            <MessageSquare className="mr-1.5 inline h-4 w-4" /> Question from finder:
                          </p>
                          <p className="mt-1 text-ink/85">{c.infoRequest}</p>
                          {c.extraInfo && (
                            <p className="mt-2 border-t border-orange/25 pt-2 text-ink/85">
                              <b>Claimant reply:</b> {c.extraInfo}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Counterparty, contact unlock & timeline */}
                    <div className="flex flex-col justify-between gap-5 rounded-2xl bg-paper p-5">
                      <div>
                        <p className="eyebrow !text-[10px]">{tab === 'sent' ? 'Finder' : 'Claimant'}</p>
                        {counterparty && (
                          <div className="mt-3 flex items-center gap-3">
                            <Avatar name={counterparty.name} tone={counterparty.avatar} size={40} />
                            <div>
                              <p className="font-bold">{canRevealContact ? counterparty.name : publicName(counterparty.name)}</p>
                              <p className="text-xs text-muted">{counterparty.department}</p>
                            </div>
                          </div>
                        )}

                        {canRevealContact && counterparty ? (
                          <div className="mt-4 space-y-1.5 rounded-xl border border-forest/20 bg-mint/50 p-3.5 text-xs">
                            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-forest">Hand-over contact details unlocked</p>
                            <p className="flex items-center gap-2 font-medium">
                              <Mail className="h-3.5 w-3.5 text-forest" /> {counterparty.email}
                            </p>
                            <p className="flex items-center gap-2 font-medium">
                              <Phone className="h-3.5 w-3.5 text-forest" /> {counterparty.phone}
                            </p>
                          </div>
                        ) : (
                          <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                            <Lock className="h-3.5 w-3.5 shrink-0 text-forest" />
                            Contact info stays private until this claim is approved.
                          </p>
                        )}

                        <p className="eyebrow mt-5 !text-[10px]">Activity history</p>
                        <ul className="mt-2.5 space-y-2 border-l-2 border-line pl-3">
                          {c.history.map((h, i) => (
                            <li key={i} className="text-xs">
                              <span className="font-semibold">{CLAIM_STATUS[h.status].label}</span>
                              <span className="text-muted"> · {relativeTime(h.at)}</span>
                              {h.note && <p className="text-ink/70">{h.note}</p>}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 border-t border-line pt-4">
                        {tab === 'received' ? (
                          <>
                            {c.status === 'submitted' && (
                              <button
                                onClick={() => {
                                  claimAction(c.id, 'review')
                                  toast({ title: 'Claim marked Under Review', tone: 'info' })
                                }}
                                className="chip"
                              >
                                Mark under review
                              </button>
                            )}
                            {['submitted', 'under_review', 'info_required'].includes(c.status) && (
                              <>
                                <button onClick={() => openPrompt(c, 'request_info')} className="chip">
                                  <MessageSquare className="h-3.5 w-3.5" /> Request info
                                </button>
                                <button onClick={() => setConfirmState({ claim: c, action: 'approve' })} className="btn-primary !px-4 !py-2 text-[13px]">
                                  <ShieldCheck className="h-4 w-4" /> Approve claim
                                </button>
                                <button onClick={() => openPrompt(c, 'reject')} className="chip text-red-700 hover:border-red-400">
                                  <XCircle className="h-3.5 w-3.5" /> Reject
                                </button>
                              </>
                            )}
                            {c.status === 'approved' && (
                              <button onClick={() => setConfirmState({ claim: c, action: 'returned' })} className="btn-orange w-full !py-3 text-sm font-bold">
                                <CheckCircle2 className="h-4 w-4" /> Mark as successfully returned
                              </button>
                            )}
                          </>
                        ) : (
                          <>
                            {c.status === 'info_required' && (
                              <button onClick={() => openPrompt(c, 'respond')} className="btn-primary !px-4 !py-2 text-[13px]">
                                <MessageSquare className="h-4 w-4" /> Provide requested info
                              </button>
                            )}
                            {['submitted', 'under_review'].includes(c.status) && (
                              <button onClick={() => setConfirmState({ claim: c, action: 'withdraw' })} className="chip text-muted hover:text-ink">
                                Withdraw claim
                              </button>
                            )}
                            {c.status === 'rejected' && !c.escalated && (
                              <button onClick={() => setConfirmState({ claim: c, action: 'escalate' })} className="chip">
                                <AlertCircle className="h-3.5 w-3.5 text-orange-600" /> Escalate to admin
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Confirm modal */}
      <Confirm
        open={!!confirmState}
        onClose={() => setConfirmState(null)}
        title={
          confirmState?.action === 'approve'
            ? 'Approve this ownership claim?'
            : confirmState?.action === 'returned'
              ? 'Confirm item has been returned?'
              : confirmState?.action === 'escalate'
                ? 'Escalate to campus administrators?'
                : 'Withdraw this claim?'
        }
        body={
          confirmState?.action === 'approve'
            ? 'Approving unlocks your email and phone privately for the claimant so you can arrange a safe campus hand-over.'
            : confirmState?.action === 'returned'
              ? 'Marking this item as successfully returned closes the listing, updates live recovery statistics, and celebrates the reunion.'
              : confirmState?.action === 'escalate'
                ? 'Campus administrators will review both your evidence and the finder’s notes.'
                : 'Your claim will be marked withdrawn.'
        }
        confirmLabel={
          confirmState?.action === 'approve'
            ? 'Approve claim'
            : confirmState?.action === 'returned'
              ? 'Mark as returned'
              : confirmState?.action === 'escalate'
                ? 'Escalate'
                : 'Withdraw'
        }
        tone={confirmState?.action === 'withdraw' ? 'danger' : 'primary'}
        onConfirm={() => {
          if (!confirmState) return
          claimAction(confirmState.claim.id, confirmState.action)
          if (confirmState.action === 'approve') {
            toast({ title: 'Claim approved', body: 'Hand-over contact details are now shared with the owner.' })
          } else if (confirmState.action === 'escalate') {
            toast({ title: 'Claim escalated', body: 'Administrators have been notified.' })
          } else if (confirmState.action === 'withdraw') {
            toast({ title: 'Claim withdrawn', tone: 'info' })
          }
        }}
      />

      {/* Prompt modal for request_info / reject / respond */}
      <Modal open={!!promptModal} onClose={() => setPromptModal(null)} label="Claim action">
        <form onSubmit={submitPrompt} className="p-6 sm:p-8">
          <h3 className="text-2xl font-bold">
            {promptModal?.action === 'request_info'
              ? 'Ask for additional verification'
              : promptModal?.action === 'reject'
                ? 'Reject ownership claim'
                : 'Provide additional details'}
          </h3>
          <p className="mt-2 text-sm text-muted">
            {promptModal?.action === 'request_info'
              ? 'Ask a clear question only the true owner could answer.'
              : promptModal?.action === 'reject'
                ? 'Give a brief reason so the student understands why ownership could not be confirmed.'
                : 'Answer the finder’s follow-up question clearly.'}
          </p>
          <textarea
            rows={4}
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder={
              promptModal?.action === 'request_info'
                ? 'e.g. What colour is the sticker inside the battery cover?'
                : promptModal?.action === 'reject'
                  ? 'e.g. Details described do not match the item found.'
                  : 'Write your answer here…'
            }
            className="input mt-4"
            required
          />
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setPromptModal(null)} className="btn-ghost">
              Cancel
            </button>
            <button
              type="submit"
              className={promptModal?.action === 'reject' ? 'btn bg-red-700 text-white hover:bg-red-800' : 'btn-primary'}
            >
              Submit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
