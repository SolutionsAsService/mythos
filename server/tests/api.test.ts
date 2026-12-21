// End to end against a throwaway PostgreSQL: migrate, seed, then call the API.
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import EmbeddedPostgres from 'embedded-postgres'

const dir = mkdtempSync(join(tmpdir(), 'mythos-pg-'))
const pg = new EmbeddedPostgres({ databaseDir: join(dir, 'db'), user: 'mythos', password: 'test-only', port: 54329, persistent: false, initdbFlags: ['--encoding=UTF8', '--locale=C'], onLog: () => {} })
await pg.initialise()
await pg.start()
try {
  await pg.createDatabase('mythos')
  process.env.DATABASE_URL = 'postgresql://mythos:test-only@localhost:54329/mythos'
  execSync('npx prisma migrate deploy', { stdio: 'inherit' })
  execSync('node src/seed.ts', { stdio: 'inherit' })
  execSync('node src/seed.ts', { stdio: 'inherit' }) // seeding twice must be safe

  const { db } = await import('../src/db.ts')
  const { createApp } = await import('../src/app.ts')
  const token = 'test-only-admin-token-000000000000'
  const server = createApp(db, { adminToken: token }).listen(0)
  const base = `http://localhost:${(server.address() as { port: number }).port}`
  const call = async (path: string, method = 'GET', body?: unknown, auth = token) => {
    const res = await fetch(base + path, { method, headers: { authorization: `Bearer ${auth}`, 'content-type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
    const text = await res.text()
    return { status: res.status, body: res.headers.get('content-type')?.includes('json') ? JSON.parse(text) : text }
  }

  assert.equal((await call('/api/health')).status, 200)
  assert.ok((await call('/api/entities?q=Odin')).body.total >= 1)
  assert.equal((await call('/api/entities?size=1000')).status, 400)
  assert.ok((await call('/api/entities/dune')).body.incoming.length > 10)
  assert.ok((await call('/api/path?from=norse-mythology&to=warhammer-40000')).body.steps.length > 0)
  assert.equal((await call('/api/admin/review', 'GET', undefined, 'wrong')).status, 401)
  assert.equal((await call('/api/admin/entities/x-y', 'PUT', { name: 'X', description: 'd', category: 'nope' })).status, 400)
  assert.equal((await call('/api/admin/import', 'POST', { relations: [{ id: 'a' }] })).status, 400)

  const link = { source: 'dune', target: 'foundation', type: 'tp', evidence: 'i', description: 'test link', sources: [] }
  const made = await call('/api/admin/relationships', 'PUT', link)
  assert.equal(made.body.status, 'unreviewed')
  assert.equal((await call(`/api/admin/relationships/${made.body.id}/review`, 'POST', { status: 'rejected' })).status, 204)
  const exported = (await call('/api/export')).body
  assert.ok(!exported.relations.some((r: { id: string }) => r.id === made.body.id), 'rejected links are not exported')
  assert.equal((await call('/entity/dune')).status, 200)

  console.log(`API test passed: ${await db.entity.count()} entities, ${await db.relationship.count()} relationships, ${await db.evidence.count()} evidence rows, ${await db.creator.count()} creators`)
  server.close()
  await db.$disconnect()
} finally {
  await pg.stop()
  rmSync(dir, { recursive: true, force: true })
}
