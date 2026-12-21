<script setup lang="ts">
import { computed, ref } from 'vue'
import curated from '../../data/curated.json'
import { other } from '../lib/graph.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const worlds = curated.worlds as Record<string, string[]>
const universes = computed(() => atlas.entities.filter(e => e.category === 'uni').sort((a, b) => a.name.localeCompare(b.name)))
const a = ref('dune')
const b = ref('warhammer-40000')
const links = (slug: string) => atlas.linksOf(slug).map(r => atlas.entity(other(r, slug))!)
const groups = [
  { label: 'Mythological influences', categories: ['myt', 'dei', 'leg'] },
  { label: 'Historical inspirations', categories: ['civ', 'evt', 'his', 'rel'] },
  { label: 'Character archetypes and structures', categories: ['arc'] },
  { label: 'Philosophical themes and concepts', categories: ['mov', 'phi', 'con'] },
  { label: 'Worldbuilding traditions and works', categories: ['wrk', 'uni', 'aut', 'gam', 'flm', 'tv'] },
]
const column = (slug: string, categories: string[]) => [...new Set(links(slug).filter(e => categories.includes(e.category)))]
const shared = computed(() => {
  const mine = new Set(links(a.value).map(e => e.slug))
  return [...new Set(links(b.value).filter(e => mine.has(e.slug)))]
})
</script>

<template>
  <h1>Compare worlds</h1>
  <p class="mb-4 text-mist">Cosmology, religion and politics are summarised for the major settings. The rest is drawn from recorded links.</p>
  <div class="mb-4 flex flex-wrap gap-2">
    <select v-model="a" class="field" aria-label="First universe"><option v-for="u in universes" :key="u.slug" :value="u.slug">{{ u.name }}</option></select>
    <select v-model="b" class="field" aria-label="Second universe"><option v-for="u in universes" :key="u.slug" :value="u.slug">{{ u.name }}</option></select>
  </div>
  <div class="card overflow-x-auto">
    <table class="w-full min-w-[36rem] text-left text-sm">
      <thead><tr><th></th><th class="p-2"><RouterLink :to="`/entity/${a}`">{{ atlas.entity(a)?.name }}</RouterLink></th><th class="p-2"><RouterLink :to="`/entity/${b}`">{{ atlas.entity(b)?.name }}</RouterLink></th></tr></thead>
      <tbody>
        <tr v-for="(d, i) in curated.dimensions" :key="d" class="border-t border-edge align-top">
          <th class="p-2">{{ d }}</th><td class="p-2">{{ worlds[a]?.[i] ?? 'Not yet written' }}</td><td class="p-2">{{ worlds[b]?.[i] ?? 'Not yet written' }}</td>
        </tr>
        <tr v-for="g in groups" :key="g.label" class="border-t border-edge align-top">
          <th class="p-2">{{ g.label }}</th>
          <td v-for="(slug, i) in [a, b]" :key="i" class="p-2">
            <RouterLink v-for="e in column(slug, g.categories)" :key="e.slug" :to="`/entity/${e.slug}`" class="chip mr-1 mb-1">{{ e.name }}</RouterLink>
            <span v-if="!column(slug, g.categories).length" class="text-mist">None recorded</span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <h2 class="mt-6">Common ground</h2>
  <p v-if="shared.length" class="flex flex-wrap gap-2"><RouterLink v-for="e in shared" :key="e.slug" class="btn" :to="`/entity/${e.slug}`">{{ e.name }}</RouterLink></p>
  <p v-else class="text-mist">No entry links directly to both. Try <RouterLink :to="{ path: '/discover', query: { from: a, to: b } }">tracing a path</RouterLink>.</p>
</template>
