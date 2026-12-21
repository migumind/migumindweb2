import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'artwork',
  title: 'Artwork',
  type: 'document',
  fields: [
    defineField({name: 'title', type: 'string', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (r) => r.required(),
    }),
    defineField({name: 'year', type: 'string'}),
    defineField({
      name: 'medium',
      type: 'string',
      description: 'Shown uppercase, e.g. ACRYLIC / OIL / CANVAS',
    }),
    defineField({
      name: 'dimensions',
      type: 'string',
      description: 'Width x height in cm, e.g. 100 x 50 cm. For 3D works add depth: 30 x 40 x 20 cm.',
    }),
    defineField({
      name: 'description',
      type: 'array',
      of: [{type: 'block'}],
      title: 'Story',
      description: 'A line or two about the piece. Shown on the artwork page, under the image.',
    }),
    defineField({
      name: 'status',
      type: 'string',
      options: {
        list: [
          {title: 'Available', value: 'available'},
          {title: 'Sold', value: 'sold'},
          {title: 'Private collection', value: 'private'},
          {title: 'Commissioned', value: 'commissioned'},
          {title: 'Not for sale', value: 'nfs'},
        ],
      },
      initialValue: 'available',
    }),
    defineField({
      name: 'price',
      title: 'Price (AUD)',
      type: 'number',
      description: 'Numbers only, e.g. 450. Shown only while the piece is Available. Leave empty for "price on enquiry".',
      validation: (r) => r.min(0),
    }),
    defineField({
      name: 'category',
      title: 'Kind of work',
      type: 'string',
      description:
        'Paintings, Sketches & works on paper, or 3D works. Each has its own section on the Artworks page. The older choices below stay for pieces already filed under them.',
      options: {
        list: [
          {title: 'Paintings', value: 'paintings'},
          {title: 'Sketches & works on paper', value: 'paper'},
          {title: '3D works', value: '3d'},
          {title: 'Drawings (older, shows with works on paper)', value: 'drawings'},
          {title: 'Prints (older, shows with works on paper)', value: 'prints'},
          {title: 'Commissions (older)', value: 'commissions'},
          {title: 'Live work (older)', value: 'live'},
          {title: 'Other (older)', value: 'other'},
        ],
      },
      validation: (r) => r.required(),
    }),
    defineField({name: 'image', type: 'image', options: {hotspot: true}}),
    defineField({
      name: 'gridWidth',
      title: 'Grid width',
      type: 'number',
      description: 'How many columns the card spans in the archive grid.',
      options: {
        list: [
          {title: 'Narrow (4)', value: 4},
          {title: 'Medium (6)', value: 6},
          {title: 'Wide (8)', value: 8},
        ],
      },
      initialValue: 4,
    }),
    defineField({name: 'exhibition', type: 'reference', to: [{type: 'exhibition'}]}),
    defineField({
      name: 'studioEntries',
      title: 'Related studio entries',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'studioEntry'}]}],
    }),
    defineField({
      name: 'order',
      type: 'number',
      description: 'Lower numbers appear first in the archive.',
    }),
  ],
  orderings: [
    {title: 'Archive order', name: 'order', by: [{field: 'order', direction: 'asc'}]},
  ],
  preview: {select: {title: 'title', subtitle: 'medium', media: 'image'}},
})
