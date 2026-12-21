import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { parseDataset } from '../src/lib/parse.ts'

const read = (f: string) => readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8')
const data = parseDataset(read('entities.txt'), read('relations.txt'), read('sources.txt'))
mkdirSync(new URL('../public/data/', import.meta.url), { recursive: true })
writeFileSync(new URL('../public/data/atlas.json', import.meta.url), JSON.stringify(data))

const count = (c: string[]) => data.entities.filter(e => c.includes(e.category)).length
const rel = (f: (t: string) => boolean) => data.relations.filter(r => f(r.type)).length
console.log({
  entities: data.entities.length, relations: data.relations.length, sources: data.sources.length,
  traditions: count(['myt']), religionAndPhilosophy: count(['rel', 'mov']), works: count(['wrk']),
  people: count(['aut', 'phi', 'his']), universes: count(['uni']), archetypesThemesConcepts: count(['arc', 'con']),
  membershipAndAuthorship: rel(t => t === 'po' || t === 'cr'), analytical: rel(t => t !== 'po' && t !== 'cr'),
})
