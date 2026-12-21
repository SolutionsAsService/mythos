import { defineStore } from 'pinia'
import { computed, ref, shallowRef, watch } from 'vue'
import { buildIndex } from '../lib/graph.ts'
import { CATEGORIES, type Category, type Dataset, type Entity, type Relation, type Source } from '../lib/model.ts'
import { rootUrl } from '../lib/root.ts'

export interface Collection { id: string; name: string; description: string; entries: { slug: string; note: string }[] }
/** Local editorial changes, kept in this browser until exported. */
export interface Draft {
  entities: Record<string, Entity | null>
  relations: Record<string, Relation | null>
  sources: Record<string, Source>
}

function load<T>(key: string, fallback: T): T {
  try { return JSON.parse(localStorage.getItem(`mythos:${key}`) ?? '') as T } catch { return fallback }
}
function persist<T>(key: string, value: () => T) {
  watch(value, v => {
    try { localStorage.setItem(`mythos:${key}`, JSON.stringify(v)) } catch { /* storage full or blocked */ }
  }, { deep: true })
}
const emptyDraft = (): Draft => ({ entities: {}, relations: {}, sources: {} })

export const useAtlas = defineStore('atlas', () => {
  const base = shallowRef<Dataset | null>(null)
  const error = ref('')
  const draft = ref<Draft>(load('draft', emptyDraft()))
  const collections = ref<Collection[]>(load('collections', []))
  const history = ref<string[]>(load('history', []))
  const colors = ref<Partial<Record<Category, string>>>(load('colors', {}))
  persist('draft', () => draft.value)
  persist('collections', () => collections.value)
  persist('history', () => history.value)
  persist('colors', () => colors.value)

  async function init() {
    if (base.value) return
    error.value = ''
    try {
      const api = import.meta.env.VITE_API_URL as string | undefined
      const res = await fetch(api ? `${api}/api/export` : new URL('data/atlas.json', rootUrl))
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      base.value = (await res.json()) as Dataset
    } catch (e) {
      error.value = `The atlas data could not be loaded (${(e as Error).message}).`
    }
  }

  function overlay<T>(items: T[], key: (t: T) => string, changes: Record<string, T | null>) {
    const map = new Map(items.map(i => [key(i), i]))
    for (const [k, v] of Object.entries(changes)) v ? map.set(k, v) : map.delete(k)
    return [...map.values()]
  }
  const entities = computed(() => overlay(base.value?.entities ?? [], e => e.slug, draft.value.entities))
  const relations = computed(() => overlay(base.value?.relations ?? [], r => r.id, draft.value.relations))
  const sources = computed(() => overlay(base.value?.sources ?? [], s => s.id, draft.value.sources))
  const index = computed(() => buildIndex(entities.value, relations.value))
  const sourceById = computed(() => new Map(sources.value.map(s => [s.id, s])))
  const ready = computed(() => base.value !== null)

  const entity = (slug: string) => index.value.bySlug.get(slug)
  const linksOf = (slug: string) => index.value.links.get(slug) ?? []
  const colorOf = (c: Category) => colors.value[c] ?? CATEGORIES[c].color

  function createCollection(name: string, slugs: string[] = []) {
    const c: Collection = { id: crypto.randomUUID(), name, description: '', entries: slugs.map(slug => ({ slug, note: '' })) }
    collections.value.push(c)
    return c
  }
  function addToCollection(id: string, slug: string) {
    const c = collections.value.find(x => x.id === id)
    if (c && !c.entries.some(e => e.slug === slug)) c.entries.push({ slug, note: '' })
  }
  function remember(q: string) {
    if (q.trim()) history.value = [q.trim(), ...history.value.filter(h => h !== q.trim())].slice(0, 12)
  }
  function resetDraft() { draft.value = emptyDraft() }

  return { init, ready, error, draft, resetDraft, entities, relations, sources, index, sourceById, entity, linksOf, colorOf, colors, collections, createCollection, addToCollection, history, remember }
})
