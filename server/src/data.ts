import type { PrismaClient } from '@prisma/client'
import { EVIDENCE, entityPeriod, type Category, type Dataset, type EvidenceCode, type RelationCode } from '../../web/src/lib/model.ts'

/** Upserts a dataset. Links that are new or changed always enter the review queue. */
export async function importDataset(db: PrismaClient, data: Dataset) {
  await db.$transaction(async tx => {
    for (const s of data.sources) {
      const row = { title: s.title, author: s.author, publicationDate: s.year ?? null, sourceType: s.type, publisher: s.publisher, url: s.url || null, reliabilityNotes: s.notes }
      await tx.source.upsert({ where: { id: s.id }, create: { id: s.id, ...row }, update: row })
    }
    for (const e of data.entities) {
      const row = {
        name: e.name, description: e.description, category: e.category, originDate: e.start, endDate: e.end,
        historicalPeriod: entityPeriod(e)?.id ?? null, geographicalOrigin: e.region, culturalContext: e.region, tags: e.tags, imageUrl: e.image ?? null,
      }
      await tx.entity.upsert({ where: { slug: e.slug }, create: { slug: e.slug, ...row }, update: row })
    }
    const ids = new Map((await tx.entity.findMany({ select: { id: true, slug: true } })).map(e => [e.slug, e.id]))
    for (const r of data.relations) {
      const sourceEntityId = ids.get(r.source), targetEntityId = ids.get(r.target)
      if (!sourceEntityId || !targetEntityId) throw new Error(`unknown entry in link ${r.id}`)
      const row = {
        sourceEntityId, targetEntityId, relationshipType: r.type, description: r.description,
        evidenceLevel: r.evidence, confidenceScore: EVIDENCE[r.evidence].score, sourceReference: r.sources.join(',') || null,
      }
      const old = await tx.relationship.findUnique({ where: { key: r.id } })
      const changed = !old || old.description !== r.description || old.evidenceLevel !== r.evidence || old.sourceReference !== row.sourceReference
      const saved = await tx.relationship.upsert({ where: { key: r.id }, create: { key: r.id, ...row }, update: changed ? { ...row, reviewStatus: 'unreviewed' } : row })
      await tx.evidence.deleteMany({ where: { relationshipId: saved.id, sourceId: { notIn: r.sources } } })
      for (const sourceId of r.sources)
        await tx.evidence.upsert({
          where: { relationshipId_sourceId: { relationshipId: saved.id, sourceId } },
          create: { relationshipId: saved.id, sourceId, evidenceDescription: r.description, evidenceType: data.sources.find(s => s.id === sourceId)?.type ?? 'reference' },
          update: { evidenceDescription: r.description },
        })
    }
    // Authorship links also fill the creators table and entities.creator_id.
    for (const r of await tx.relationship.findMany({ where: { relationshipType: 'cr' }, include: { source: true } })) {
      const c = r.source
      const row = { name: c.name, birthDate: c.originDate, deathDate: c.endDate, biography: c.description, nationality: c.geographicalOrigin, professions: c.tags }
      const creator = await tx.creator.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...row }, update: row })
      await tx.entity.update({ where: { id: r.targetEntityId }, data: { creatorId: creator.id } })
    }
  }, { timeout: 120_000, maxWait: 10_000 })
}

export async function exportDataset(db: PrismaClient): Promise<Dataset> {
  const [entities, relations, sources] = await Promise.all([
    db.entity.findMany({ orderBy: { slug: 'asc' } }),
    db.relationship.findMany({ where: { reviewStatus: { not: 'rejected' } }, include: { source: true, target: true, evidence: true }, orderBy: { key: 'asc' } }),
    db.source.findMany({ orderBy: { id: 'asc' } }),
  ])
  return {
    entities: entities.map(e => ({ slug: e.slug, name: e.name, category: e.category as Category, start: e.originDate, end: e.endDate, region: e.geographicalOrigin ?? '', tags: e.tags, description: e.description, image: e.imageUrl ?? undefined })),
    relations: relations.map(r => ({ id: r.key, source: r.source.slug, target: r.target.slug, type: r.relationshipType as RelationCode, evidence: r.evidenceLevel as EvidenceCode, sources: r.evidence.map(x => x.sourceId), description: r.description, status: r.reviewStatus })),
    sources: sources.map(s => ({ id: s.id, title: s.title, author: s.author, year: s.publicationDate ?? 0, type: s.sourceType, publisher: s.publisher ?? '', url: s.url ?? undefined, notes: s.reliabilityNotes ?? '' })),
  }
}
