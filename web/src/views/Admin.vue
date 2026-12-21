<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { download } from '../lib/download.ts'
import { CATEGORIES, EVIDENCE, RELATION_TYPES, type Entity, type Relation, type Source } from '../lib/model.ts'
import { validateImport } from '../lib/validate.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const tab = ref<'entities' | 'relations' | 'sources' | 'review' | 'data'>('entities')
const message = ref('')

const blankEntity = () => ({ slug: '', name: '', category: 'con' as Entity['category'], start: '' as string | number, end: '' as string | number, region: '', tags: '', description: '', image: '' })
const blankRelation = () => ({ id: '', source: '', target: '', type: 'tp' as Relation['type'], evidence: 'i' as Relation['evidence'], sources: [] as string[], description: '' })
const blankSource = () => ({ id: '', title: '', author: '', year: 2000, type: 'scholarship', publisher: '', url: '', notes: '' })
const entity = reactive(blankEntity())
const relation = reactive(blankRelation())
const source = reactive(blankSource())
const find = ref('')

const matches = computed(() => atlas.entities.filter(e => find.value && e.name.toLowerCase().includes(find.value.toLowerCase())).slice(0, 12))
const linksFound = computed(() => atlas.relations.filter(r => find.value && `${r.source} ${r.target}`.includes(find.value.toLowerCase())).slice(0, 30))
const queue = computed(() => atlas.relations.filter(r => r.status === 'unreviewed'))
const queuePage = computed(() => [...queue.value].sort((a, b) => Number(a.sources.length > 0) - Number(b.sources.length > 0)).slice(0, 25))
const changes = computed(() => Object.keys(atlas.draft.entities).length + Object.keys(atlas.draft.relations).length + Object.keys(atlas.draft.sources).length)
const num = (v: string | number) => (v === '' || v === null ? null : Number(v))

function editEntity(e: Entity) {
  Object.assign(entity, blankEntity(), e, { start: e.start ?? '', end: e.end ?? '', tags: e.tags.join(','), image: e.image ?? '' })
}
function saveEntity() {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(entity.slug)) return (message.value = 'The slug needs lower-case letters, digits and single hyphens.')
  atlas.draft.entities[entity.slug] = { ...entity, start: num(entity.start), end: num(entity.end), tags: entity.tags.split(',').map(t => t.trim()).filter(Boolean), image: entity.image || undefined }
  message.value = `Saved ${entity.name}.`
}
function deleteEntity() {
  if (!entity.slug || !confirm(`Delete “${entity.name}” and hide its links in your draft?`)) return
  atlas.draft.entities[entity.slug] = null
  Object.assign(entity, blankEntity())
}
function upload(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  if (file.size > 300_000) return (message.value = 'Use an image under 300 KB.')
  const reader = new FileReader()
  reader.onload = () => { entity.image = String(reader.result) }
  reader.readAsDataURL(file)
}
function saveRelation() {
  if (!atlas.entity(relation.source) || !atlas.entity(relation.target) || relation.source === relation.target) return (message.value = 'Choose two different existing entries (by slug).')
  if (['w', 's'].includes(relation.evidence) && !['po', 'cr'].includes(relation.type) && !relation.sources.length && !relation.description) return (message.value = 'A strong claim needs a source or a stated basis.')
  const id = `${relation.source}--${relation.type}--${relation.target}`
  if (relation.id && relation.id !== id) atlas.draft.relations[relation.id] = null
  // An edited or new link always goes back to the review queue.
  atlas.draft.relations[id] = { ...relation, id, sources: [...relation.sources], status: 'unreviewed' }
  Object.assign(relation, blankRelation())
  message.value = 'Saved to the review queue.'
}
function decide(r: Relation, status: Relation['status']) {
  atlas.draft.relations[r.id] = { ...r, sources: [...r.sources], status }
}
function saveSource() {
  if (!source.id || !source.title) return (message.value = 'A source needs an id and a title.')
  atlas.draft.sources[source.id] = { ...source, year: Number(source.year) } as Source
  Object.assign(source, blankSource())
  message.value = 'Source saved.'
}
const exportAll = () => download('atlas.json', JSON.stringify({ entities: atlas.entities, relations: atlas.relations, sources: atlas.sources }, null, 1))
async function importFile(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    const data = validateImport(JSON.parse(await file.text()), new Set(atlas.entities.map(e => e.slug)))
    for (const e of data.entities) atlas.draft.entities[e.slug] = e
    for (const s of data.sources) atlas.draft.sources[s.id] = s
    // Imported links are proposals, whatever their file says.
    for (const r of data.relations) atlas.draft.relations[r.id] = { ...r, status: 'unreviewed' }
    message.value = `Imported ${data.entities.length} entries, ${data.relations.length} links, ${data.sources.length} sources.`
  } catch (e) { message.value = `Import refused: ${(e as Error).message}` }
}
function discard() {
  if (confirm('Discard every local editorial change in this browser?')) atlas.resetDraft()
}
</script>

