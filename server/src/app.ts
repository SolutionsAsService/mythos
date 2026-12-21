import { createHash, timingSafeEqual } from 'node:crypto'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { PrismaClient } from '@prisma/client'
import express, { type NextFunction, type Request, type Response } from 'express'
import { z } from 'zod'
import { buildIndex, shortestPath } from '../../web/src/lib/graph.ts'
import { CATEGORIES, EVIDENCE, RELATION_TYPES } from '../../web/src/lib/model.ts'
import { validateImport } from '../../web/src/lib/validate.ts'
import { exportDataset, importDataset } from './data.ts'

const slug = z.string().max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/)
const keys = <T extends object>(o: T) => z.enum(Object.keys(o) as [keyof T & string, ...(keyof T & string)[]])
const paging = z.object({ page: z.coerce.number().int().min(1).default(1), size: z.coerce.number().int().min(1).max(100).default(25) })
const entityBody = z.object({
  slug, name: z.string().min(1).max(200), description: z.string().min(1).max(2000), category: keys(CATEGORIES),
  start: z.number().int().nullable().default(null), end: z.number().int().nullable().default(null),
  region: z.string().max(200).default(''), tags: z.array(z.string().max(60)).max(20).default([]),
}).strict()
const relationBody = z.object({
  source: slug, target: slug, type: keys(RELATION_TYPES), evidence: keys(EVIDENCE),
  description: z.string().min(1).max(2000), sources: z.array(z.string().max(80)).max(20).default([]),
}).strict().refine(r => r.source !== r.target, 'source and target must differ')
const sourceBody = z.object({
  id: slug, title: z.string().min(1).max(300), author: z.string().max(300), year: z.number().int(),
  type: z.string().max(60), publisher: z.string().max(200).default(''), url: z.url({ protocol: /^https?$/ }).optional(), notes: z.string().max(1000).default(''),
}).strict()

