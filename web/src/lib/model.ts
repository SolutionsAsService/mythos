export const CATEGORIES = {
  myt: { label: 'Mythological tradition', color: '#c9a24b', r: 11 },
  civ: { label: 'Civilisation', color: '#a8683a', r: 10 },
  rel: { label: 'Religion', color: '#c98b5a', r: 9 },
  mov: { label: 'Philosophical movement', color: '#9b7bc4', r: 8 },
  art: { label: 'Artistic movement', color: '#c46f9a', r: 8 },
  evt: { label: 'Historical event', color: '#b0554a', r: 7 },
  dei: { label: 'Deity', color: '#e3c878', r: 6 },
  leg: { label: 'Legendary figure or realm', color: '#d9b08c', r: 6 },
  his: { label: 'Historical figure', color: '#8fa3b8', r: 6 },
  phi: { label: 'Philosopher', color: '#b7a6d6', r: 7 },
  aut: { label: 'Author or creator', color: '#c3cad4', r: 7 },
  wrk: { label: 'Literary work', color: '#e8dcc0', r: 7 },
  flm: { label: 'Film', color: '#7fb0b5', r: 7 },
  tv: { label: 'Television and serials', color: '#6f93b8', r: 7 },
  gam: { label: 'Game', color: '#7ea576', r: 7 },
  uni: { label: 'Fictional universe', color: '#e0793f', r: 14 },
  chr: { label: 'Fictional character or element', color: '#d99b73', r: 5 },
  arc: { label: 'Archetype, structure or theme', color: '#f4f1e8', r: 8 },
  con: { label: 'Concept or symbol', color: '#8c96a8', r: 6 },
} as const
export type Category = keyof typeof CATEGORIES

export const RELATION_TYPES = {
  di: { key: 'DIRECT_INFLUENCE', label: 'Direct influence', color: '#d4af5a', directed: true, influence: true },
  hd: { key: 'HISTORICAL_DESCENDANCE', label: 'Historical descendance', color: '#b9773f', directed: true, influence: true },
  ca: { key: 'CULTURAL_ADAPTATION', label: 'Cultural adaptation', color: '#cf6b4a', directed: true, influence: true },
  ss: { key: 'SHARED_SOURCE', label: 'Shared source', color: '#6aa6a0', directed: false, influence: false },
  tp: { key: 'THEMATIC_PARALLEL', label: 'Thematic parallel', color: '#6f86b5', directed: false, influence: false },
  as: { key: 'ARCHETYPAL_SIMILARITY', label: 'Archetypal similarity', color: '#d8d4c8', directed: false, influence: false },
  ph: { key: 'PHILOSOPHICAL_INFLUENCE', label: 'Philosophical influence', color: '#9b7bc4', directed: true, influence: true },
  va: { key: 'AESTHETIC_INFLUENCE', label: 'Visual or aesthetic influence', color: '#c46f9a', directed: true, influence: true },
  sc: { key: 'SPECULATIVE', label: 'Speculative connection', color: '#8a8f99', directed: false, influence: false },
  po: { key: 'PART_OF', label: 'Belongs to', color: '#5a6270', directed: true, influence: false },
  cr: { key: 'CREATED', label: 'Created or wrote', color: '#aab2bf', directed: true, influence: true },
} as const
export type RelationCode = keyof typeof RELATION_TYPES

export const EVIDENCE = {
  w: { label: 'Well documented', score: 0.95 },
  s: { label: 'Strongly supported', score: 0.8 },
  p: { label: 'Plausible', score: 0.55 },
  i: { label: 'Interpretive', score: 0.35 },
  x: { label: 'Speculative', score: 0.15 },
} as const
export type EvidenceCode = keyof typeof EVIDENCE

