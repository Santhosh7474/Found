import {
  Backpack,
  BookOpen,
  FileText,
  KeyRound,
  Laptop,
  Package,
  Shirt,
  Watch,
  type LucideIcon,
} from 'lucide-react'
import type { Category, ClaimStatus, ItemStatus } from './types'

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export const CATEGORY_ICON: Record<Category, LucideIcon> = {
  Electronics: Laptop,
  Accessories: Watch,
  Bags: Backpack,
  Stationery: BookOpen,
  Clothing: Shirt,
  Documents: FileText,
  Keys: KeyRound,
  Other: Package,
}

export function formatDate(d: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) {
  const date = d.length === 10 ? new Date(d + 'T12:00:00') : new Date(d)
  return date.toLocaleDateString('en-GB', opts)
}

export function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.round(diff / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} hr${h > 1 ? 's' : ''} ago`
  const d = Math.round(h / 24)
  if (d < 7) return `${d} day${d > 1 ? 's' : ''} ago`
  return formatDate(iso)
}

export function relativeDay(date: string) {
  const d = new Date(date + 'T12:00:00')
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  const diff = Math.round((today.getTime() - d.getTime()) / 86_400_000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff < 7) return `${diff} days ago`
  return formatDate(date)
}

export const ITEM_STATUS: Record<ItemStatus, { label: string; tone: string }> = {
  open: { label: 'Active', tone: 'bg-sage text-forest' },
  claimed: { label: 'Claim approved', tone: 'bg-orange/20 text-[#9a4d1c]' },
  returned: { label: 'Reunited', tone: 'bg-forest text-white' },
  recovered: { label: 'Recovered', tone: 'bg-forest text-white' },
  closed: { label: 'Closed', tone: 'bg-line text-ink/70' },
  removed: { label: 'Removed', tone: 'bg-red-100 text-red-800' },
}

export const CLAIM_STATUS: Record<ClaimStatus, { label: string; tone: string; step: number }> = {
  submitted: { label: 'Submitted', tone: 'bg-white border border-line text-ink', step: 0 },
  under_review: { label: 'Under Review', tone: 'bg-mint text-forest', step: 1 },
  info_required: { label: 'Additional Info Required', tone: 'bg-orange/25 text-[#8a4317]', step: 1 },
  approved: { label: 'Approved', tone: 'bg-forest text-white', step: 2 },
  rejected: { label: 'Rejected', tone: 'bg-red-100 text-red-800', step: 2 },
  returned: { label: 'Successfully Returned', tone: 'bg-ink text-paper', step: 3 },
}

export const AVATAR_TONE: Record<string, string> = {
  forest: 'bg-forest text-white',
  orange: 'bg-orange text-ink',
  mint: 'bg-mint text-forest',
  sage: 'bg-sage text-forest',
  ink: 'bg-ink text-paper',
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

/** Privacy-safe display name: "Aisha R." */
export function publicName(name: string) {
  const [f, l] = name.split(' ')
  return l ? `${f} ${l[0]}.` : f
}

/** Compress an uploaded image to a small JPEG data URL (fits in local storage). */
export function compressImage(file: File, max = 900, quality = 0.78): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = reject
    reader.onload = () => {
      const img = new Image()
      img.onerror = reject
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#F7F6F2'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}

export function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
