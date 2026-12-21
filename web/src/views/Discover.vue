<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import curated from '../../data/curated.json'
import RelationRow from '../components/RelationRow.vue'
import { shortestPath } from '../lib/graph.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const route = useRoute()
const router = useRouter()
const from = ref(String(route.query.from ?? 'norse-mythology'))
const to = ref(String(route.query.to ?? 'warhammer-40000'))
const speculative = ref(false)
const options = computed(() => [...atlas.entities].sort((a, b) => a.name.localeCompare(b.name)))
const path = computed(() => shortestPath(atlas.index, from.value, to.value, speculative.value))
const question = computed(() => curated.questions.find(q => q.from === from.value && q.to === to.value))
const weakest = computed(() => path.value?.filter(s => ['p', 'i', 'x'].includes(s.relation.evidence)).length ?? 0)

function connect(a: string, b: string) {
  from.value = a; to.value = b
  router.replace({ query: { from: a, to: b } })
  document.getElementById('path')?.scrollIntoView({ behavior: 'smooth' })
}
function surprise() {
  const pool = atlas.entities.filter(e => atlas.linksOf(e.slug).length > 2)
  const rand = () => pool[Math.floor(Math.random() * pool.length)].slug
  for (let i = 0; i < 20; i++) {
    const a = rand(), b = rand()
    if ((shortestPath(atlas.index, a, b)?.length ?? 0) >= 3) return connect(a, b)
  }
}
onMounted(() => nextTick(() => route.hash && document.querySelector(route.hash)?.scrollIntoView()))
</script>

<template>
  <h1>Discover</h1>
  <p class="mb-4 text-mist">Pick two entries and the atlas traces the shortest recorded route between them.</p>
  <div id="path" class="card">
    <h2>Show me how these are connected</h2>
    <div class="flex flex-wrap items-center gap-2">
      <select v-model="from" class="field" aria-label="From"><option v-for="e in options" :key="e.slug" :value="e.slug">{{ e.name }}</option></select>
      <span>to</span>
      <select v-model="to" class="field" aria-label="To"><option v-for="e in options" :key="e.slug" :value="e.slug">{{ e.name }}</option></select>
      <button class="btn" @click="connect(to, from)">Swap</button>
      <button class="btn" @click="surprise">Surprise me</button>
      <label class="text-sm"><input v-model="speculative" type="checkbox" /> Allow speculative links</label>
    </div>
    <p v-if="question" class="mt-3 font-serif text-lg">{{ question.q }} {{ question.note }}</p>
    <template v-if="path?.length">
      <p class="mt-3 text-sm text-mist">
        {{ path.length }} steps. <template v-if="weakest">{{ weakest }} of them are plausible, interpretive or speculative. </template>
        A path shows that links exist. It does not show that the first entry influenced the last.
      </p>
      <ol class="mt-3 space-y-4">
        <li v-for="(s, i) in path" :key="s.relation.id">
          <p class="eyebrow">Step {{ i + 1 }}: {{ atlas.entity(s.from)?.name }} to {{ atlas.entity(s.to)?.name }}</p>
          <RelationRow :relation="s.relation" />
        </li>
      </ol>
    </template>
    <p v-else-if="path" class="mt-3">Those are the same entry.</p>
    <p v-else class="mt-3">No recorded route connects these. Try allowing speculative links.</p>
  </div>

  <h2 class="mt-10">Questions to start from</h2>
  <ul class="grid gap-3 md:grid-cols-2">
    <li v-for="q in curated.questions" :key="q.q" class="card"><button class="text-left text-gold" @click="connect(q.from, q.to)">{{ q.q }}</button></li>
  </ul>

  <h2 class="mt-10">Influence trails</h2>
  <p class="mb-3 text-sm text-mist">Curated reading routes. Arrows show reading order, not always the direction of influence.</p>
  <div v-for="t in curated.trails" :id="t.id" :key="t.id" class="card mb-3">
    <h3>{{ t.title }}</h3>
    <p class="text-sm text-mist">{{ t.summary }}</p>
    <p class="mt-2 flex flex-wrap items-center gap-2">
      <template v-for="(s, i) in t.steps" :key="s"><span v-if="i">→</span><RouterLink :to="`/entity/${s}`">{{ atlas.entity(s)?.name }}</RouterLink></template>
    </p>
  </div>
</template>
