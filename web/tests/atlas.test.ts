import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import curated from '../data/curated.json'
import { buildIndex, neighbourhood, search, shortestPath } from '../src/lib/graph.ts'
import { parseDataset } from '../src/lib/parse.ts'
import { validateImport } from '../src/lib/validate.ts'

const read = (f: string) => readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8')
const data = parseDataset(read('entities.txt'), read('relations.txt'), read('sources.txt'))
const index = buildIndex(data.entities, data.relations)
const count = (...c: string[]) => data.entities.filter(e => c.includes(e.category)).length

describe('seed data', () => {
  it('meets the launch targets', () => {
    expect(count('myt')).toBeGreaterThanOrEqual(25)
    expect(count('rel', 'mov')).toBeGreaterThanOrEqual(40)
    expect(count('wrk')).toBeGreaterThanOrEqual(75)
    expect(count('aut', 'phi')).toBeGreaterThanOrEqual(60)
    expect(count('uni')).toBeGreaterThanOrEqual(25)
    expect(count('arc', 'con')).toBeGreaterThanOrEqual(100)
    expect(data.relations.length).toBeGreaterThanOrEqual(500)
  })
  it('leaves no entry unconnected', () => {
    expect(data.entities.filter(e => !index.links.get(e.slug)!.length).map(e => e.slug)).toEqual([])
  })
  it('sources every strong influence claim', () => {
    const bare = data.relations.filter(r => ["di", "ph", "va", "hd", "ca", "ss"].includes(r.type) && ["w", "s"].includes(r.evidence) && !r.sources.length)
    expect(bare.map(r => r.id)).toEqual([])
  })
  it('never rates a speculative link as fact', () => {
    expect(data.relations.filter(r => r.type === 'sc' && ['w', 's'].includes(r.evidence))).toEqual([])
  })
  it('passes its own import validation', () => {
    expect(() => validateImport(data)).not.toThrow()
  })
  it('has no dangling curated references', () => {
    const slugs = [
      ...curated.featuredTraditions, ...curated.featuredUniverses, ...curated.featuredCreators, ...curated.recent,
      ...curated.questions.flatMap(q => [q.from, q.to]), ...curated.trails.flatMap(t => t.steps),
      ...curated.collectionPresets.flatMap(p => p.entities), ...curated.comparisons.flatMap(c => c.entities),
      ...curated.mythBuilding.map(m => m.link), ...Object.keys(curated.worlds),
    ]
    expect(slugs.filter(s => !index.bySlug.has(s))).toEqual([])
    for (const w of Object.values(curated.worlds)) expect(w).toHaveLength(curated.dimensions.length)
  })
})

describe('graph', () => {
  it('finds documented routes for every suggested question', () => {
    for (const q of curated.questions) expect(shortestPath(index, q.from, q.to)?.length, q.q).toBeGreaterThan(0)
  })
  it('skips speculative links unless asked', () => {
    for (const q of curated.questions)
      for (const s of shortestPath(index, q.from, q.to)!) expect(s.relation.evidence).not.toBe('x')
  })
  it('widens with depth', () => {
    const one = neighbourhood(index, ['dune'], 1).size
    expect(neighbourhood(index, ['dune'], 2).size).toBeGreaterThan(one)
  })
  it('searches without accents', () => {
    expect(search(data.entities, index, 'jormungandr')[0]?.slug).toBe('jormungandr')
    expect(search(data.entities, index, 'Odin')[0]?.slug).toBe('odin')
    expect(search(data.entities, index, 'imperium').map(e => e.slug)).toEqual(expect.arrayContaining(['con-imperium', 'imperium-of-man']))
  })
  it('refuses bad imports', () => {
    expect(() => validateImport({ relations: [{ id: 'x', source: 'no', target: 'pe' }] })).toThrow()
    expect(() => validateImport({ entities: [{ slug: 'Bad Slug' }] })).toThrow()
  })
})