export function createApp(db: PrismaClient, { adminToken = '', corsOrigin = '' } = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff')
    if (corsOrigin && req.method === 'GET') res.set('Access-Control-Allow-Origin', corsOrigin)
    next()
  })

  const digest = (s: string) => createHash('sha256').update(s).digest()
  function admin(req: Request, res: Response, next: NextFunction) {
    if (adminToken.length < 24) return void res.status(503).json({ error: 'administration is disabled: set ADMIN_TOKEN (24+ characters)' })
    const given = req.get('authorization')?.replace(/^Bearer /, '') ?? ''
    if (!timingSafeEqual(digest(given), digest(adminToken))) return void res.status(401).json({ error: 'unauthorised' })
    next()
  }
  const small = express.json({ limit: '100kb' })

  app.get('/api/health', async (_req, res) => {
    await db.$queryRaw`SELECT 1`
    res.json({ ok: true })
  })

  app.get('/api/entities', async (req, res) => {
    const { page, size, category, q } = paging.extend({ category: keys(CATEGORIES).optional(), q: z.string().max(100).optional() }).parse(req.query)
    let ids: string[] | undefined
    if (q) {
      const rows = await db.$queryRaw<{ id: string }[]>`
        SELECT id FROM entities
        WHERE to_tsvector('english', name || ' ' || description) @@ websearch_to_tsquery('english', ${q}) OR position(lower(${q}) in lower(name)) > 0`
      ids = rows.map(r => r.id)
    }
    const where = { category, ...(ids ? { id: { in: ids } } : {}) }
    const [total, items] = await Promise.all([
      db.entity.count({ where }),
      db.entity.findMany({ where, orderBy: { name: 'asc' }, skip: (page - 1) * size, take: size }),
    ])
    res.json({ total, page, size, items })
  })

  app.get('/api/entities/:slug', async (req, res) => {
    const include = { evidence: { include: { source: true } }, source: { select: { slug: true, name: true } }, target: { select: { slug: true, name: true } } }
    const live = { where: { reviewStatus: { not: 'rejected' as const } }, include }
    const entity = await db.entity.findUnique({ where: { slug: slug.parse(req.params.slug) }, include: { creator: true, outgoing: live, incoming: live } })
    if (!entity) return void res.status(404).json({ error: 'not found' })
    res.json(entity)
  })

  app.get('/api/path', async (req, res) => {
    const { from, to, speculative } = z.object({ from: slug, to: slug, speculative: z.enum(['true', 'false']).default('false') }).parse(req.query)
    const data = await exportDataset(db)
    const path = shortestPath(buildIndex(data.entities, data.relations), from, to, speculative === 'true')
    if (!path) return void res.status(404).json({ error: 'no recorded route' })
    res.json({ steps: path })
  })

  app.get('/api/sources', async (req, res) => {
    const { page, size } = paging.parse(req.query)
    res.json({ total: await db.source.count(), page, size, items: await db.source.findMany({ orderBy: { id: 'asc' }, skip: (page - 1) * size, take: size }) })
  })

  app.get('/api/export', async (_req, res) => { res.json(await exportDataset(db)) })

  app.post('/api/admin/import', admin, express.json({ limit: '10mb' }), async (req, res) => {
    const known = new Set((await db.entity.findMany({ select: { slug: true } })).map(e => e.slug))
    let data
    try { data = validateImport(req.body, known) } catch (e) { return void res.status(400).json({ error: (e as Error).message }) }
    await importDataset(db, data)
    res.json({ entities: data.entities.length, relations: data.relations.length, sources: data.sources.length })
  })

  app.put('/api/admin/entities/:slug', admin, small, async (req, res) => {
    const e = entityBody.parse({ ...req.body, slug: req.params.slug })
    await importDataset(db, { entities: [e], relations: [], sources: [] })
    res.json(e)
  })
  app.delete('/api/admin/entities/:slug', admin, async (req, res) => {
    const { count } = await db.entity.deleteMany({ where: { slug: slug.parse(req.params.slug) } })
    res.status(count ? 204 : 404).end()
  })

  app.put('/api/admin/sources/:id', admin, small, async (req, res) => {
    const s = sourceBody.parse({ ...req.body, id: req.params.id })
    await importDataset(db, { entities: [], relations: [], sources: [s] })
    res.json(s)
  })

  app.get('/api/admin/review', admin, async (req, res) => {
    const { page, size } = paging.parse(req.query)
    const where = { reviewStatus: 'unreviewed' as const }
    res.json({ total: await db.relationship.count({ where }), page, size, items: await db.relationship.findMany({ where, include: { source: true, target: true, evidence: true }, orderBy: { createdAt: 'asc' }, skip: (page - 1) * size, take: size }) })
  })

  // Creating or editing a link always leaves it unreviewed; only the review route can approve it.
  app.put('/api/admin/relationships', admin, small, async (req, res) => {
    const r = relationBody.parse(req.body)
    const found = await db.entity.count({ where: { slug: { in: [r.source, r.target] } } })
    const sources = await db.source.findMany({ where: { id: { in: r.sources } } })
    if (found !== 2 || sources.length !== new Set(r.sources).size) return void res.status(400).json({ error: 'unknown entry or source' })
    const id = `${r.source}--${r.type}--${r.target}`
    await importDataset(db, { entities: [], sources: sources.map(s => ({ id: s.id, title: s.title, author: s.author, year: s.publicationDate ?? 0, type: s.sourceType, publisher: s.publisher ?? '', url: s.url ?? undefined, notes: s.reliabilityNotes ?? '' })), relations: [{ ...r, id, status: 'unreviewed' }] })
    res.json({ id, status: 'unreviewed' })
  })
  app.post('/api/admin/relationships/:key/review', admin, small, async (req, res) => {
    const { status } = z.object({ status: z.enum(['approved', 'rejected']) }).strict().parse(req.body)
    const { count } = await db.relationship.updateMany({ where: { key: String(req.params.key) }, data: { reviewStatus: status } })
    res.status(count ? 204 : 404).end()
  })
  app.delete('/api/admin/relationships/:key', admin, async (req, res) => {
    const { count } = await db.relationship.deleteMany({ where: { key: String(req.params.key) } })
    res.status(count ? 204 : 404).end()
  })

  app.use('/api', (_req, res) => { res.status(404).json({ error: 'not found' }) })
  const site = fileURLToPath(new URL('../../site', import.meta.url))
  if (existsSync(site)) app.use(express.static(site, { extensions: ['html'], redirect: false }))

  app.use((error: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof z.ZodError) return void res.status(400).json({ error: 'invalid input', issues: error.issues })
    if (error.status && error.status < 500) return void res.status(error.status).json({ error: 'bad request' })
    console.error(error)
    res.status(500).json({ error: 'internal error' })
  })
  return app
}
