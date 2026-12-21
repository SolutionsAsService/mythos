<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NetworkGraph from '../components/NetworkGraph.vue'
import RelationRow from '../components/RelationRow.vue'
import { neighbourhood, other, search } from '../lib/graph.ts'
import { CATEGORIES, EVIDENCE, PERIODS, RELATION_TYPES, entityPeriod, type Category, type Relation, type RelationCode } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const route = useRoute()
const router = useRouter()

const selected = ref(String(route.query.node ?? 'tolkien'))
const depth = ref(1) // 0 means the entire network
const expanded = ref<string[]>([])
const hiddenTypes = ref<RelationCode[]>([])
const hiddenCategories = ref<Category[]>([])
const period = ref('')
const labels = ref(true)
const descriptions = ref(false)
const hideUnrelated = ref(true)
const focus = ref(false)
const query = ref('')
const graph = ref<InstanceType<typeof NetworkGraph>>()
const shell = ref<HTMLElement>()

const allowed = (slug: string) => {
  const e = atlas.entity(slug)!
  if (slug === selected.value) return true
  if (hiddenCategories.value.includes(e.category)) return false
  return !period.value || entityPeriod(e)?.id === period.value
}
const allowRelation = (r: Relation) => !hiddenTypes.value.includes(r.type) && allowed(r.source) && allowed(r.target)
const nodes = computed(() => {
  if (!atlas.entity(selected.value)) selected.value = atlas.entities[0]?.slug ?? ''
  if (depth.value === 0 || !hideUnrelated.value) return atlas.entities.filter(e => allowed(e.slug)).map(e => e.slug)
  const set = neighbourhood(atlas.index, [selected.value], depth.value, allowRelation)
  for (const s of neighbourhood(atlas.index, expanded.value, 1, allowRelation)) set.add(s)
  return [...set]
})
const relations = computed(() => {
  const set = new Set(nodes.value)
  return atlas.relations.filter(r => r.status !== 'rejected' && set.has(r.source) && set.has(r.target) && allowRelation(r))
})
const details = computed(() => atlas.entity(selected.value))
const links = computed(() => atlas.linksOf(selected.value).filter(allowRelation))
const matches = computed(() => search(atlas.entities, atlas.index, query.value, 6))
const huge = computed(() => nodes.value.length > 200)

function choose(slug: string) {
  selected.value = slug
  query.value = ''
  router.replace({ query: { node: slug } })
}
function expand() {
  if (!expanded.value.includes(selected.value)) expanded.value.push(selected.value)
}
function reset() {
  expanded.value = []; hiddenTypes.value = []; hiddenCategories.value = []; period.value = ''; depth.value = 1
  graph.value?.fit()
}
function expandAll() {
  expanded.value = [...new Set([...expanded.value, selected.value, ...links.value.map(r => other(r, selected.value))])]
}
function toggle<T>(list: T[], v: T) {
  const i = list.indexOf(v)
  i < 0 ? list.push(v) : list.splice(i, 1)
}
const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : shell.value?.requestFullscreen?.())
</script>

