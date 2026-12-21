<script setup lang="ts">
import { ref } from 'vue'
import curated from '../../data/curated.json'
import { download } from '../lib/download.ts'
import { useAtlas, type Collection } from '../stores/atlas.ts'

const atlas = useAtlas()
const name = ref('')
const add = ref<Record<string, string>>({})
function create() {
  if (name.value.trim()) atlas.createCollection(name.value.trim())
  name.value = ''
}
function remove(c: Collection) {
  if (confirm(`Delete “${c.name}” and its notes? This cannot be undone.`)) atlas.collections = atlas.collections.filter(x => x.id !== c.id)
}
function addEntry(c: Collection) {
  const match = atlas.entities.find(e => e.name === add.value[c.id])
  if (match) { atlas.addToCollection(c.id, match.slug); add.value[c.id] = '' }
}
function markdown(c: Collection) {
  const lines = c.entries.map(x => `- ${atlas.entity(x.slug)?.name ?? x.slug}${x.note ? `: ${x.note}` : ''}`)
  download(`${c.name}.md`, `# ${c.name}\n\n${c.description}\n\n${lines.join('\n')}\n`, 'text/markdown')
}
async function restore(ev: Event) {
  const file = (ev.target as HTMLInputElement).files?.[0]
  if (!file) return
  try {
    const c = JSON.parse(await file.text()) as Collection
    if (typeof c.name !== 'string' || !Array.isArray(c.entries)) throw new Error('not a collection')
    atlas.createCollection(c.name, c.entries.map(x => String(x.slug))).entries.forEach((x, i) => { x.note = String(c.entries[i].note ?? '') })
  } catch { alert('That file is not an exported collection.') }
}
</script>

<template>
  <h1>Collections</h1>
  <p class="mb-4 text-mist">Research trails with notes. They are stored in this browser only; export them to keep a copy.</p>
  <form class="mb-3 flex flex-wrap gap-2" @submit.prevent="create">
    <input v-model="name" class="field" placeholder="New collection name" aria-label="New collection name" />
    <button class="btn">Create</button>
    <label class="btn">Import JSON<input type="file" accept="application/json" class="sr-only" @change="restore" /></label>
  </form>
  <p class="mb-6 flex flex-wrap gap-2 text-sm">
    Start from:
    <button v-for="p in curated.collectionPresets" :key="p.name" class="chip hover:border-gold" @click="atlas.createCollection(p.name, p.entities)">{{ p.name }}</button>
  </p>
  <datalist id="entity-names"><option v-for="e in atlas.entities" :key="e.slug" :value="e.name" /></datalist>
  <p v-if="!atlas.collections.length">No collections yet.</p>
  <section v-for="c in atlas.collections" :key="c.id" class="card mb-4">
    <input v-model="c.name" class="field w-full font-serif !text-xl" aria-label="Collection name" />
    <textarea v-model="c.description" class="field mt-2 w-full" placeholder="Description" aria-label="Description" />
    <ul class="mt-2 space-y-2">
      <li v-for="(x, i) in c.entries" :key="x.slug" class="flex flex-wrap items-center gap-2">
        <RouterLink :to="`/entity/${x.slug}`" class="w-56">{{ atlas.entity(x.slug)?.name ?? x.slug }}</RouterLink>
        <input v-model="x.note" class="field min-w-40 flex-1" placeholder="Note" :aria-label="`Note on ${x.slug}`" />
        <button class="btn" aria-label="Remove entry" @click="c.entries.splice(i, 1)">×</button>
      </li>
    </ul>
    <div class="mt-3 flex flex-wrap gap-2">
      <input v-model="add[c.id]" class="field" list="entity-names" placeholder="Add an entry" aria-label="Add an entry" @keydown.enter="addEntry(c)" @change="addEntry(c)" />
      <button class="btn" @click="markdown(c)">Export Markdown</button>
      <button class="btn" @click="download(`${c.name}.json`, JSON.stringify(c, null, 2))">Export JSON</button>
      <button class="btn" @click="remove(c)">Delete</button>
    </div>
  </section>
</template>
