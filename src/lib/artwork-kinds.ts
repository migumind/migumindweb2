// The kinds of work on the Artworks page. Each kind is its own section, in
// this order. A section with no pieces is left off the page (that's how
// 3D works stays hidden until the first 3D piece is published).
//
// `categories` are the Sanity "Kind of work" values that belong to the
// section. Older values (drawings, prints, ...) are folded in so pieces
// published before the kinds existed still show up somewhere sensible.
import type {Artwork} from './sanity'

export type ArtworkKind = {
  key: string
  /** Used for the section's #anchor: migumind.com/artworks#paintings */
  anchor: string
  label: string
  /** Short label for the filter buttons. */
  short: string
  categories: string[]
}

export const KINDS: ArtworkKind[] = [
  {key: 'paintings', anchor: 'paintings', label: 'Paintings', short: 'Paintings', categories: ['paintings']},
  {
    key: 'paper',
    anchor: 'works-on-paper',
    label: 'Sketches & works on paper',
    short: 'Sketches & paper',
    categories: ['paper', 'drawings', 'prints'],
  },
  {key: '3d', anchor: '3d', label: '3D works', short: '3D', categories: ['3d']},
  // Catch-all for older categories with no section of their own.
  {key: 'other', anchor: 'other-work', label: 'Other work', short: 'Other', categories: []},
]

export function kindOf(category?: string): ArtworkKind {
  return KINDS.find((k) => category && k.categories.includes(category)) ?? KINDS[KINDS.length - 1]
}

/** Sections in page order, each with its pieces. Empty sections are dropped. */
export function groupByKind(artworks: Artwork[]) {
  return KINDS.map((kind) => ({kind, works: artworks.filter((a) => kindOf(a.category).key === kind.key)})).filter(
    (g) => g.works.length > 0,
  )
}

/** "A$450" while a piece is available and has a price, otherwise empty. */
export function priceLabel(a: Pick<Artwork, 'price' | 'status'>): string {
  if (a.status !== 'available' || typeof a.price !== 'number') return ''
  return `A$${a.price.toLocaleString('en-AU')}`
}
