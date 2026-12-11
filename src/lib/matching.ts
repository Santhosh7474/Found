import type { Item } from './types'

/**
 * FOUND local matching engine.
 * Scores the similarity between a lost and a found report using
 * name tokens, category, description keywords, campus location and date proximity.
 * A score indicates similarity only — never confirmed ownership.
 */

const STOP = new Set(
  'a an the and or of in on at to for with my i it is was this that from near by left found lost some very small big has have had inside one two three item its into after before around'.split(
    ' ',
  ),
)

const SYNONYMS: Record<string, string> = {
  headphone: 'headphones',
  headset: 'headphones',
  headsets: 'headphones',
  earphones: 'earbuds',
  earphone: 'earbuds',
  airpods: 'earbuds',
  earbud: 'earbuds',
  bag: 'backpack',
  rucksack: 'backpack',
  backpacks: 'backpack',
  bottle: 'bottle',
  flask: 'bottle',
  tumbler: 'bottle',
  key: 'keys',
  keychain: 'keys',
  keyring: 'keys',
  purse: 'wallet',
  billfold: 'wallet',
  id: 'idcard',
  card: 'idcard',
  lanyard: 'idcard',
  notebooks: 'notebook',
  diary: 'notebook',
  journal: 'notebook',
  jacket: 'hoodie',
  sweatshirt: 'hoodie',
  sweater: 'hoodie',
  spectacles: 'glasses',
  sunglasses: 'glasses',
  shades: 'glasses',
  phone: 'phone',
  mobile: 'phone',
  smartphone: 'phone',
  laptop: 'laptop',
  notebookpc: 'laptop',
  charger: 'charger',
  adapter: 'charger',
  wristwatch: 'watch',
  grey: 'gray',
  colour: 'color',
  wireless: 'wireless',
  bluetooth: 'wireless',
}

export function tokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => SYNONYMS[t] ?? (t.endsWith('s') && t.length > 4 ? (SYNONYMS[t.slice(0, -1)] ?? t.slice(0, -1)) : t))
}

function jaccard(a: string[], b: string[]) {
  const A = new Set(a)
  const B = new Set(b)
  if (!A.size || !B.size) return 0
  let inter = 0
  A.forEach((x) => B.has(x) && inter++)
  return inter / (A.size + B.size - inter)
}

function overlap(a: string[], b: string[]) {
  const A = new Set(a)
  const B = new Set(b)
  if (!A.size || !B.size) return 0
  let inter = 0
  A.forEach((x) => B.has(x) && inter++)
  return inter / Math.min(A.size, B.size)
}

export interface MatchResult {
  item: Item
  score: number // 0..1
  reasons: string[]
}

export function scorePair(a: Item, b: Item): MatchResult {
  const reasons: string[] = []
  const nameScore = Math.max(jaccard(tokens(a.title), tokens(b.title)), overlap(tokens(a.title), tokens(b.title)) * 0.85)
  if (nameScore > 0.3) reasons.push('Similar item name')

  const catScore = a.category === b.category ? 1 : 0
  if (catScore) reasons.push(`Same category · ${a.category}`)

  const descScore = overlap(tokens(`${a.title} ${a.description}`), tokens(`${b.title} ${b.description}`))
  if (descScore > 0.25) reasons.push('Shared description keywords')

  const locScore = a.location === b.location ? 1 : 0
  if (locScore) reasons.push(`Same area · ${a.location}`)

  const days = Math.abs(new Date(a.date).getTime() - new Date(b.date).getTime()) / 86_400_000
  const dateScore = days <= 1 ? 1 : days <= 3 ? 0.7 : days <= 7 ? 0.4 : days <= 14 ? 0.15 : 0
  if (dateScore >= 0.7) reasons.push(days < 1 ? 'Reported the same day' : 'Reported within days')

  // Found must not predate lost by more than a day (you can't find something before it's lost)
  const lost = a.type === 'lost' ? a : b
  const found = a.type === 'found' ? a : b
  const order = new Date(found.date).getTime() + 86_400_000 >= new Date(lost.date).getTime() ? 1 : 0.6

  const score = (nameScore * 0.34 + catScore * 0.22 + descScore * 0.2 + locScore * 0.12 + dateScore * 0.12) * order
  return { item: b, score: Math.min(1, score), reasons }
}

export const MATCH_THRESHOLD = 0.42

/** Find potential matches of the opposite type for an item. */
export function findMatches(target: Item, all: Item[], limit = 4): MatchResult[] {
  return all
    .filter((o) => o.id !== target.id && o.type !== target.type && o.status === 'open' && !o.flagged)
    .map((o) => scorePair(target, o))
    .filter((r) => r.score >= MATCH_THRESHOLD)
    .sort((x, y) => y.score - x.score)
    .slice(0, limit)
}

export function similarityLabel(score: number) {
  if (score >= 0.72) return 'Strong similarity'
  if (score >= 0.55) return 'Good similarity'
  return 'Possible similarity'
}
