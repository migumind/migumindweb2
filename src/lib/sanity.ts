import {sanityClient} from 'sanity:client'
import {LOCAL_EVENTS, withLocalEvents} from '../data/events'

// Labels for every "Kind of work" value in Sanity. The Artworks page groups
// these into sections; see lib/artwork-kinds.ts.
export const CATS: [string, string][] = [
  ['all', 'All'],
  ['paintings', 'Paintings'],
  ['paper', 'Sketches & works on paper'],
  ['3d', '3D works'],
  ['drawings', 'Drawings'],
  ['prints', 'Prints'],
  ['commissions', 'Commissions'],
  ['live', 'Live work'],
  ['other', 'Other'],
]

export const STATUS: Record<string, string> = {
  available: 'Available',
  sold: 'Sold',
  private: 'Private collection',
  commissioned: 'Commissioned',
  nfs: 'Not for sale',
}

export type Artwork = {
  _id: string
  title: string
  slug: string
  year?: string
  medium?: string
  dimensions?: string
  status?: string
  /** AUD. Only shown while status is 'available'. */
  price?: number
  category: string
  gridWidth?: number
  image?: {asset?: {_ref?: string}}
  description?: any[]
  exhibition?: {title: string; slug: string; number?: string; accent?: string}
  studioEntries?: {title: string; slug: string}[]
}

const ARTWORK_FIELDS = `
  _id, title, year, medium, dimensions, status, price, category, gridWidth, image, description,
  "slug": slug.current,
  "exhibition": exhibition->{title, number, accent, "slug": slug.current},
  "studioEntries": studioEntries[]->{title, "slug": slug.current}
`

export const getArtworks = () =>
  sanityClient.fetch<Artwork[]>(
    `*[_type == "artwork" && defined(slug.current)]|order(order asc, title asc){${ARTWORK_FIELDS}}`,
  )

export type Exhibition = {
  _id: string
  title: string
  slug: string
  number?: string
  accent?: string
  bandText?: 'dark' | 'light'
  year?: string
  dates?: string
  location?: string
  collaborators?: string
  statement?: any[]
  heroImage?: {asset?: {_ref?: string}}
  heroVideo?: {asset?: {url?: string; mimeType?: string}}
  installationImages?: {asset?: {_ref?: string}}[]
  videos?: {_key?: string; url?: string; mimeType?: string}[]
  note?: any[]
}

const EXHIBITION_FIELDS = `
  _id, title, number, accent, bandText, year, dates, location, collaborators,
  statement, heroImage, heroVideo{asset->{url, mimeType}}, "installationImages": installationImages[defined(asset)],
  videos[defined(asset)]{_key, "url": asset->url, "mimeType": asset->mimeType}, note,
  "slug": slug.current
`

export const getExhibitions = () =>
  sanityClient.fetch<Exhibition[]>(
    `*[_type == "exhibition" && defined(slug.current)]|order(order asc, number asc, title asc){${EXHIBITION_FIELDS}}`,
  )

export const getArtworksByExhibition = (exhibitionId: string) =>
  sanityClient.fetch<Artwork[]>(
    `*[_type == "artwork" && exhibition._ref == $exhibitionId && defined(slug.current)]|order(order asc, title asc){${ARTWORK_FIELDS}}`,
    {exhibitionId},
  )

export type StudioEntry = {
  _id: string
  title: string
  slug: string
  date?: string
  category?: string
  materials?: string
  description?: any[]
  image?: {asset?: {_ref?: string}}
  relatedArtwork?: {title: string; slug: string}
}

const STUDIO_FIELDS = `
  _id, title, date, category, materials, description, image,
  "slug": slug.current,
  "relatedArtwork": *[_type == "artwork" && references(^._id)][0]{title, "slug": slug.current}
`

export const getStudioEntries = () =>
  sanityClient.fetch<StudioEntry[]>(
    `*[_type == "studioEntry" && defined(slug.current)]|order(date desc, title asc){${STUDIO_FIELDS}}`,
  )

export type Sketchbook = {
  _id: string
  title?: string
  date?: string
  sheets?: {_key: string; caption?: string; asset?: {_ref?: string}}[]
}

export const getSketchbooks = () =>
  sanityClient.fetch<Sketchbook[]>(
    `*[_type == "sketchbook"]|order(date desc){_id, title, date, "sheets": sheets[defined(asset)]{_key, caption, asset}}`,
  )

/** ISO date -> "12 MAR 2026", matching the uppercase mono captions in the design. */
export function formatDate(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d
    .toLocaleDateString('en-AU', {day: '2-digit', month: 'short', year: 'numeric'})
    .toUpperCase()
}

export type HeroSlide = {
  _key?: string
  image?: {asset?: {_ref?: string}}
  video?: {asset?: {url?: string; mimeType?: string}}
  alt?: string
  caption?: string
}

export type HomePage = {
  track?: {asset?: {url?: string; mimeType?: string; originalFilename?: string}}
  trackTitle?: string
  tracks?: {title?: string; url?: string; originalFilename?: string}[]
  introVideo?: {asset?: {url?: string; mimeType?: string}}
  introPoster?: {asset?: {_ref?: string}}
  heroSlides?: HeroSlide[]
  statementHeading?: string
  statement?: any[]
}

