<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import curated from '../../data/curated.json'
import EntityCard from '../components/EntityCard.vue'
import NetworkGraph from '../components/NetworkGraph.vue'
import RelationRow from '../components/RelationRow.vue'
import { neighbourhood, other } from '../lib/graph.ts'
import { CATEGORIES, RELATION_TYPES, dateLabel, formatYear, entityPeriod, type Entity, type Relation } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const props = defineProps<{ slug: string }>()
const atlas = useAtlas()
const router = useRouter()
const pick = ref('')

const e = computed(() => atlas.entity(props.slug))
watchEffect(() => { document.title = `${e.value?.name ?? 'Not found'} — Mythos Atlas` })
const links = computed(() => atlas.linksOf(props.slug))
const neighbours = computed(() => [...new Set(links.value.map(r => other(r, props.slug)))].map(s => atlas.entity(s)!))
const creators = computed(() => links.value.filter(r => r.type === 'cr' && r.target === props.slug).map(r => atlas.entity(r.source)!))
const period = computed(() => (e.value ? entityPeriod(e.value) : null))
const incoming = computed(() => links.value.filter(r => r.target === props.slug && RELATION_TYPES[r.type].influence && r.type !== 'cr'))
const outgoing = computed(() => links.value.filter(r => r.source === props.slug && RELATION_TYPES[r.type].influence && r.type !== 'cr'))
const structural = computed(() => links.value.filter(r => r.type === 'po' || r.type === 'cr'))
const comparisons = computed(() => links.value.filter(r => ['ss', 'tp', 'as', 'sc'].includes(r.type)))
const by = (...c: Entity['category'][]) => neighbours.value.filter(n => c.includes(n.category))
const figures = computed(() => by('dei', 'leg', 'his', 'phi', 'aut', 'chr'))
const concepts = computed(() => by('arc', 'con', 'mov', 'rel'))
const works = computed(() => by('wrk', 'flm', 'tv', 'gam', 'uni'))
const chronology = computed(() => [e.value!, ...neighbours.value].filter(n => n.start !== null).sort((a, b) => a.start! - b.start!))
const cited = computed(() => [...new Set(links.value.flatMap(r => r.sources))].map(id => atlas.sourceById.get(id)).filter(s => s !== undefined))
const further = computed(() => {
  const two = neighbourhood(atlas.index, [props.slug], 2)
  const direct = neighbourhood(atlas.index, [props.slug], 1)
  const shared = (s: string) => atlas.linksOf(s).filter(r => direct.has(other(r, s))).length
  return [...two].filter(s => !direct.has(s)).sort((a, b) => shared(b) - shared(a)).slice(0, 6)
})
const graphNodes = computed(() => [props.slug, ...neighbours.value.map(n => n.slug)])
const graphLinks = computed<Relation[]>(() => links.value)
const world = computed(() => (curated.worlds as Record<string, string[]>)[props.slug])
const sections = computed(() => [
  { title: 'Origins and influences', list: incoming.value, empty: 'No incoming influence is recorded. That is a gap in this atlas, not proof that there was none.' },
  { title: 'Later influence', list: outgoing.value, empty: 'No later influence is recorded yet.' },
  { title: 'Parallels and interpretations', list: comparisons.value, empty: 'None recorded.' },
  { title: 'Membership and authorship', list: structural.value, empty: 'None recorded.' },
])
function save() {
  if (pick.value === 'new') atlas.createCollection(`Trail: ${e.value!.name}`, [props.slug])
  else if (pick.value) atlas.addToCollection(pick.value, props.slug)
}
const saved = computed(() => atlas.collections.filter(c => c.entries.some(x => x.slug === props.slug)).map(c => c.name))
</script>

