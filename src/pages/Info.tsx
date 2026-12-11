import { ArrowRight, CheckCircle2, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, Reveal, useToast } from '../components/ui'

type Kind = 'about' | 'contact' | 'privacy' | 'terms'

export function InfoPage({ kind }: { kind: Kind }) {
  const toast = useToast()
  const [sent, setSent] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  if (kind === 'about') {
    return (
      <div>
        <PageHeader
          eyebrow="About FOUND"
          title={
            <>
              A calmer, smarter <span className="text-forest">campus lost &amp; found.</span>
            </>
          }
          body="Built around human trust, clean editorial catalogues, and privacy-first ownership verification so lost belongings stop disappearing into forgotten drawers."
        >
          <Link to="/explore" className="btn-primary">
            Explore items <ArrowRight className="h-4 w-4" />
          </Link>
        </PageHeader>
        <section className="container-x grid gap-12 pb-20 lg:grid-cols-2">
          <Reveal className="overflow-hidden rounded-[32px] border border-line bg-white p-3">
            <img src="/images/editorial/reunion.jpg" alt="Student holding a recovered backpack" className="aspect-[4/3] w-full rounded-[24px] object-cover" />
          </Reveal>
          <Reveal delay={0.06} className="flex flex-col justify-center space-y-5 text-lg leading-relaxed text-ink/75">
            <h2 className="text-3xl font-extrabold text-ink">Why we built FOUND</h2>
            <p>
              Traditional campus lost-and-found flows scatter across notice boards, group chats, and building security desks. Most students never know their headphones or notebooks were turned in two halls over.
            </p>
            <p>
              FOUND brings every campus building into one searchable catalogue — pairing local smart matching with private verification so items get back to their real owners without exposing personal phone numbers publicly.
            </p>
          </Reveal>
        </section>
      </div>
    )
  }

  if (kind === 'contact') {
    return (
      <div>
        <PageHeader
          eyebrow="Contact"
          title="Reach the campus team"
          body="Questions about a hand-over, a security desk drop-off, or an escalated claim? Drop us a note below."
        />
        <section className="container-x grid gap-10 pb-20 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="space-y-4">
            <div className="rounded-[26px] border border-line bg-white p-6">
              <MapPin className="h-5 w-5 text-forest" />
              <h2 className="mt-3 text-xl font-bold">Student Affairs Lost &amp; Found Desk</h2>
              <p className="mt-1 text-sm text-muted">Main Campus Admin Block, Ground Floor · Open Mon–Sat, 8:30 AM – 6:00 PM</p>
            </div>
            <div className="rounded-[26px] border border-line bg-sage/50 p-6">
              <Mail className="h-5 w-5 text-forest" />
              <h2 className="mt-3 text-xl font-bold">Direct support</h2>
              <p className="mt-1 text-sm text-ink/75">support@found-campus.demo · Escalated claims are reviewed daily by campus administrators.</p>
            </div>
          </div>

          <div className="rounded-[32px] border border-line bg-white p-7 sm:p-10">
            {sent ? (
              <div className="py-10 text-center">
                <CheckCircle2 className="mx-auto h-12 w-12 text-forest" />
                <h2 className="mt-4 text-2xl font-extrabold">Message received</h2>
                <p className="mt-2 text-muted">Thanks for reaching out in this demonstration environment.</p>
                <button onClick={() => setSent(false)} className="btn-ghost mt-6">
                  Send another message
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setSent(true)
                  toast({ title: 'Message sent', body: 'Campus support team notified (demo).' })
                }}
                className="space-y-4"
              >
                <div>
                  <label className="label" htmlFor="c-name">Your name</label>
                  <input id="c-name" value={name} onChange={(e) => setName(e.target.value)} className="input" required />
                </div>
                <div>
                  <label className="label" htmlFor="c-email">Campus email</label>
                  <input id="c-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" required />
                </div>
                <div>
                  <label className="label" htmlFor="c-msg">Message</label>
                  <textarea id="c-msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="input" required />
                </div>
                <button type="submit" className="btn-primary w-full !py-3.5">
                  Send message <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    )
  }

  if (kind === 'privacy') {
    return (
      <div>
        <PageHeader eyebrow="Privacy" title="Private details stay private." body="How FOUND protects student identities and ownership proof." />
        <section className="container-x max-w-3xl space-y-6 pb-20 text-[16px] leading-relaxed text-ink/80">
          <div className="rounded-[26px] border border-line bg-white p-7">
            <h2 className="flex items-center gap-2 text-xl font-bold text-ink">
              <ShieldCheck className="h-5 w-5 text-forest" /> Public vs. private data
            </h2>
            <p className="mt-2">
              Public listings display only the item’s name, category, public summary, general campus area, and the reporter’s first name + initial. Phone numbers, emails, private identifying notes, and claim evidence remain hidden.
            </p>
          </div>
          <div className="rounded-[26px] border border-line bg-white p-7">
            <h2 className="text-xl font-bold text-ink">Contact disclosure</h2>
            <p className="mt-2">
              Email and phone details between finder and claimant unlock solely after the finder (or an administrator) manually approves a verification claim.
            </p>
          </div>
          <div className="rounded-[26px] border border-line bg-white p-7">
            <h2 className="text-xl font-bold text-ink">Demonstration storage notice</h2>
            <p className="mt-2">
              In this expo build, all listings, claims, and demo personas are stored locally in your browser via `localStorage` and can be reset at any time.
            </p>
          </div>
        </section>
      </div>
    )
  }

  return (
    <div>
      <PageHeader eyebrow="Terms" title="Campus community guidelines" body="Keeping FOUND trustworthy, safe, and helpful for everyone." />
      <section className="container-x max-w-3xl space-y-6 pb-20 text-[16px] leading-relaxed text-ink/80">
        <div className="rounded-[26px] border border-line bg-white p-7">
          <h2 className="text-xl font-bold text-ink">1. Genuine lost &amp; found listings only</h2>
          <p className="mt-2">Listings must represent real items lost or found on campus. Advertisements, spam, or misleading posts may be flagged by students and removed by administrators.</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-7">
          <h2 className="text-xl font-bold text-ink">2. Honest ownership claims</h2>
          <p className="mt-2">Claimants must submit accurate private evidence. Submitting fraudulent claims may result in account suspension by campus administrators.</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-7">
          <h2 className="text-xl font-bold text-ink">3. Safe campus hand-overs</h2>
          <p className="mt-2">Meet in public campus areas (such as the Library or Student Affairs desk) during daytime hours when returning verified items.</p>
        </div>
      </section>
    </div>
  )
}

export function NotFound() {
  return (
    <div className="container-x py-40 text-center">
      <p className="eyebrow">404 — Not found</p>
      <h1 className="mt-4 text-5xl font-extrabold sm:text-6xl">Looks like this page got lost too.</h1>
      <p className="mx-auto mt-4 max-w-md text-lg text-muted">Let’s bring you back to the campus archive.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to="/" className="btn-primary">Go home</Link>
        <Link to="/explore" className="btn-ghost">Explore items</Link>
      </div>
    </div>
  )
}