export const getHomePage = () =>
  sanityClient.fetch<HomePage | null>(
    `*[_type == "homePage"][0]{
      track{asset->{url, mimeType, originalFilename}}, trackTitle,
      tracks[defined(file.asset)]{title, "url": file.asset->url, "originalFilename": file.asset->originalFilename},
      introVideo{asset->{url, mimeType}}, introPoster,
      heroSlides[defined(image.asset)]{_key, image, video{asset->{url, mimeType}}, alt, caption},
      statementHeading, statement
    }`,
  )

export type EventItem = {
  _id: string
  title: string
  slug: string
  date?: string
  time?: string
  link?: string
  collaborators?: {name?: string; instagram?: string}[]
  poster?: {asset?: {_ref?: string}}
  posterByMigu?: boolean
  location?: string
  city?: string
  country?: string
  coordinates?: {lat?: number; lng?: number}
  logoStyle?: string
  description?: any[]
  images?: {_key?: string; asset?: {_ref?: string}}[]
  videos?: {_key?: string; url?: string; mimeType?: string}[]
  /** Photos kept in the repo under public/ (quick-add events), shown with any Sanity photos. */
  localImages?: {src: string; width: number; height: number}[]
  /** One picture of the finished piece, shown big under the event details. */
  finalArt?: {src?: string; width?: number; height?: number; caption?: string; asset?: {_ref?: string}}
  /** People and places to thank, shown at the end of the event page. */
  thanks?: {name: string; instagram?: string}[]
}

export const getEvents = () =>
  sanityClient
    .fetch<EventItem[]>(
      `*[_type == "event" && defined(slug.current)]|order(order asc, date desc){
      _id, title, date, time, link, collaborators[]{name, instagram}, location, city, country, coordinates, logoStyle, description,
      poster, posterByMigu,
      images[defined(asset)]{_key, asset},
      videos[defined(asset)]{_key, "url": asset->url, "mimeType": asset->mimeType},
      finalArt{asset, caption}, thanks[]{name, instagram},
      "slug": slug.current
    }`,
    )
    .then((fromSanity) => {
      // Slot each quick-add event in by date, keeping Sanity's own order around it.
      const list = [...fromSanity]
      const sanitySlugs = new Set(fromSanity.map((e) => e.slug))
      for (const e of LOCAL_EVENTS) {
        if (sanitySlugs.has(e.slug)) continue
        const at = list.findIndex((x) => x.date && e.date && x.date < e.date)
        if (at === -1) list.push(e)
        else list.splice(at, 0, e)
      }
      return list
    })

/** Today's date in Sydney, as YYYY-MM-DD (what Sanity date fields hold). */
export const sydneyToday = () => new Intl.DateTimeFormat('en-CA', {timeZone: 'Australia/Sydney'}).format(new Date())

/** Events dated today or later, soonest first. The site rebuilds daily, so past ones drop off. */
export const getUpcomingEvents = () =>
  sanityClient.fetch<EventItem[]>(
    `*[_type == "event" && defined(slug.current) && date >= $today]|order(date asc){
      _id, title, date, time, link, collaborators[]{name, instagram}, location, city, country, coordinates, logoStyle,
      poster, posterByMigu,
      "slug": slug.current
    }`,
    {today: sydneyToday()},
  )
    .then((fromSanity) => {
      const today = sydneyToday()
      return withLocalEvents(fromSanity, (e) => !!e.date && e.date >= today).sort((a, b) =>
        (a.date ?? '').localeCompare(b.date ?? ''),
      )
    })

export type Sticker = {_key?: string; asset?: {_ref?: string}; size?: number}

export type EventsPage = {globeStyle?: string; globePalette?: string}

export const getEventsPage = () =>
  sanityClient.fetch<EventsPage | null>(`*[_id == "stickerSheet"][0]{globeStyle, globePalette}`)

export const getStickers = () =>
  sanityClient.fetch<Sticker[] | null>(`*[_id == "stickerSheet"][0].stickers[defined(asset)]{_key, asset, size}`)

export type DesignProject = {
  _id: string
  title: string
  slug: string
  client?: string
  category?: string
  year?: string
  image?: {asset?: {_ref?: string}}
  description?: any[]
  gallery?: {_key?: string; asset?: {_ref?: string}}[]
  link?: string
}

export const getDesignProjects = () =>
  sanityClient.fetch<DesignProject[]>(
    `*[_type == "designProject" && defined(slug.current)]|order(coalesce(order, 9999) asc, year desc, title asc){
      _id, title, client, category, year, image, description, link,
      "gallery": gallery[defined(asset)]{_key, asset},
      "slug": slug.current
    }`,
  )

export type CommunityDrawing = {_id: string; _createdAt: string; drawing: string; name?: string; received: string; from?: string}

/** Drawings from the contact page's pixel pad, featured in the community gallery. Newest first. */
export const getCommunityDrawings = () =>
  sanityClient.fetch<CommunityDrawing[]>(
    `*[_type == "communityDrawing" && defined(drawing) && !(_id in path("drafts.**"))]|order(received desc, _createdAt desc){
      _id, _createdAt, drawing, name, received, from
    }`,
  )
