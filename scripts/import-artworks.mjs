#!/usr/bin/env node
// Imports the "Migumind Artworks" Google Sheet into Sanity as Artwork documents.
//
// Not run yet: it waits until the sheet has real pieces in it.
//
// 1. In the sheet, download each tab you filled in as CSV
//    (File > Download > Comma-separated values, once per tab).
// 2. Download the photos from the Artworks folder in Drive into one folder.
// 3. Make a Sanity API token with Editor rights (sanity.io/manage > API > Tokens).
// 4. Dry run first (shows what would change, writes nothing):
//      SANITY_WRITE_TOKEN=... node scripts/import-artworks.mjs \
//        --paintings Paintings.csv --paper "Sketches & paper.csv" --3d "3D works.csv" \
//        --images ~/Downloads/Artworks
// 5. Same command with --write to publish.
//
// Rules:
// - Title is the only required column. Rows whose title starts with EXAMPLE are skipped.
// - A row whose title matches a piece already in Sanity updates that piece (no copies).
//   Blank cells never wipe what's already there.
// - "Show on site" = No saves the piece as a draft in Studio, not on the site.
// - "Private notes" never leaves your computer.
import {createClient} from '@sanity/client'
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const arg = (name) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : undefined
}
const WRITE = args.includes('--write')
const TABS = [
  ['paintings', arg('paintings')],
  ['paper', arg('paper')],
  ['3d', arg('3d')],
].filter(([, file]) => file)
const IMAGES = arg('images')

if (TABS.length === 0) {
  console.error('Give at least one tab: --paintings, --paper or --3d, each with a CSV file.')
  process.exit(1)
}
const token = process.env.SANITY_WRITE_TOKEN
if (!token) {
  console.error('Set SANITY_WRITE_TOKEN (a Sanity token with Editor rights).')
  process.exit(1)
}

const client = createClient({projectId: 'qp5ck6q0', dataset: 'production', apiVersion: '2024-01-01', token, useCdn: false})

const STATUS = {
  available: 'available',
  sold: 'sold',
  'private collection': 'private',
  commissioned: 'commissioned',
  'not for sale': 'nfs',
}

// Small CSV reader: handles quotes, commas and line breaks inside cells.
function parseCsv(text) {
  const rows = []
  let row = [], cell = '', q = false
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++ }
      else if (c === '"') q = false
      else cell += c
    } else if (c === '"') q = true
    else if (c === ',') { row.push(cell); cell = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++
      row.push(cell); rows.push(row); row = []; cell = ''
    } else cell += c
  }
  if (cell || row.length) { row.push(cell); rows.push(row) }
  const [head, ...body] = rows
  const keys = head.map((h) => h.trim().toLowerCase())
  return body
    .filter((r) => r.some((v) => v.trim()))
    .map((r) => Object.fromEntries(keys.map((k, i) => [k, (r[i] ?? '').trim()])))
}

const slugify = (s) =>
  s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90)

const story = (text) => [
  {_type: 'block', _key: 'story', style: 'normal', markDefs: [], children: [{_type: 'span', _key: 's0', text, marks: []}]},
]

const existing = await client.fetch(`*[_type == "artwork"]{_id, title, "slug": slug.current, order}`)
const byTitle = new Map(existing.map((d) => [d.title.trim().toLowerCase(), d]))
let nextOrder = Math.max(0, ...existing.map((d) => d.order ?? 0)) + 10

let created = 0, updated = 0, skipped = 0
for (const [category, file] of TABS) {
  for (const row of parseCsv(fs.readFileSync(file, 'utf8'))) {
    const title = row['title']
    if (!title || /^example/i.test(title)) { skipped++; continue }

    const fields = {category}
    if (row['year']) fields.year = row['year']
    if (row['medium']) fields.medium = row['medium']
    if (row['dimensions']) fields.dimensions = row['dimensions']
    const price = Number(String(row['price (aud)'] ?? '').replace(/[^0-9.]/g, ''))
    if (row['price (aud)'] && Number.isFinite(price)) fields.price = price
    const status = STATUS[(row['status'] ?? '').toLowerCase()]
    if (status) fields.status = status
    if (row['story']) fields.description = story(row['story'])

    const imageName = row['image file']
    if (imageName && IMAGES) {
      const p = path.join(IMAGES, imageName)
      if (!fs.existsSync(p)) console.warn(`  ! ${title}: image "${imageName}" not found in ${IMAGES}`)
      else if (WRITE) {
        const asset = await client.assets.upload('image', fs.createReadStream(p), {filename: imageName})
        fields.image = {_type: 'image', asset: {_type: 'reference', _ref: asset._id}}
      } else fields.image = `(would upload ${imageName})`
    }

    const hidden = (row['show on site'] ?? '').toLowerCase() === 'no'
    const match = byTitle.get(title.toLowerCase())
    if (match) {
      console.log(`update  ${title}  [${category}]`)
      if (WRITE) await client.patch(match._id).set(fields).commit()
      updated++
    } else {
      const slug = slugify(title)
      const id = `${hidden ? 'drafts.' : ''}artwork-${slug}`
      console.log(`create  ${title}  [${category}]${hidden ? '  (draft, not on site)' : ''}`)
      if (WRITE)
        await client.createIfNotExists({
          _id: id,
          _type: 'artwork',
          title,
          slug: {_type: 'slug', current: slug},
          gridWidth: 4,
          order: nextOrder,
          ...fields,
        })
      nextOrder += 10
      created++
    }
  }
}

console.log(`\n${created} new, ${updated} updated, ${skipped} skipped.${WRITE ? '' : '  Dry run: nothing written. Add --write to publish.'}`)
