import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

const trade = z.enum([
  'construction-trades', 'contractor', 'electrical', 'fire-protection', 'gas', 'general', 'handyman', 'home-improvement', 'hvac', 'landscaping',
  'light-commercial', 'low-voltage', 'mold', 'plumbing', 'public-work', 'registered-installer', 'roofing', 'state-occupations', 'unknown',
])
const trades = z.array(trade).min(1)

const places = defineCollection({
  loader: glob({ base: './places', pattern: '**/index.md', generateId: ({ entry }) => entry.replace('/index.md', '') }),
  schema: ({ image }) => z.strictObject({
    place: z.string(),
    // Parishes, boroughs, census areas and independent cities use county too.
    kind: z.enum(['state', 'county', 'city', 'town', 'village']),
    county: z.string().nullable(),
    wikipedia: z.url({ hostname: /^en\.wikipedia\.org$/ }),
    wikimedia_search: z.url({ hostname: /^commons\.wikimedia\.org$/ }),
    status: z.enum(['confirmed', 'unconfirmed']),
    researched: z.date().nullable(),
    reviewed: z.boolean(),
    licensed_by: z.string().optional(),
    rules: z.array(z.strictObject({ trades, url: z.url(), note: z.string().optional() })),
    website: z.url().optional(),
    offices: z.array(z.strictObject({
      name: z.string(),
      topic: z.enum(['permits', 'licenses', 'portal']),
      url: z.url(),
      phone: z.string().regex(/^\d{3}-\d{3}-\d{4}$/).optional(),
      note: z.string().optional(),
    })).default([]),
    todo: z.array(z.string()),
    resources: z.array(z.strictObject({ name: z.string(), url: z.string(), description: z.string() })).default([]),
    photo: z.strictObject({ file: image(), alt: z.string(), author: z.string(), license: z.string(), license_url: z.url(), source_url: z.url() }).optional(),
  }).refine(place => !place.reviewed || place.researched, 'Research a place before you mark it reviewed'),
})

const sources = defineCollection({
  loader: glob({ base: './places', pattern: '**/sources/*.yaml', generateId: ({ entry }) => entry.replace('.yaml', '') }),
  schema: z.strictObject({
    id: z.string(),
    name: z.string(),
    records: z.enum(['licenses', 'permits']).default('licenses'),
    trades,
    url: z.url(),
    parent_url: z.url().optional(),
    format: z.enum(['api', 'csv', 'dashboard', 'document', 'pdf', 'portal', 'web-page']),
    schedule: z.enum(['weekly', 'monthly', 'manual']),
    access: z.enum(['unchecked', 'allowed', 'blocked']),
    checked: z.enum(['opened', 'seen', 'unverified']),
    notes: z.string().optional(),
    enabled: z.boolean(),
  }).refine(source => !source.enabled || (source.access === 'allowed' && source.checked === 'opened'), 'Open the source and confirm access before you enable it'),
})

const guides = defineCollection({
  loader: glob({ base: './guides', pattern: '*.md' }),
  schema: z.strictObject({ title: z.string(), description: z.string(), updated: z.date() }),
})

export const collections = { guides, places, sources }
