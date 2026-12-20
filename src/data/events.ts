import type {EventItem} from '../lib/sanity'

/**
 * Quick-add events, kept in code so a new gig is one entry here.
 *
 * Each one shows on the events page, the home page's upcoming list and gets its
 * own /events/<slug> page, the same as an event made in Sanity Studio.
 * If an event in Sanity has the same slug, the Sanity one wins, so you can
 * later add photos, a poster or a write-up in Studio without removing it here.
 *
 * Copy a block, change the details, keep dates as YYYY-MM-DD.
 * Events dated today or later show under "Upcoming events".
 */
export const LOCAL_EVENTS: EventItem[] = [
  {
    _id: 'local-kinselas-2026-12-27',
    title: 'Live painting at Kinselas',
    slug: 'kinselas-live-painting-2026',
    date: '2026-12-27',
    location: 'Kinselas',
    city: 'Sydney',
    country: 'Australia',
  },
  {
    _id: 'local-oxford-st-2026-12-18',
    title: 'Migumind exhibition + live painting night',
    slug: 'oxford-st-exhibition-2026',
    date: '2026-12-18',
    location: '83 Oxford St',
    city: 'Sydney',
    country: 'Australia',
  },
  {
    _id: 'local-paddington-chess-2026-12-09',
    title: '2 Moves Chess Club, Paddington',
    slug: '2-moves-chess-club-paddington',
    date: '2026-12-09',
    location: 'Captain Cook, Paddington',
    city: 'Sydney',
    country: 'Australia',
    logoStyle: 'board',
  },
  {
    _id: 'local-good-sounds-2026-12-06',
    title: 'GOOD SOUNDS by Audio-Technica',
    slug: 'good-sounds-audio-technica',
    date: '2026-12-06',
    time: '12–4pm',
    location: 'The Galeries',
    city: 'Sydney',
    country: 'Australia',
  },
  {
    _id: 'local-heaps-normal-2026-11-22',
    title: 'Heaps Normal Health Club',
    slug: 'heaps-normal-health-club',
    date: '2026-11-22',
    city: 'Sydney',
    country: 'Australia',
    collaborators: [{name: 'Gazal'}, {name: 'byjaye'}],
  },
]

/** Adds the quick-add events to a list from Sanity, skipping any slug Sanity already has. */
export function withLocalEvents(fromSanity: EventItem[], keep: (e: EventItem) => boolean = () => true): EventItem[] {
  const slugs = new Set(fromSanity.map((e) => e.slug))
  return [...fromSanity, ...LOCAL_EVENTS.filter((e) => !slugs.has(e.slug) && keep(e))]
}