<template>
  <div v-if="!e">
    <h1>Not in the atlas</h1>
    <p>There is no entry called “{{ slug }}”. <RouterLink to="/search">Search the archive</RouterLink>.</p>
  </div>
  <article v-else>
    <header class="parchment">
      <p class="eyebrow">{{ CATEGORIES[e.category].label }}</p>
      <h1 class="!text-ink">{{ e.name }}</h1>
      <img v-if="e.image" :src="e.image" alt="" class="my-2 max-h-64 rounded" />
      <dl class="mt-2 grid gap-x-6 text-sm sm:grid-cols-2">
        <div v-if="creators.length"><dt class="inline font-semibold">Creator: </dt><dd class="inline"><RouterLink v-for="(c, i) in creators" :key="c.slug" :to="`/entity/${c.slug}`">{{ i ? ', ' : '' }}{{ c.name }}</RouterLink></dd></div>
        <div><dt class="inline font-semibold">{{ dateLabel(e) }}: </dt><dd class="inline">{{ formatYear(e.start) }}<template v-if="e.end !== null"> – {{ formatYear(e.end) }}</template></dd></div>
        <div v-if="e.region"><dt class="inline font-semibold">Cultural context: </dt><dd class="inline">{{ e.region }}</dd></div>
        <div v-if="period"><dt class="inline font-semibold">Period: </dt><dd class="inline">{{ period.name }}</dd></div>
      </dl>
      <p class="mt-2"><span v-for="t in e.tags" :key="t" class="chip mr-1 !border-copper !text-ink">{{ t }}</span></p>
    </header>

    <div class="my-4 flex flex-wrap items-center gap-2">
      <RouterLink class="btn" :to="{ path: '/atlas', query: { node: e.slug } }">Open in the Atlas</RouterLink>
      <RouterLink class="btn" :to="{ path: '/discover', query: { from: e.slug } }">Connect to…</RouterLink>
      <select v-model="pick" class="field" aria-label="Save to collection">
        <option value="">Save to collection…</option>
        <option value="new">New collection</option>
        <option v-for="c in atlas.collections" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
      <button class="btn" :disabled="!pick" @click="save">Save</button>
      <span v-if="saved.length" class="text-sm text-mist">Saved in {{ saved.join(', ') }}</span>
    </div>

    <h2>Overview</h2>
    <p class="max-w-3xl">{{ e.description }}</p>

    <template v-if="period">
      <h2 class="mt-8">Historical context</h2>
      <p class="max-w-3xl">{{ period.context }}</p>
    </template>

    <template v-if="world">
      <h2 class="mt-8">How this world is built</h2>
      <dl class="grid gap-3 sm:grid-cols-2">
        <div v-for="(d, i) in curated.dimensions" :key="d" class="card"><dt class="eyebrow">{{ d }}</dt><dd>{{ world[i] }}</dd></div>
      </dl>
    </template>

    <h2 class="mt-8">Influence network</h2>
    <div class="card !p-0">
      <NetworkGraph :nodes="graphNodes" :relations="graphLinks" :selected="e.slug" :dim-others="false" height="26rem"
        @select="s => s !== slug && router.push(`/entity/${s}`)" />
    </div>

    <section v-for="s in sections" :key="s.title" class="mt-8">
      <h2>{{ s.title }}</h2>
      <p v-if="!s.list.length" class="text-mist">{{ s.empty }}</p>
      <div class="grid gap-3 md:grid-cols-2"><RelationRow v-for="r in s.list" :key="r.id" :relation="r" /></div>
    </section>

    <section v-for="g in [{ t: 'Important figures', l: figures }, { t: 'Important concepts', l: concepts }, { t: 'Connected works', l: works }]" :key="g.t" class="mt-8">
      <template v-if="g.l.length">
        <h2>{{ g.t }}</h2>
        <p class="flex flex-wrap gap-2"><RouterLink v-for="n in g.l" :key="n.slug" class="btn" :to="`/entity/${n.slug}`">{{ n.name }}</RouterLink></p>
      </template>
    </section>

    <section v-if="chronology.length > 1" class="mt-8">
      <h2>Timeline</h2>
      <p class="mb-2 text-sm text-mist">Dates of composition, publication, life or attestation. These are not in-world dates.</p>
      <ol class="border-l border-gold pl-4">
        <li v-for="n in chronology" :key="n.slug" :class="{ 'font-semibold': n.slug === e.slug }">
          <span class="inline-block w-24 text-sm text-mist">{{ formatYear(n.start) }}</span>
          <RouterLink :to="`/entity/${n.slug}`">{{ n.name }}</RouterLink>
        </li>
      </ol>
    </section>

    <section class="mt-8">
      <h2>Sources</h2>
      <p v-if="!cited.length" class="text-mist">No source is attached to this entry's links yet.</p>
      <ul class="list-disc pl-5 text-sm">
        <li v-for="s in cited" :key="s.id">{{ s.author }}, <cite>{{ s.title }}</cite> ({{ formatYear(s.year) }}), {{ s.publisher }}. <span class="text-mist">{{ s.notes }}</span></li>
      </ul>
    </section>

    <section v-if="further.length" class="mt-8">
      <h2>Further exploration</h2>
      <div class="grid-cards"><EntityCard v-for="s in further" :key="s" :slug="s" /></div>
    </section>
  </article>
</template>