export const PERIODS = [
  { id: 'prehistory', name: 'Prehistoric oral traditions', from: -10000, to: -3500, context: 'Storytelling long before writing. Nothing from this span survives as text, so anything said about its stories is reconstruction.' },
  { id: 'early', name: 'Ancient civilisations', from: -3500, to: -2000, context: 'Cities and writing appear in Mesopotamia and Egypt, and myths begin to be recorded.' },
  { id: 'bronze', name: 'Bronze Age', from: -2000, to: -1200, context: 'Palace states and international exchange across West Asia and the eastern Mediterranean.' },
  { id: 'iron', name: 'Iron Age', from: -1200, to: -600, context: 'After the Bronze Age collapse, alphabets spread and Greek epic takes shape.' },
  { id: 'classical', name: 'Classical antiquity', from: -600, to: 250, context: 'Greek and Roman literature and philosophy, the Sanskrit epics, and the classical Chinese schools.' },
  { id: 'late', name: 'Late antiquity', from: 250, to: 600, context: 'Christian theology, Neoplatonism and the transformation of the Roman world.' },
  { id: 'medieval', name: 'Medieval period', from: 600, to: 1350, context: 'Islamic scholarship, Norse and Irish texts written down, and Arthurian romance.' },
  { id: 'renaissance', name: 'Renaissance', from: 1350, to: 1650, context: 'Classical texts recovered and printed; the English theatre flourishes.' },
  { id: 'enlightenment', name: 'Enlightenment', from: 1650, to: 1780, context: 'Criticism, natural philosophy and new theories of government.' },
  { id: 'romantic', name: 'Romantic period', from: 1780, to: 1837, context: 'Imagination, folklore and the Gothic; national epics are collected.' },
  { id: 'victorian', name: 'Victorian era', from: 1837, to: 1900, context: 'Industry, evolution, comparative mythology and the scientific romance.' },
  { id: 'earlysf', name: 'Early modern science fiction', from: 1900, to: 1938, context: 'Pulp magazines, weird fiction and the First World War.' },
  { id: 'golden', name: 'Golden Age science fiction', from: 1938, to: 1954, context: 'Magazine science fiction of engineering and empire, through the Second World War.' },
  { id: 'fantasy', name: 'Modern fantasy', from: 1954, to: 1980, context: 'Tolkien creates a mass market; science fiction turns inward; tabletop role-play begins.' },
  { id: 'contemporary', name: 'Contemporary speculative fiction', from: 1980, to: 2100, context: 'Shared universes across books, film, television and games.' },
] as const

export interface Entity {
  slug: string; name: string; category: Category; start: number | null; end: number | null
  region: string; tags: string[]; description: string; image?: string
}
export interface Relation {
  id: string; source: string; target: string; type: RelationCode; evidence: EvidenceCode
  sources: string[]; description: string; status: 'unreviewed' | 'approved' | 'rejected'
}
export interface Source {
  id: string; title: string; author: string; year: number; type: string; publisher: string; notes: string; url?: string
}
export interface Dataset { entities: Entity[]; relations: Relation[]; sources: Source[] }

export function periodOf(year: number | null) {
  if (year === null) return null
  return PERIODS.find(p => year >= p.from && year < p.to) ?? null
}
export function formatYear(y: number | null) {
  if (y === null) return 'Undated'
  return y < 0 ? `${-y} BCE` : y < 1000 ? `${y} CE` : String(y)
}
export function dateLabel(e: Pick<Entity, 'category'>) {
  if (['aut', 'phi', 'his'].includes(e.category)) return 'Lifetime (approximate where early)'
  if (e.category === 'wrk') return 'Composition or first publication'
  if (e.category === 'myt' || e.category === 'rel') return 'Traditional or earliest-attested origin'
  if (['uni', 'flm', 'tv', 'gam'].includes(e.category)) return 'First publication or release (not in-world chronology)'
  return 'Historical date'
}
/** People belong to the period they worked in (about age 30), not the one they were born in. */
export function entityPeriod(e: Pick<Entity, 'category' | 'start' | 'end'>) {
  if (e.start === null || !['aut', 'phi', 'his'].includes(e.category)) return periodOf(e.start)
  return periodOf(Math.min(e.start + 30, e.end ?? Infinity))
}
