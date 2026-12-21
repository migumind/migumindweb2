// Street-level spots for the Sydney close-up map on the events page.
//
// The globe only needs a city, so most events just say "Sydney" and all land on
// one point. The close-up map needs the actual venue. This list places an event
// from its venue text, so nobody has to type coordinates.
//
// Order of who wins for a pin:
//   1. Coordinates set on the event in Sanity Studio (Map tab) — always win.
//   2. A venue below whose `match` words appear in the event's location or title.
//   3. Otherwise the event is left off the close-up map (it still shows on the globe).
//
// To add a venue: copy a line, give it a name, its [lat, lng], and a few lowercase
// words that will appear in the event's location text. Coordinates are to about
// 10 metres; right-click a spot in Google Maps to copy them.

export type Venue = {name: string; area: string; lat: number; lng: number; match: string[]}

export const SYDNEY_VENUES: Venue[] = [
  {name: 'Kinselas', area: 'Darlinghurst', lat: -33.881, lng: 151.2165, match: ['kinselas']},
  {name: '83 Oxford St', area: 'Darlinghurst', lat: -33.8789, lng: 151.2144, match: ['83 oxford st']},
  {name: 'Captain Cook Hotel', area: 'Paddington', lat: -33.8864, lng: 151.2191, match: ['captain cook']},
  {name: 'The Galeries', area: 'CBD', lat: -33.8726, lng: 151.2076, match: ['galeries']},
  {name: 'Chinatown Country Club', area: 'CBD', lat: -33.8722, lng: 151.2059, match: ['chinatown country club']},
  {name: 'Monarch Tattoo Studio', area: 'CBD', lat: -33.8699, lng: 151.2053, match: ['monarch tattoo', '207 clarence']},
  {name: 'Sydney Opera House', area: 'Bennelong Point', lat: -33.8568, lng: 151.2153, match: ['opera house']},
  {name: 'East Sydney Community and Arts Centre', area: 'Darlinghurst', lat: -33.8784, lng: 151.2162, match: ['east sydney community']},
  {name: 'Studios 301', area: 'Surry Hills', lat: -33.8814, lng: 151.2133, match: ['studios 301', 'studio 301']},
  {name: '39 Wellington St', area: 'Chippendale', lat: -33.8866, lng: 151.2016, match: ['39 wellington st']},
  {name: 'Heaps Normal Health Club', area: 'Marrickville', lat: -33.9054, lng: 151.1645, match: ['heaps normal']},
  {name: 'Sydney Park', area: 'St Peters', lat: -33.9098, lng: 151.1852, match: ['sydney park']},
  {name: 'Parramatta Lanes', area: 'Parramatta', lat: -33.8131, lng: 151.0058, match: ['parramatta lanes']},
]

/** Greater Sydney, west to Parramatta: anything outside this is left off the close-up map. */
const BOUNDS = {west: 150.85, south: -34.1, east: 151.35, north: -33.65}

export type Spot = {lat: number; lng: number; name: string; area?: string}

export function resolveSydneySpot(e: {
  title?: string
  location?: string
  coordinates?: {lat?: number; lng?: number}
}): Spot | undefined {
  const c = e.coordinates
  if (c && typeof c.lat === 'number' && typeof c.lng === 'number') {
    const inside = c.lng > BOUNDS.west && c.lng < BOUNDS.east && c.lat > BOUNDS.south && c.lat < BOUNDS.north
    return inside ? {lat: c.lat, lng: c.lng, name: e.location || e.title || 'Sydney'} : undefined
  }
  for (const text of [e.location, e.title]) {
    const t = (text ?? '').toLowerCase()
    if (!t) continue
    const v = SYDNEY_VENUES.find((v) => v.match.some((m) => t.includes(m)))
    if (v) return {lat: v.lat, lng: v.lng, name: v.name, area: v.area}
  }
  return undefined
}
