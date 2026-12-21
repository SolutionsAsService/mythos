import { CATEGORIES, EVIDENCE, RELATION_TYPES, type Dataset } from './model.ts'

const isText = (v: unknown, max = 2000): v is string => typeof v === 'string' && v.length <= max
const isSlug = (v: unknown): v is string => isText(v, 80) && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)
const isYear = (v: unknown) => v === null || Number.isInteger(v)

/** Checks an imported file field by field. `existing` lists slugs that links may also point to. */
export function validateImport(input: unknown, existing: Set<string> = new Set()): Dataset {
  const d = input as Partial<Dataset>
  if (!d || typeof d !== 'object') throw new Error('not a dataset object')
  const { entities = [], relations = [], sources = [] } = d
  if (![entities, relations, sources].every(Array.isArray)) throw new Error('entities, relations and sources must be lists')
  for (const e of entities)
    if (!isSlug(e.slug) || !isText(e.name, 200) || !(e.category in CATEGORIES) || !isText(e.description) || !isYear(e.start) || !isYear(e.end) || !isText(e.region, 200) || !Array.isArray(e.tags) || !e.tags.every(t => isText(t, 60)))
      throw new Error(`bad entry ${String(e.slug)}`)
  const slugs = new Set([...existing, ...entities.map(e => e.slug)])
  for (const s of sources)
    if (!isText(s.id, 80) || !isText(s.title, 300) || !isText(s.author, 300)) throw new Error(`bad source ${String(s.id)}`)
  for (const r of relations)
    if (!isText(r.id, 200) || !slugs.has(r.source) || !slugs.has(r.target) || r.source === r.target || !(r.type in RELATION_TYPES) || !(r.evidence in EVIDENCE) || !isText(r.description) || !Array.isArray(r.sources) || !r.sources.every(x => isText(x, 80)))
      throw new Error(`bad link ${String(r.id)}`)
  return { entities, relations, sources }
}
