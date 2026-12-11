import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, ChevronDown, Lock, ShieldCheck, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { StepsShowcase } from '../components/Steps'
import { PageHeader, Reveal } from '../components/ui'
import { cn } from '../lib/utils'

const SIGNALS = [
  { k: 'Item name similarity', w: '34%', d: 'Token & synonym matching (e.g. headphones, headset, backpack, bottle).' },
  { k: 'Category alignment', w: '22%', d: 'Matches Electronics, Bags, Keys, Documents and more.' },
  { k: 'Description keywords', w: '20%', d: 'Overlapping colours, features and brand clues from the public summary.' },
  { k: 'Campus location', w: '12%', d: 'Prioritizes items spotted in or near the same building.' },
  { k: 'Date proximity', w: '12%', d: 'Scores reports logged within the same day or week.' },
]

const LIFECYCLE = [
  { s: 'Submitted', d: 'Claimant provides private evidence and answers verification questions.' },
  { s: 'Under Review', d: 'The finder inspects the private proof against what they found.' },
  { s: 'Additional Info Required', d: 'Optional follow-up question if the finder needs one more detail.' },
  { s: 'Approved', d: 'Ownership confirmed — contact info unlocks privately for hand-over.' },
  { s: 'Successfully Returned', d: 'Item is marked returned and live campus reunion stats update.' },
]

const FAQS = [
  {
    q: 'Are claims automatically approved when smart matching scores high?',
    a: 'Never. Algorithmic matching only highlights similar listings as suggestions. Every ownership claim is reviewed manually by the person who found the item (or an administrator if escalated).',
  },
  {
    q: 'Who can see my phone number, email, or private identifying details?',
    a: 'Public listings show only your first name, last initial, and department. Your contact details remain hidden until a claim is explicitly approved, and private identifying notes are visible only to you and campus administrators.',
  },
  {
    q: 'What happens if I lost something without a photograph?',
    a: 'You can publish a lost report without uploading a photo — FOUND renders a crisp catalogue card with your category icon and reference number so others can still spot and match it.',
  },
  {
    q: 'What if a finder rejects my claim by mistake?',
    a: 'From My Claims, you can escalate a rejected claim to Campus Administrators. Admins can inspect both the finder’s private item notes and your ownership evidence side-by-side.',
  },
  {
    q: 'Can I test the complete flow right now at the expo?',
    a: 'Yes! Open the Demo Mode drawer in the bottom-left corner to switch between Student A (Aisha), Student B (Rohan), and Campus Admin, or follow the guided 10-step expo walkthrough.',
  },
]

export default function HowItWorks() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  return (
    <div>
      <PageHeader
        eyebrow="Platform guide"
        title={
          <>
            Built on trust, <span className="text-forest">designed for relief.</span>
          </>
        }
        body="FOUND combines an editorial museum-catalogue interface with local smart matching and manual ownership verification so campus belongings make it home safely."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/report" className="btn-primary">
            Report an Item <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/explore" className="btn-ghost">
            Explore listings
          </Link>
        </div>
      </PageHeader>

      <section className="container-x pb-20">
        <StepsShowcase />
      </section>

      {/* Editorial Smart Matching Breakdown */}
      <section className="border-y border-line bg-sage/45 py-20 sm:py-28">
        <div className="container-x grid grid-cols-1 items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <p className="eyebrow flex items-center gap-2 !text-forest">
              <Sparkles className="h-3.5 w-3.5 text-orange" /> Smart Matching Engine
            </p>
            <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">Five signals. Zero guesswork.</h2>
            <p className="mt-4 text-lg leading-relaxed text-ink/70">
              Every time a lost or found listing is published, FOUND compares opposite-type reports across five weighted signals. High-scoring pairs trigger notifications for both students.
            </p>
            <p className="mt-4 rounded-2xl border border-forest/20 bg-white px-4 py-3 text-sm text-ink/80">
              <b>Important:</b> Potential matches indicate algorithmic similarity only — they are never treated as confirmed ownership.
            </p>

            <ul className="mt-8 divide-y divide-line border-y border-line">
              {SIGNALS.map((sig) => (
                <li key={sig.k} className="grid grid-cols-[1fr_auto] items-start gap-4 py-4">
                  <div>
                    <p className="font-display text-base font-bold">{sig.k}</p>
                    <p className="mt-0.5 text-sm text-muted">{sig.d}</p>
                  </div>
                  <span className="rounded-full bg-ink px-3 py-1 font-mono text-xs font-semibold text-paper">{sig.w}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.08} className="relative">
            <div className="overflow-hidden rounded-[32px] border border-line bg-white p-3 shadow-xl">
              <img src="/images/editorial/library.jpg" alt="Quiet modern university library desk" className="aspect-[3/4] w-full rounded-[24px] object-cover" />
            </div>
            <div className="mt-4 rounded-2xl bg-ink p-5 text-paper sm:absolute sm:-left-6 sm:bottom-8 sm:mt-0 sm:max-w-xs">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-mint">Privacy by design</p>
              <p className="mt-1.5 text-sm leading-relaxed text-paper/80">
                Serial numbers, inner pockets, and phone numbers stay invisible on public pages until a finder verifies your claim.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Claim verification lifecycle */}
      <section className="container-x py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr]">
          <Reveal>
            <div className="overflow-hidden rounded-[32px] border border-line bg-white p-3">
              <img src="/images/editorial/campus.jpg" alt="University campus buildings" className="aspect-[16/10] w-full rounded-[24px] object-cover" />
            </div>
            <div className="mt-8 rounded-[28px] bg-forest p-8 text-paper">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-mint">
                <Lock className="h-4 w-4" /> Protected hand-overs
              </div>
              <h3 className="mt-3 text-2xl font-extrabold">Human verification at every step.</h3>
              <p className="mt-2 text-sm leading-relaxed text-paper/75">
                Finders review submitted proof manually, can request extra details if unsure, and confirm only when confident. Campus administrators stand by for escalated cases.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <p className="eyebrow flex items-center gap-2 !text-forest">
              <ShieldCheck className="h-3.5 w-3.5" /> Verification Lifecycle
            </p>
            <h2 className="mt-3 text-4xl font-extrabold sm:text-5xl">From claim to “Back where it belongs.”</h2>
            <ol className="mt-8 space-y-4">
              {LIFECYCLE.map((step, idx) => (
                <li key={step.s} className="flex gap-4 rounded-[22px] border border-line bg-white p-5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage font-mono text-xs font-bold text-forest">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold">{step.s}</h3>
                    <p className="mt-1 text-sm text-muted">{step.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-x pb-12">
        <div className="mx-auto max-w-3xl">
          <p className="eyebrow">Frequently asked</p>
          <h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">Common questions</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {FAQS.map((f, i) => {
              const open = openFaq === i
              return (
                <div key={f.q}>
                  <button
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left font-display text-lg font-bold"
                    aria-expanded={open}
                  >
                    <span>{f.q}</span>
                    <ChevronDown className={cn('h-5 w-5 shrink-0 text-muted transition-transform', open && 'rotate-180 text-forest')} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-[15px] leading-relaxed text-ink/70">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
