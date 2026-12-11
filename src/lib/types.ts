export type Role = 'student' | 'admin'
export type ReportType = 'lost' | 'found'

export const CATEGORIES = [
  'Electronics',
  'Accessories',
  'Bags',
  'Stationery',
  'Clothing',
  'Documents',
  'Keys',
  'Other',
] as const
export type Category = (typeof CATEGORIES)[number]

/**
 * open       – listing is live and searchable
 * claimed    – a found item has an approved claim, awaiting hand-over
 * returned   – found item handed back to its owner
 * recovered  – lost item marked as recovered by its owner
 * closed     – closed by reporter without recovery
 * removed    – removed by an administrator (hidden publicly)
 */
export type ItemStatus = 'open' | 'claimed' | 'returned' | 'recovered' | 'closed' | 'removed'

export type ClaimStatus =
  | 'submitted'
  | 'under_review'
  | 'info_required'
  | 'approved'
  | 'rejected'
  | 'returned'

export type NotificationType =
  | 'match'
  | 'claim_new'
  | 'claim_update'
  | 'claim_approved'
  | 'claim_rejected'
  | 'info_required'
  | 'reunited'
  | 'system'

export interface User {
  id: string
  name: string
  email: string
  role: Role
  department: string
  year?: string
  /** Private — never shown on public listings */
  phone: string
  avatar: string // initials colour key
  status: 'active' | 'suspended'
  joinedAt: string
  persona?: string
}

export interface CampusLocation {
  id: string
  name: string
  description: string
  active: boolean
}

export interface Item {
  id: string
  ref: string // catalogue number e.g. FND-0412
  type: ReportType
  title: string
  category: Category
  description: string
  image?: string
  location: string
  area: string
  date: string // yyyy-mm-dd
  time: string // hh:mm or ''
  /** Private identifying details. Only reporter & admins can see. */
  privateDetails: string
  reporterId: string
  status: ItemStatus
  createdAt: string
  updatedAt: string
  flagged?: boolean
  flagReason?: string
}

export interface ClaimEvent {
  status: ClaimStatus
  at: string
  note?: string
  by?: string
}

export interface Claim {
  id: string
  itemId: string
  claimantId: string
  /** Private ownership evidence */
  evidence: string
  answers: { q: string; a: string }[]
  extraInfo?: string
  infoRequest?: string
  linkedLostId?: string
  status: ClaimStatus
  escalated?: boolean
  createdAt: string
  updatedAt: string
  history: ClaimEvent[]
}

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  body: string
  link?: string
  read: boolean
  createdAt: string
}

export interface DB {
  version: number
  users: User[]
  items: Item[]
  claims: Claim[]
  notifications: Notification[]
  locations: CampusLocation[]
}