<template>
  <h1>Editorial desk</h1>
  <p class="card mb-4 text-sm">
    This is a local drafting desk. Changes are saved in <strong>this browser only</strong> and no visitor sees them. To publish,
    export the dataset and commit it, or import it into the database through the authenticated API. {{ changes }} draft changes.
  </p>
  <div class="mb-4 flex flex-wrap gap-2">
    <button v-for="t in (['entities', 'relations', 'sources', 'review', 'data'] as const)" :key="t" class="btn capitalize" :class="{ 'btn-solid': tab === t }" @click="tab = t; message = ''">{{ t }}</button>
  </div>
  <p v-if="message" role="status" class="mb-3 text-gold">{{ message }}</p>
  <datalist id="slugs"><option v-for="e in atlas.entities" :key="e.slug" :value="e.slug">{{ e.name }}</option></datalist>

  <div v-if="tab === 'entities'" class="grid gap-4 md:grid-cols-2">
    <form class="card grid gap-2" @submit.prevent="saveEntity">
      <input v-model="entity.name" class="field" placeholder="Name" aria-label="Name" required />
      <input v-model="entity.slug" class="field" placeholder="slug" aria-label="Slug" required />
      <select v-model="entity.category" class="field" aria-label="Category"><option v-for="(c, k) in CATEGORIES" :key="k" :value="k">{{ c.label }}</option></select>
      <div class="flex gap-2"><input v-model="entity.start" type="number" class="field w-1/2" placeholder="Start year" aria-label="Start year" /><input v-model="entity.end" type="number" class="field w-1/2" placeholder="End year" aria-label="End year" /></div>
      <input v-model="entity.region" class="field" placeholder="Region or context" aria-label="Region" />
      <input v-model="entity.tags" class="field" placeholder="Tags, comma separated" aria-label="Tags" />
      <textarea v-model="entity.description" class="field" rows="4" placeholder="Original description" aria-label="Description" required />
      <label class="text-sm">Image (your own or freely licensed) <input type="file" accept="image/png,image/jpeg,image/webp" @change="upload" /></label>
      <div class="flex flex-wrap gap-2">
        <button class="btn btn-solid">Save entry</button>
        <button type="button" class="btn" @click="Object.assign(entity, blankEntity())">New</button>
        <button type="button" class="btn" @click="deleteEntity">Delete</button>
      </div>
    </form>
    <div>
      <input v-model="find" class="field w-full" placeholder="Find an entry to edit" aria-label="Find entry" />
      <button v-for="e in matches" :key="e.slug" class="card mt-2 block w-full text-left" @click="editEntity(e)">{{ e.name }} <span class="chip">{{ CATEGORIES[e.category].label }}</span></button>
    </div>
  </div>

  <div v-else-if="tab === 'relations'" class="grid gap-4 md:grid-cols-2">
    <form class="card grid gap-2" @submit.prevent="saveRelation">
      <input v-model="relation.source" class="field" list="slugs" placeholder="Source slug (earlier side)" aria-label="Source" required />
      <input v-model="relation.target" class="field" list="slugs" placeholder="Target slug" aria-label="Target" required />
      <select v-model="relation.type" class="field" aria-label="Type"><option v-for="(t, k) in RELATION_TYPES" :key="k" :value="k">{{ t.label }}</option></select>
      <select v-model="relation.evidence" class="field" aria-label="Evidence level"><option v-for="(v, k) in EVIDENCE" :key="k" :value="k">{{ v.label }}</option></select>
      <textarea v-model="relation.description" class="field" placeholder="What the link is, and its basis" aria-label="Description" required />
      <label class="text-sm">Citations<select v-model="relation.sources" multiple size="6" class="field w-full"><option v-for="s in atlas.sources" :key="s.id" :value="s.id">{{ s.author }} — {{ s.title }}</option></select></label>
      <button class="btn btn-solid">Save link</button>
    </form>
    <div>
      <input v-model="find" class="field w-full" placeholder="Find links by slug" aria-label="Find links" />
      <div v-for="r in linksFound" :key="r.id" class="card mt-2 text-sm">
        {{ r.source }} → {{ r.target }} <span class="chip">{{ RELATION_TYPES[r.type].label }}</span>
        <div class="mt-1 flex gap-2">
          <button class="btn" @click="Object.assign(relation, r, { sources: [...r.sources] })">Edit</button>
          <button class="btn" @click="atlas.draft.relations[r.id] = null">Delete</button>
        </div>
      </div>
    </div>
  </div>

  <form v-else-if="tab === 'sources'" class="card grid max-w-xl gap-2" @submit.prevent="saveSource">
    <input v-model="source.id" class="field" placeholder="id, e.g. author-title" aria-label="Id" required />
    <input v-model="source.title" class="field" placeholder="Title" aria-label="Title" required />
    <input v-model="source.author" class="field" placeholder="Author" aria-label="Author" />
    <input v-model="source.year" type="number" class="field" aria-label="Year" />
    <input v-model="source.type" class="field" placeholder="Type" aria-label="Type" />
    <input v-model="source.publisher" class="field" placeholder="Publisher" aria-label="Publisher" />
    <input v-model="source.url" class="field" type="url" placeholder="URL" aria-label="URL" />
    <textarea v-model="source.notes" class="field" placeholder="Reliability notes" aria-label="Reliability notes" />
    <button class="btn btn-solid">Save source</button>
  </form>

  <div v-else-if="tab === 'review'">
    <p class="mb-3 text-sm text-mist">{{ queue.length }} unreviewed links, those without sources first.</p>
    <div v-for="r in queuePage" :key="r.id" class="card mb-2 text-sm">
      <p>{{ atlas.entity(r.source)?.name }} → {{ atlas.entity(r.target)?.name }} <span class="chip">{{ RELATION_TYPES[r.type].label }}</span> <span class="chip">{{ EVIDENCE[r.evidence].label }}</span></p>
      <p>{{ r.description }} <span class="text-mist">[{{ r.sources.join(', ') || 'no source' }}]</span></p>
      <div class="mt-1 flex gap-2"><button class="btn" @click="decide(r, 'approved')">Approve</button><button class="btn" @click="decide(r, 'rejected')">Reject</button></div>
    </div>
  </div>

  <div v-else class="card flex flex-wrap gap-3">
    <button class="btn" @click="exportAll">Export dataset (JSON)</button>
    <label class="btn">Import dataset<input type="file" accept="application/json" class="sr-only" @change="importFile" /></label>
    <button class="btn" @click="discard">Discard local changes</button>
  </div>
</template>
