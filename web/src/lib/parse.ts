import { CATEGORIES, EVIDENCE, RELATION_TYPES, type Category, type Dataset, type EvidenceCode, type Relation, type RelationCode } from './model.ts'

const rows = (text: string) => text.split(/\r?\n/).filter(l => l.trim() && !l.startsWith('#')).map(l => l.split('|'))
const num = (s: string) => (s ? Number(s) : null)

export function parseDataset(entitiesText: string, relationsText: string, sourcesText: string): Dataset {
  const errors: string[] = []
  const slugs = new Set<string>()
  const entities = rows(entitiesText).map(f => {
    if (f.length !== 8) errors.push(`entity row needs 8 fields: ${f[0]}`)
    const [slug, name, category, start, end, region, tags, description] = f
    if (slugs.has(slug)) errors.push(`duplicate slug ${slug}`)
    if (!(category in CATEGORIES)) errors.push(`bad category ${category} on ${slug}`)
    slugs.add(slug)
    return { slug, name, category: category as Category, start: num(start), end: num(end), region, tags: tags.split(',').filter(Boolean), description }
  })
  const sources = rows(sourcesText).map(([id, title, author, year, type, publisher, notes]) =>
    ({ id, title, author, year: Number(year), type, publisher, notes }))
  const sourceIds = new Set(sources.map(s => s.id))
  const seen = new Set<string>()
  const relations: Relation[] = []
  for (const f of rows(relationsText)) {
    const [from, type, to, evidence, refs, description] = f
    if (f.length !== 6) errors.push(`relation row needs 6 fields: ${f.join('|')}`)
    if (!(type in RELATION_TYPES)) errors.push(`bad type ${type}: ${from}`)
    if (!(evidence in EVIDENCE)) errors.push(`bad evidence ${evidence}: ${from}`)
    const ids = (refs ?? '').split(',').filter(Boolean)
    for (const id of ids) if (!sourceIds.has(id)) errors.push(`unknown source ${id}`)
    for (const source of from.split(','))
      for (const target of (to ?? '').split(',')) {
        for (const s of [source, target]) if (!slugs.has(s)) errors.push(`unknown slug ${s} in ${from}|${type}|${to}`)
        const id = `${source}--${type}--${target}`
        if (source === target || seen.has(id)) continue
        seen.add(id)
        relations.push({ id, source, target, type: type as RelationCode, evidence: evidence as EvidenceCode, sources: ids, description, status: 'unreviewed' })
      }
  }
  if (errors.length) throw new Error(`Dataset errors (${errors.length}):\n${[...new Set(errors)].join('\n')}`)
  return { entities, relations, sources }
}
