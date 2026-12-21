<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { other, search } from '../lib/graph.ts'
import { CATEGORIES, RELATION_TYPES, type Category } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const route = useRoute()
const router = useRouter()
const q = ref(String(route.query.q ?? ''))
const category = ref('')
watch(() => route.query.q, v => { q.value = String(v ?? '') })

const all = computed(() => search(atlas.entities, atlas.index, q.value, 120))
const results = computed(() => all.value.filter(e => !category.value || e.category === category.value))
const present = computed(() => [...new Set(all.value.map(e => e.category))] as Category[])
const related = computed(() => {
  const top = results.value[0]
  return top ? [...new Set(atlas.linksOf(top.slug).map(r => atlas.entity(other(r, top.slug))!.name))].slice(0, 8) : []
})
const preview = (slug: string) => atlas.linksOf(slug).filter(r => r.type !== 'po').slice(0, 3)
  .map(r => `${RELATION_TYPES[r.type].label}: ${atlas.entity(other(r, slug))!.name}`)
function submit(term = q.value) {
  q.value = term
  category.value = ''
  atlas.remember(term)
  router.replace({ query: { q: term } })
}
</script>

<template>
  <h1>Search</h1>
  <form class="my-3 flex flex-wrap gap-2" role="search" @submit.prevent="submit()">
    <input v-model="q" class="field min-w-0 flex-1" type="search" placeholder="Name, creator, culture, theme, work or relationship" aria-label="Search" />
    <select v-model="category" class="field" aria-label="Category">
      <option value="">All categories</option>
      <option v-for="c in present" :key="c" :value="c">{{ CATEGORIES[c].label }}</option>
    </select>
    <button class="btn">Search</button>
  </form>
  <p v-if="atlas.history.length" class="mb-3 flex flex-wrap gap-2 text-sm">
    Recent: <button v-for="h in atlas.history" :key="h" class="chip" @click="submit(h)">{{ h }}</button>
    <button class="chip" @click="atlas.history = []">Clear</button>
  </p>
  <p v-if="related.length" class="mb-4 flex flex-wrap gap-2 text-sm">Related: <button v-for="r in related" :key="r" class="chip" @click="submit(r)">{{ r }}</button></p>
  <p v-if="q && !results.length">Nothing found for “{{ q }}”.</p>
  <ul class="space-y-3">
    <li v-for="e in results" :key="e.slug" class="card">
      <p class="eyebrow">{{ CATEGORIES[e.category].label }}</p>
      <h3><RouterLink :to="`/entity/${e.slug}`">{{ e.name }}</RouterLink></h3>
      <p class="text-sm">{{ e.description }}</p>
      <p class="mt-1 flex flex-wrap gap-1"><span v-for="p in preview(e.slug)" :key="p" class="chip">{{ p }}</span></p>
    </li>
  </ul>
</template>
