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
/** Turns plain paragraphs into the rich-text shape the event page expects. */
const text = (...paras: string[]) =>
  paras.map((t, i) => ({
    _type: 'block',
    _key: `p${i}`,
    style: 'normal',
    markDefs: [],
    children: [{_type: 'span', _key: `s${i}`, text: t, marks: []}],
  }))

export const LOCAL_EVENTS: EventItem[] = [
  {
    _id: 'local-kinselas-2026-12-27',
    title: 'Sugar&Spice x Mirror Ball Jammie: Year-end Party Special',
    slug: 'kinselas-live-painting-2026',
    date: '2026-12-27',
    time: '6pm – late',
    location: 'Kinselas Middle Bar, 383 Bourke St, Darlinghurst',
    city: 'Sydney',
    country: 'Australia',
    collaborators: [{name: 'Mirror Ball Jammie', instagram: 'mbj.battle_in_a_club'}],
    description: text(
      'A year-end dance battle and party with live painting by Migu.',
      'Also T4 knitting by Yu-P and a best dress award with a T4 beanie prize. Every ticket includes a first drink.',
    ),
  },
  {
    _id: 'local-knots-x-migu-2026-12-18',
    title: 'KNOTS x MIGU: xhibit_4',
    slug: 'knots-x-migu-xhibit-4',
    date: '2026-12-18',
    location: '83 Oxford St',
    city: 'Sydney',
    country: 'Australia',
    collaborators: [{name: 'knots.raw'}],
    description: text(
      'Opening day 18 December: live paint and sip, live art, live music and interactive sculptures. The exhibition runs 18 to 23 December.',
      'With Reddy Artz, akimboatelier, Celly, Migu, Jett Stanton, Wasei, Dom Willkom, Dodge Pangburn and more.',
    ),
    localImages: [
      {src: '/events/knots-x-migu-xhibit-4/xhibit-4-01.jpg', width: 1600, height: 1067},
      {src: '/events/knots-x-migu-xhibit-4/xhibit-4-02.jpg', width: 1200, height: 1600},
      {src: '/events/knots-x-migu-xhibit-4/xhibit-4-03.jpg', width: 1600, height: 1200},
      {src: '/events/knots-x-migu-xhibit-4/xhibit-4-04.jpg', width: 1600, height: 1200},
      {src: '/events/knots-x-migu-xhibit-4/xhibit-4-05.jpg', width: 1600, height: 1200},
      {src: '/events/knots-x-migu-xhibit-4/xhibit-4-06.jpg', width: 1200, height: 1600},
      {src: '/events/knots-x-migu-xhibit-4/xhibit-4-07.jpg', width: 1600, height: 1200},
      {src: '/events/knots-x-migu-xhibit-4/xhibit-4-08.jpg', width: 1200, height: 1600},
    ],
    finalArt: {src: '/events/knots-x-migu-xhibit-4/xhibit-4-final-art.jpg', width: 1450, height: 1172},
    thanks: [
      {name: 'Knots', instagram: 'knots.raw'},
      {name: 'Reddy Artz'},
      {name: 'akimboatelier'},
      {name: 'Celly'},
      {name: 'Jett Stanton'},
      {name: 'Wasei'},
      {name: 'Dom Willkom'},
      {name: 'Dodge Pangburn'},
      {name: 'Everyone who came through and painted'},
    ],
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
    collaborators: [{name: 'Audio-Technica'}, {name: 'Kurt Lam'}, {name: 'Wake and Brew'}],
    description: text(
      'A pop-up by Audio-Technica with live art by Migu, live beats and ambient music by Kurt Lam, and tea and coffee by Wake and Brew.',
      'Limited edition audio-themed screen prints on the day. Poster and illustration by Migu.',
    ),
  },
  {
    _id: 'local-illustation-v1-2026-11-28',
    title: 'Illustation v1: Osoi Brunswick',
    slug: 'illustation-v1-osoi-brunswick',
    date: '2026-11-28',
    time: '10am–4pm',
    location: 'Osoi Brunswick, Unit 3/219 Albion St',
    city: 'Melbourne',
    country: 'Australia',
    description: text(
      'Art stalls, music and coffee, with beats by silentjay and chino. Poster by Migu.',
      'Lineup: blinkerfluid, 1sun.one1, kosala, migu, rookie, tyron tran, byne, spiff, max towers and more.',
    ),
  },
  {
    _id: 'local-heaps-normal-2026-11-22',
    title: 'Heaps Normal Health Club',
    slug: 'heaps-normal-health-club',
    date: '2026-11-22',
    location: 'Heaps Normal Health Club, Marrickville',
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
