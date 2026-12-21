import { readFileSync } from 'node:fs'
import { parseDataset } from '../../web/src/lib/parse.ts'
import { importDataset } from './data.ts'
import { db } from './db.ts'

const read = (f: string) => readFileSync(new URL(`../../web/data/${f}`, import.meta.url), 'utf8')
const data = parseDataset(read('entities.txt'), read('relations.txt'), read('sources.txt'))
await importDataset(db, data)
console.log(`seeded ${data.entities.length} entities, ${data.relations.length} relationships, ${data.sources.length} sources`)
await db.$disconnect()