<template>
  <h1>The Atlas</h1>
  <p class="mb-4 text-mist">Select a node to read its links. Double-click to open its page. Scroll or pinch to zoom, drag to pan.</p>

  <div ref="shell" class="bg-night">
    <div class="mb-2 flex flex-wrap items-center gap-2">
      <div class="relative">
        <input v-model="query" class="field" placeholder="Find in graph" aria-label="Find in graph" @keydown.enter="matches[0] && choose(matches[0].slug)" />
        <ul v-if="matches.length" class="card absolute z-20 mt-1 w-64 !p-1 text-sm">
          <li v-for="m in matches" :key="m.slug"><button class="block w-full px-2 py-1 text-left hover:bg-edge" @click="choose(m.slug)">{{ m.name }}</button></li>
        </ul>
      </div>
      <label class="text-sm">Depth
        <select v-model.number="depth" class="field">
          <option :value="1">Direct connections</option><option :value="2">Two degrees</option>
          <option :value="3">Three degrees</option><option :value="0">Entire network</option>
        </select>
      </label>
      <label class="text-sm">Period
        <select v-model="period" class="field">
          <option value="">All periods</option>
          <option v-for="p in PERIODS" :key="p.id" :value="p.id">{{ p.name }}</option>
        </select>
      </label>
      <button class="btn" aria-label="Zoom in" @click="graph?.zoomBy(1.3)">＋</button>
      <button class="btn" aria-label="Zoom out" @click="graph?.zoomBy(1 / 1.3)">－</button>
      <button class="btn" @click="reset">Reset view</button>
      <button class="btn" @click="expandAll">Expand all connections</button>
      <button class="btn" @click="focus = !focus">{{ focus ? 'Leave focus' : 'Focus mode' }}</button>
      <button class="btn" @click="fullscreen">Fullscreen</button>
      <button class="btn" @click="graph?.exportSvg()">SVG</button>
      <button class="btn" @click="graph?.exportPng()">PNG</button>
    </div>
    <div class="mb-2 flex flex-wrap gap-3 text-sm">
      <label><input v-model="labels" type="checkbox" /> Labels</label>
      <label><input v-model="descriptions" type="checkbox" /> Relationship descriptions</label>
      <label><input v-model="hideUnrelated" type="checkbox" /> Hide unrelated nodes</label>
      <span class="text-mist">{{ nodes.length }} nodes, {{ relations.length }} links</span>
    </div>

    <div class="grid gap-3" :class="focus ? '' : 'lg:grid-cols-[1fr_22rem]'">
      <div class="card !p-0">
        <NetworkGraph ref="graph" :nodes="nodes" :relations="relations" :selected="selected" :labels="labels && (!huge || depth !== 0)"
          :descriptions="descriptions" height="min(70vh, 42rem)" @select="choose" @open="s => router.push(`/entity/${s}`)" />
      </div>
      <aside v-if="details && !focus" class="card max-h-[min(70vh,42rem)] overflow-y-auto" aria-live="polite">
        <p class="eyebrow">{{ CATEGORIES[details.category].label }}</p>
        <h2>{{ details.name }}</h2>
        <p class="text-sm">{{ details.description }}</p>
        <div class="my-3 flex flex-wrap gap-2">
          <RouterLink class="btn" :to="`/entity/${details.slug}`">Open page</RouterLink>
          <button class="btn" @click="expand">Expand connections</button>
        </div>
        <div class="space-y-3"><RelationRow v-for="r in links" :key="r.id" :relation="r" /></div>
      </aside>
    </div>
  </div>

  <div class="mt-4 grid gap-3 md:grid-cols-2">
    <details class="card" open>
      <summary>Relationship types</summary>
      <label v-for="(t, code) in RELATION_TYPES" :key="code" class="mr-3 inline-block text-sm">
        <input type="checkbox" :checked="!hiddenTypes.includes(code)" @change="toggle(hiddenTypes, code)" />
        <span class="mx-1 inline-block h-0.5 w-4 align-middle" :style="{ background: t.color }" />{{ t.label }}
      </label>
      <p class="mt-2 text-xs text-mist">Dashed lines are interpretive, dotted lines speculative. Evidence levels: {{ Object.values(EVIDENCE).map(e => e.label).join(', ') }}.</p>
    </details>
    <details class="card">
      <summary>Categories and colours</summary>
      <span v-for="(c, code) in CATEGORIES" :key="code" class="mr-3 inline-flex items-center gap-1 text-sm">
        <input type="checkbox" :checked="!hiddenCategories.includes(code)" :aria-label="`Show ${c.label}`" @change="toggle(hiddenCategories, code)" />
        <input type="color" class="size-5 bg-transparent" :value="atlas.colorOf(code)" :aria-label="`Colour for ${c.label}`" @input="atlas.colors[code] = ($event.target as HTMLInputElement).value" />
        {{ c.label }}
      </span>
      <p><button class="btn mt-2" @click="atlas.colors = {}">Restore colours</button></p>
    </details>
  </div>
</template>
