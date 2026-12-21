<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import curated from '../../data/curated.json'
import EntityCard from '../components/EntityCard.vue'
import { fold } from '../lib/graph.ts'
import { CATEGORIES, PERIODS, entityPeriod, type Category } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const props = defineProps<{ section: 'cultures' | 'library' | 'archetypes' | 'creators' }>()
const atlas = useAtlas()
const sections = {
  cultures: { title: 'Cultures', intro: 'Civilisations, religions and mythic traditions, each on its own terms. A resemblance between two does not make them interchangeable.', categories: ['myt', 'civ', 'rel', 'dei', 'leg'] },
  library: { title: 'Library', intro: 'Books, films, games, franchises and fictional universes.', categories: ['wrk', 'uni', 'flm', 'tv', 'gam', 'chr'] },
  archetypes: { title: 'Archetypes', intro: 'Recurring characters, narrative structures, themes and symbols. These are analytical lenses, not claims of influence, and a weak fit is marked as weak.', categories: ['arc', 'con'] },
  creators: { title: 'Creators', intro: 'Authors, film-makers, designers, philosophers and historians.', categories: ['aut', 'phi', 'his', 'mov', 'art'] },
} satisfies Record<string, { title: string; intro: string; categories: Category[] }>
const info = computed(() => sections[props.section])
const category = ref('')
const period = ref('')
const q = ref('')
const page = ref(1)
const size = 24
watch([category, period, q], () => { page.value = 1 })

const list = computed(() => atlas.entities
  .filter(e => (info.value.categories as Category[]).includes(e.category))
  .filter(e => !category.value || (category.value.startsWith('tag:') ? e.tags.includes(category.value.slice(4)) : e.category === category.value))
  .filter(e => !period.value || entityPeriod(e)?.id === period.value)
  .filter(e => !q.value || fold(`${e.name} ${e.region} ${e.tags.join(' ')} ${e.description}`).includes(fold(q.value)))
  .sort((a, b) => atlas.linksOf(b.slug).length - atlas.linksOf(a.slug).length || a.name.localeCompare(b.name)))
const pages = computed(() => Math.max(1, Math.ceil(list.value.length / size)))
const shown = computed(() => list.value.slice((page.value - 1) * size, page.value * size))
</script>

<template>
  <h1>{{ info.title }}</h1>
  <p class="mb-4 max-w-3xl text-mist">{{ info.intro }}</p>
  <div class="mb-4 flex flex-wrap gap-2">
    <input v-model="q" class="field" placeholder="Filter by name, region, theme" aria-label="Filter" />
    <select v-model="category" class="field" aria-label="Category">
      <option value="">All categories</option>
      <option v-for="c in info.categories" :key="c" :value="c">{{ CATEGORIES[c as Category].label }}</option>
      <template v-if="section === 'archetypes'">
        <option value="tag:character">Character archetypes</option><option value="tag:structure">Narrative structures</option><option value="tag:theme">Themes</option>
      </template>
    </select>
    <select v-if="section !== 'archetypes'" v-model="period" class="field" aria-label="Period">
      <option value="">All periods</option>
      <option v-for="p in PERIODS" :key="p.id" :value="p.id">{{ p.name }}</option>
    </select>
    <span class="self-center text-sm text-mist">{{ list.length }} entries</span>
  </div>
  <div class="grid-cards"><EntityCard v-for="e in shown" :key="e.slug" :slug="e.slug" /></div>
  <p v-if="!list.length">Nothing matches those filters.</p>
  <nav v-if="pages > 1" class="mt-4 flex items-center gap-3" aria-label="Pages">
    <button class="btn" :disabled="page === 1" @click="page--">Previous</button>
    <span class="text-sm">Page {{ page }} of {{ pages }}</span>
    <button class="btn" :disabled="page === pages" @click="page++">Next</button>
  </nav>

  <template v-if="section === 'cultures'">
    <h2 class="mt-10">One idea, several cultures</h2>
    <div v-for="c in curated.comparisons" :key="c.title" class="card overflow-x-auto">
      <h3>{{ c.title }}</h3>
      <table class="mt-2 w-full min-w-[40rem] text-left text-sm">
        <thead><tr><th></th><th v-for="s in c.entities" :key="s" class="p-2"><RouterLink :to="`/entity/${s}`">{{ atlas.entity(s)?.name }}</RouterLink></th></tr></thead>
        <tbody><tr v-for="r in c.rows" :key="r.label" class="border-t border-edge align-top"><th class="p-2">{{ r.label }}</th><td v-for="(v, i) in r.values" :key="i" class="p-2">{{ v }}</td></tr></tbody>
      </table>
      <p class="mt-2 text-xs text-mist">A brief editorial summary. Each tradition holds more variety than one cell can carry.</p>
    </div>
  </template>
  <template v-if="section === 'archetypes'">
    <h2 class="mt-10">How myths are built</h2>
    <p class="flex flex-wrap gap-2"><RouterLink v-for="m in curated.mythBuilding" :key="m.title" class="btn" :to="`/entity/${m.link}`">{{ m.title }}</RouterLink></p>
  </template>
</template>
