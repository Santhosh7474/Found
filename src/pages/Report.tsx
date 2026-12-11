import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  FlaskConical,
  Lock,
  MapPin,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Avatar, ItemImage, PageHeader, TypeBadge, useToast } from '../components/ui'
import { findMatches, similarityLabel } from '../lib/matching'
import { SAMPLE_IMAGES } from '../lib/seed'
import { useStore } from '../lib/store'
import { CATEGORIES, type Category, type Item, type ReportType } from '../lib/types'
import { CATEGORY_ICON, cn, compressImage, formatDate, todayISO } from '../lib/utils'

const STEP_TITLES = ['Report type', 'Item information', 'Location & date', 'Review & submit']

export default function Report() {
  const { db, user, signIn, createItem, getItem } = useStore()
  const [params] = useSearchParams()
  const toast = useToast()
  const fileRef = useRef<HTMLInputElement>(null)

  const paramType = params.get('type') as ReportType | null
  const sample = params.get('sample')
  const fromId = params.get('from')
  const fromItem = fromId ? getItem(fromId) : undefined

  const initialType: ReportType | null = paramType === 'lost' || paramType === 'found' ? paramType : fromItem ? 'found' : null

  const [step, setStep] = useState<number>(initialType ? 1 : 0)
  const [type, setType] = useState<ReportType>(initialType ?? 'lost')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<Category>('Electronics')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState<string | undefined>(undefined)
  const [privateDetails, setPrivateDetails] = useState('')
  const [location, setLocation] = useState(db.locations.find((l) => l.active)?.name ?? 'Library')
  const [area, setArea] = useState('')
  const [date, setDate] = useState(todayISO())
  const [time, setTime] = useState('14:00')
  const [error, setError] = useState('')
  const [created, setCreated] = useState<Item | null>(null)
  const [prefillBanner, setPrefillBanner] = useState<string | null>(null)

  // Handle expo demo sample or "I found this item" link
  useEffect(() => {
    if (sample === 'headphones') {
      const t = paramType === 'found' ? 'found' : 'lost'
      setType(t)
      setCategory('Electronics')
      setImage('/images/items/headphones.jpg')
      setLocation('Library')
      setDate(todayISO())
      if (t === 'lost') {
        setTitle('Matte black wireless headphones')
        setDescription('Matte black over-ear wireless headphones left on a study table on the second floor of the library.')
        setArea('Second floor reading hall')
        setTime('14:15')
        setPrivateDetails("Small scuff on the left ear cup; Bluetooth device name shows as Aisha's Pixel.")
      } else {
        setTitle('Black wireless over-ear headphones')
        setDescription('Found matte black wireless over-ear headphones on a reading desk in the library second floor.')
        setArea('Second floor study desk')
        setTime('15:00')
        setPrivateDetails('Bluetooth device name visible on power-on; small mark on left ear cup.')
      }
      setStep(1)
      setPrefillBanner(`Pre-filled for the expo demo (${t.toUpperCase()} wireless headphones). You can edit any detail or step through to submit.`)
    } else if (fromItem) {
      setType('found')
      setCategory(fromItem.category)
      setLocation(fromItem.location)
      setTitle(`Found ${fromItem.title.toLowerCase()}`)
      setDescription(`Matches description of ${fromItem.ref} (${fromItem.title}) spotted near ${fromItem.location}.`)
      setStep(1)
      setPrefillBanner(`Reporting a found item matching lost listing ${fromItem.ref} (“${fromItem.title}”).`)
    } else if (paramType === 'lost' || paramType === 'found') {
      setType(paramType)
      setStep(1)
    }
  }, [sample, paramType, fromItem])

  const activeLocations = db.locations.filter((l) => l.active)
  const demoPersonas = db.users.filter((u) => u.persona)

  const handleFile = async (file?: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please upload a JPG, PNG or WebP image.')
      return
    }
    try {
      const dataUrl = await compressImage(file)
      setImage(dataUrl)
      setError('')
    } catch {
      setError('Could not read that image file. Try another image.')
    }
  }

  const nextStep = () => {
    setError('')
    if (step === 1) {
      if (title.trim().length < 3) {
        setError('Please enter a short item name (at least 3 characters).')
        return
      }
      if (description.trim().length < 10) {
        setError('Please enter a brief description (at least 10 characters).')
        return
      }
    }
    if (step === 2) {
      if (!location) {
        setError('Please pick a campus location.')
        return
      }
      if (!date) {
        setError('Please pick a date.')
        return
      }
    }
    setStep((s) => Math.min(3, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const submitReport = () => {
    if (!user) {
      setError('Please sign in with a demo account below to publish this report.')
      return
    }
    const res = createItem({
      type,
      title: title.trim(),
      category,
      description: description.trim(),
      image,
      location,
      area: area.trim(),
      date,
      time,
      privateDetails: privateDetails.trim(),
    })
    setCreated(res.item)
    toast({
      title: `${type === 'lost' ? 'Lost' : 'Found'} report published`,
      body: res.matches ? `${res.matches} potential match${res.matches > 1 ? 'es' : ''} detected!` : `Catalogue ref ${res.item.ref}`,
    })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const postMatches = useMemo(() => (created ? findMatches(created, db.items, 3) : []), [created, db.items])

  /* ───────────────────────── Success Screen ───────────────────────── */
  if (created) {
    return (
      <div className="container-x pb-24 pt-32 sm:pt-40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-3xl rounded-[32px] border border-line bg-white p-7 shadow-[0_30px_70px_-40px_rgba(23,35,33,0.45)] sm:p-12"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-mint text-forest">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <p className="eyebrow mt-6 !text-forest">Published · {created.ref}</p>
          <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
            {created.type === 'lost' ? 'Your lost report is live.' : 'Thank you for helping campus.'}
          </h1>
          <p className="mt-4 text-lg text-ink/70">
            {created.type === 'lost'
              ? 'We will notify you immediately if anyone reports a matching found item.'
              : 'Your found listing is now searchable. Only verified owners will be able to connect with you.'}
          </p>

          <div className="mt-8 flex flex-col gap-5 rounded-[24px] bg-paper p-5 sm:flex-row sm:items-center">
            <ItemImage item={created} className="aspect-square w-28 shrink-0 rounded-2xl" />
            <div>
              <div className="flex items-center gap-2">
                <TypeBadge type={created.type} />
                <span className="font-mono text-xs text-muted">{created.ref}</span>
              </div>
              <h2 className="mt-2 text-xl font-bold">{created.title}</h2>
              <p className="mt-1 text-sm text-muted">
                {created.location}
                {created.area ? ` · ${created.area}` : ''} · {formatDate(created.date)}
              </p>
            </div>
          </div>

          {postMatches.length > 0 && (
            <div className="mt-8 rounded-[24px] border border-orange/30 bg-sage/50 p-6">
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-forest">
                <Sparkles className="h-4 w-4 text-orange" /> {postMatches.length} Potential match{postMatches.length > 1 ? 'es' : ''} found right away
              </div>
              <p className="mt-1 text-xs text-muted">Algorithmic similarity only — never confirmed ownership. Open a match to inspect or claim.</p>
              <div className="mt-4 space-y-3">
                {postMatches.map((m) => (
                  <Link key={m.item.id} to={`/items/${m.item.id}`} className="flex items-center gap-4 rounded-2xl bg-white p-3 transition hover:ring-2 hover:ring-forest">
                    <ItemImage item={m.item} className="h-16 w-16 shrink-0 rounded-xl" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-bold">{m.item.title}</p>
                      <p className="text-xs text-muted">
                        {m.item.location} · {similarityLabel(m.score)} ({Math.round(m.score * 100)}%)
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-forest" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-9 flex flex-wrap gap-3">
            <Link to={`/items/${created.id}`} className="btn-primary">
              View listing <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/explore" className="btn-ghost">
              Explore items
            </Link>
            <Link to="/my-reports" className="btn-ghost">
              Go to My Reports
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  /* ───────────────────────── Wizard ───────────────────────── */
  return (
    <div>
      <PageHeader
        eyebrow="Report an item"
        title={
          <>
            Tell campus what <span className="text-forest">went missing — or turned up.</span>
          </>
        }
        body="Four quick steps. Private identifying marks and your contact info never appear on public listings."
      />

      <section className="container-x pb-16">
        {prefillBanner && (
          <div className="mb-8 flex items-center gap-3 rounded-2xl border border-forest/20 bg-sage/60 px-5 py-3.5 text-sm text-ink">
            <FlaskConical className="h-4 w-4 shrink-0 text-forest" />
            <span>{prefillBanner}</span>
          </div>
        )}

        {/* Stepper bar */}
        <ol className="mb-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {STEP_TITLES.map((label, idx) => {
            const done = idx < step
            const current = idx === step
            return (
              <li key={label}>
                <button
                  type="button"
                  disabled={idx > step}
                  onClick={() => idx < step && setStep(idx)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition',
                    current ? 'border-ink bg-ink text-paper' : done ? 'border-forest/30 bg-sage/70 text-ink hover:border-forest' : 'border-line bg-white/50 text-muted',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold',
                      current ? 'bg-orange text-ink' : done ? 'bg-forest text-white' : 'bg-paper text-muted',
                    )}
                  >
                    {done ? <Check className="h-3.5 w-3.5" /> : `0${idx + 1}`}
                  </span>
                  <span className="truncate text-[13px] font-semibold">{label}</span>
                </button>
              </li>
            )
          })}
        </ol>

        <AnimatePresence mode="wait">
          {/* STEP 0: Choose Lost or Found */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid gap-6 md:grid-cols-2"
            >
              <button
                type="button"
                onClick={() => {
                  setType('lost')
                  setStep(1)
                }}
                className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[32px] border-2 border-line bg-white p-8 text-left transition hover:border-orange hover:shadow-2xl sm:p-10"
              >
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-orange px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-ink">
                  Lost report
                </span>
                <div className="mt-12">
                  <h2 className="text-3xl font-extrabold sm:text-4xl">I LOST SOMETHING</h2>
                  <p className="mt-3 text-lg text-muted">Tell us what you’re missing.</p>
                </div>
                <span className="mt-8 inline-flex items-center gap-2 font-semibold text-ink group-hover:text-orange-600">
                  Start lost report <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setType('found')
                  setStep(1)
                }}
                className="group relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[32px] border-2 border-line bg-forest p-8 text-left text-paper transition hover:border-ink hover:shadow-2xl sm:p-10"
              >
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-mint px-3.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-forest">
                  Found report
                </span>
                <div className="mt-12">
                  <h2 className="text-3xl font-extrabold sm:text-4xl">I FOUND SOMETHING</h2>
                  <p className="mt-3 text-lg text-paper/75">Help someone reunite with their belongings.</p>
                </div>
                <span className="mt-8 inline-flex items-center gap-2 font-semibold text-mint">
                  Start found report <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            </motion.div>
          )}

          {/* STEP 1: Item details & image upload */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid grid-cols-1 gap-10 rounded-[32px] border border-line bg-white p-6 sm:p-10 lg:grid-cols-[1.2fr_0.9fr]"
            >
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <TypeBadge type={type} />
                  <button type="button" onClick={() => setStep(0)} className="text-xs font-semibold text-muted underline underline-offset-4 hover:text-ink">
                    Switch lost/found
                  </button>
                </div>

                <div>
                  <label className="label" htmlFor="rep-title">
                    Item name *
                  </label>
                  <input
                    id="rep-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Matte black wireless headphones"
                    className="input"
                  />
                </div>

                <div>
                  <p className="label">Category *</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {CATEGORIES.map((c) => {
                      const Icon = CATEGORY_ICON[c]
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCategory(c)}
                          className={cn(
                            'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-[13px] font-semibold transition',
                            category === c ? 'border-ink bg-ink text-paper' : 'border-line bg-paper/50 text-ink/80 hover:border-ink/40',
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{c}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="rep-desc">
                    Public description *
                  </label>
                  <textarea
                    id="rep-desc"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe colour, brand, size or visible features. Avoid sharing secret details here so real owners can verify later."
                    className="input"
                  />
                </div>

                <div className="rounded-2xl border border-forest/20 bg-sage/45 p-5">
                  <label className="label flex items-center gap-2" htmlFor="rep-private">
                    <Lock className="h-4 w-4 text-forest" /> Optional private identifying details
                  </label>
                  <input
                    id="rep-private"
                    value={privateDetails}
                    onChange={(e) => setPrivateDetails(e.target.value)}
                    placeholder="e.g. Name written inside, paired device name, engraving (never shown publicly)"
                    className="input"
                  />
                  <p className="mt-2 text-xs text-muted">Hidden from public listings; visible only to you and campus administrators.</p>
                </div>
              </div>

              {/* Photo uploader + preview */}
              <div className="flex flex-col">
                <p className="label">Item photograph</p>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    handleFile(e.dataTransfer.files[0])
                  }}
                  className="relative flex aspect-square flex-col items-center justify-center overflow-hidden rounded-[24px] border-2 border-dashed border-ink/15 bg-paper p-4 text-center"
                >
                  {image ? (
                    <>
                      <img src={image} alt="Upload preview" className="h-full w-full rounded-[16px] object-cover" />
                      <button
                        type="button"
                        onClick={() => setImage(undefined)}
                        className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-ink/85 px-3 py-1.5 text-xs font-semibold text-paper hover:bg-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sage text-forest">
                        <Upload className="h-6 w-6" />
                      </div>
                      <p className="mt-4 font-display text-lg font-bold">Drop an image here</p>
                      <p className="mt-1 max-w-xs text-xs text-muted">PNG, JPG or WebP. Photos help others spot items faster.</p>
                      <button type="button" onClick={() => fileRef.current?.click()} className="btn-ghost mt-5 !py-2 text-xs">
                        Choose file
                      </button>
                    </>
                  )}
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </div>

                <p className="eyebrow mt-5">Or pick a quick sample photo for the demo</p>
                <div className="mt-2.5 grid grid-cols-5 gap-2">
                  {SAMPLE_IMAGES.slice(0, 5).map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setImage(s.src)}
                      className={cn('overflow-hidden rounded-xl border-2 transition', image === s.src ? 'border-forest ring-2 ring-mint' : 'border-transparent hover:border-ink/30')}
                      title={s.label}
                    >
                      <img src={s.src} alt={s.label} className="aspect-square w-full object-cover" />
                    </button>
                  ))}
                </div>

                {error && <p className="mt-4 text-sm font-medium text-red-700">{error}</p>}

                <div className="mt-auto flex justify-between gap-3 pt-8">
                  <button type="button" onClick={() => setStep(0)} className="btn-ghost">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button type="button" onClick={nextStep} className="btn-primary">
                    Continue <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 2: Location and date */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mx-auto max-w-3xl rounded-[32px] border border-line bg-white p-6 sm:p-10"
            >
              <h2 className="text-2xl font-extrabold">Where and when?</h2>
              <p className="mt-1 text-sm text-muted">Narrowing the campus location and time powers smart matching.</p>

              <div className="mt-7 space-y-6">
                <div>
                  <p className="label">Campus location *</p>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {activeLocations.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setLocation(l.name)}
                        className={cn(
                          'flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-[13px] font-semibold transition',
                          location === l.name ? 'border-forest bg-forest text-white' : 'border-line bg-paper/60 text-ink hover:border-ink/40',
                        )}
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{l.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label" htmlFor="rep-area">
                    Building, floor or spot
                  </label>
                  <input
                    id="rep-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. Second floor reading hall, table near north window"
                    className="input"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="rep-date">
                      Date {type} *
                    </label>
                    <input id="rep-date" type="date" max={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} className="input" />
                  </div>
                  <div>
                    <label className="label" htmlFor="rep-time">
                      Approximate time
                    </label>
                    <input id="rep-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="input" />
                  </div>
                </div>

                {error && <p className="text-sm font-medium text-red-700">{error}</p>}

                <div className="flex justify-between gap-3 pt-4">
                  <button type="button" onClick={() => setStep(1)} className="btn-ghost">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button type="button" onClick={nextStep} className="btn-primary">
                    Review report <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* STEP 3: Review & Submit */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_0.85fr]"
            >
              <div className="rounded-[32px] border border-line bg-white p-6 sm:p-10">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-extrabold">Review your listing</h2>
                  <TypeBadge type={type} />
                </div>

                <div className="mt-6 flex flex-col gap-6 sm:flex-row">
                  <div className="w-full shrink-0 sm:w-44">
                    <ItemImage item={{ image, category, title: title || 'Item', ref: 'PREVIEW' }} className="aspect-square rounded-2xl" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <p className="eyebrow">{category}</p>
                    <h3 className="text-2xl font-bold">{title}</h3>
                    <p className="text-[15px] leading-relaxed text-ink/75">{description}</p>
                    <div className="flex flex-wrap gap-4 pt-2 text-sm text-muted">
                      <span>
                        <MapPin className="mr-1 inline h-4 w-4 text-forest" /> {location}
                        {area ? ` · ${area}` : ''}
                      </span>
                      <span>
                        {formatDate(date)} {time ? `· ${time}` : ''}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-7 rounded-2xl border border-forest/20 bg-sage/50 p-4 text-sm">
                  <div className="flex items-center gap-2 font-semibold text-forest">
                    <Lock className="h-4 w-4" /> Protected private details
                  </div>
                  <p className="mt-1 text-ink/75">
                    {privateDetails ? privateDetails : 'No extra private details added.'}{' '}
                    <span className="text-muted">(Hidden from public pages.)</span>
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold text-forest">
                  <button type="button" onClick={() => setStep(1)} className="underline underline-offset-4">
                    Edit item details
                  </button>
                  <button type="button" onClick={() => setStep(2)} className="underline underline-offset-4">
                    Edit location &amp; date
                  </button>
                </div>
              </div>

              {/* Publish panel (handles signed-out visitors seamlessly) */}
              <div className="flex flex-col justify-between rounded-[32px] border border-line bg-white p-6 sm:p-8">
                <div>
                  <p className="eyebrow">Publishing as</p>
                  {user ? (
                    <div className="mt-4 flex items-center gap-3 rounded-2xl bg-sage/60 p-4">
                      <Avatar name={user.name} tone={user.avatar} size={44} />
                      <div>
                        <p className="font-bold">{user.name}</p>
                        <p className="text-xs text-muted">{user.role === 'admin' ? 'Administrator' : user.department}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 rounded-2xl border border-orange/40 bg-orange/10 p-4">
                      <p className="text-sm font-bold">Sign in with a demo account to publish</p>
                      <p className="mt-1 text-xs text-ink/70">Pick a simulated campus persona below (your form is preserved).</p>
                      <div className="mt-3 space-y-2">
                        {demoPersonas.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              signIn(p.id)
                              toast({ title: `Signed in as ${p.name}`, body: p.persona, tone: 'info' })
                            }}
                            className="flex w-full items-center gap-3 rounded-xl border border-line bg-white px-3 py-2 text-left text-sm font-semibold transition hover:border-forest"
                          >
                            <Avatar name={p.name} tone={p.avatar} size={28} />
                            <span>{p.name}</span>
                            <span className="ml-auto font-mono text-[10px] uppercase text-muted">{p.persona}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-6 flex items-start gap-2.5 text-xs text-muted">
                    <Search className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
                    <span>After publishing, FOUND immediately scans existing campus reports for potential matches.</span>
                  </div>
                </div>

                {error && <p className="mt-4 text-sm font-medium text-red-700">{error}</p>}

                <div className="mt-8 flex flex-col gap-3">
                  <button type="button" onClick={submitReport} disabled={!user} className="btn-primary w-full !py-4 text-[15px]">
                    Publish {type} report <ArrowRight className="h-4 w-4" />
                  </button>
                  <button type="button" onClick={() => setStep(2)} className="btn-ghost w-full">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  )
}
