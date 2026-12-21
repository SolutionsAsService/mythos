import { EVIDENCE, type Entity, type Relation } from './model.ts'

export interface Index {
  bySlug: Map<string, Entity>
  links: Map<string, Relation[]>
}
export function buildIndex(entities: Entity[], relations: Relation[]): Index {
  const bySlug = new Map(entities.map(e => [e.slug, e]))
  const links = new Map<string, Relation[]>(entities.map(e => [e.slug, []]))
  for (const r of relations) {
    if (r.status === 'rejected' || !bySlug.has(r.source) || !bySlug.has(r.target)) continue
    links.get(r.source)!.push(r)
    links.get(r.target)!.push(r)
  }
  return { bySlug, links }
}
export const other = (r: Relation, slug: string) => (r.source === slug ? r.target : r.source)

/** Slugs within `depth` steps of the seeds, following relations accepted by `allow`. */
export function neighbourhood(index: Index, seeds: string[], depth: number, allow: (r: Relation) => boolean = () => true) {
  const found = new Set(seeds.filter(s => index.bySlug.has(s)))
  let frontier = [...found]
  for (let d = 0; d < depth && frontier.length; d++) {
    const next: string[] = []
    for (const slug of frontier)
      for (const r of index.links.get(slug) ?? []) {
        const n = other(r, slug)
        if (!allow(r) || found.has(n)) continue
        found.add(n)
        next.push(n)
      }
    frontier = next
  }
  return found
}

export interface Step { from: string; to: string; relation: Relation }

/** Fewest-step path, breaking ties toward better evidence. Speculative links are skipped unless asked for. */
export function shortestPath(index: Index, start: string, goal: string, includeSpeculative = false): Step[] | null {
  if (!index.bySlug.has(start) || !index.bySlug.has(goal)) return null
  const cost = new Map([[start, 0]])
  const prev = new Map<string, Step>()
  const open = new Set([start])
  while (open.size) {
    let current = ''
    let best = Infinity
    for (const s of open) if (cost.get(s)! < best) { best = cost.get(s)!; current = s }
    open.delete(current)
    if (current === goal) break
    for (const r of index.links.get(current) ?? []) {
      if (!includeSpeculative && (r.type === 'sc' || r.evidence === 'x')) continue
      const n = other(r, current)
      // Each step costs 1; the small evidence penalty only separates equal-length routes.
      const c = best + 1 + (1 - EVIDENCE[r.evidence].score) / 50
      if (c < (cost.get(n) ?? Infinity)) {
        cost.set(n, c)
        prev.set(n, { from: current, to: n, relation: r })
        open.add(n)
      }
    }
  }
  if (start === goal) return []
  if (!prev.has(goal)) return null
  const path: Step[] = []
  for (let at = goal; at !== start; at = prev.get(at)!.from) path.unshift(prev.get(at)!)
  return path
}

export const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

export function search(entities: Entity[], index: Index, query: string, limit = 50) {
  const q = fold(query.trim())
  if (!q) return []
  const scored: [number, Entity][] = []
  for (const e of entities) {
    const name = fold(e.name)
    let score = 0
    if (name === q) score = 100
    else if (name.startsWith(q)) score = 80
    else if (name.includes(q)) score = 60
    else if (e.tags.some(t => fold(t) === q)) score = 40
    else if (fold(`${e.region} ${e.tags.join(' ')}`).includes(q)) score = 30
    else if (fold(e.description).includes(q)) score = 20
    else if ((index.links.get(e.slug) ?? []).some(r => fold(r.description).includes(q))) score = 10
    if (score) scored.push([score + Math.min(index.links.get(e.slug)?.length ?? 0, 9), e])
  }
  return scored.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name)).slice(0, limit).map(s => s[1])
}
