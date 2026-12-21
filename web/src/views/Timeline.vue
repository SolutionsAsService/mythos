<script setup lang="ts">
import { computed, ref } from 'vue'
import { PERIODS, dateLabel, formatYear, entityPeriod, type Category, type Entity } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const layers: { id: string; label: string; categories: Category[] }[] = [
  { id: 'civ', label: 'Civilisations and events', categories: ['civ', 'evt'] },
  { id: 'rel', label: 'Religions and myth', categories: ['rel', 'myt'] },
  { id: 'wrk', label: 'Literary works', categories: ['wrk'] },
  { id: 'mov', label: 'Philosophy and art movements', categories: ['mov', 'art'] },
  { id: 'ppl', label: 'People', categories: ['aut', 'phi', 'his'] },
  { id: 'uni', label: 'Fictional universes and screen', categories: ['uni', 'flm', 'tv', 'gam'] },
]
const on = ref(['civ', 'rel', 'wrk', 'mov', 'uni'])
const zoom = ref(1)
const selected = ref('iron')

// Each period gets equal width, so recent centuries are not crushed against the ancient ones.
const bandWidth = computed(() => 170 * zoom.value)
const periods = PERIODS.filter(p => p.id !== 'prehistory')
function x(year: number) {
  const i = periods.findIndex(p => year < p.to)
  const p = periods[i < 0 ? periods.length - 1 : i]
  const end = p.id === 'contemporary' ? 2030 : p.to
  return (periods.indexOf(p) + Math.min(1, Math.max(0, (year - p.from) / (end - p.from)))) * bandWidth.value
}
const rows = computed(() => {
  let y = 34
  return layers.filter(l => on.value.includes(l.id)).map(l => {
    const lanes: number[] = []
    const items = atlas.entities.filter(e => l.categories.includes(e.category) && e.start !== null)
      .sort((a, b) => a.start! - b.start!)
      .map(e => {
        const left = x(e.start!)
        const width = e.name.length * 6 + 18
        let lane = lanes.findIndex(end => end < left)
        if (lane < 0) lane = lanes.push(0) - 1
        lanes[lane] = left + width
        return { e, left, lane, span: e.end !== null ? Math.max(4, x(e.end) - left) : 0 }
      })
    const row = { ...l, y, items, height: lanes.length * 18 + 24 }
    y += row.height
    return row
  })
})
const width = computed(() => periods.length * bandWidth.value + 220)
const height = computed(() => 40 + rows.value.reduce((n, r) => n + r.height, 0))

const period = computed(() => PERIODS.find(p => p.id === selected.value)!)
const within = computed(() => atlas.entities.filter(e => entityPeriod(e)?.id === selected.value))
const pick = (c: Category[]) => within.value.filter(e => c.includes(e.category))
const reach = (types: 'from' | 'to') => {
  const inside = new Set(within.value.map(e => e.slug))
  const out = new Set<Entity>()
  for (const r of atlas.relations) {
    if (['po', 'cr', 'as'].includes(r.type)) continue
    const [here, there] = types === 'from' ? [r.source, r.target] : [r.target, r.source]
    const other = atlas.entity(there)
    if (inside.has(here) && !inside.has(there) && other?.start != null && (types === 'from' ? other.start >= period.value.to : other.start < period.value.from)) out.add(other)
  }
  return [...out].slice(0, 24)
}
const panels = computed(() => [
  { t: 'Important works', l: pick(['wrk', 'flm', 'tv', 'gam', 'uni']) },
  { t: 'Important figures', l: pick(['aut', 'phi', 'his']) },
  { t: 'Cultural developments', l: pick(['mov', 'art', 'rel', 'evt', 'con']) },
  { t: 'Traditions and civilisations', l: pick(['myt', 'civ']) },
  { t: 'Earlier material it drew on', l: reach('to') },
  { t: 'Later influences', l: reach('from') },
])
</script>

<template>
  <h1>Timeline</h1>
  <p class="mb-3 text-mist">Bands are equal width, not to scale. A date is when a work was composed or published, when a person lived, or when a tradition is first attested. Oral traditions are usually far older than their first record.</p>
  <div class="mb-3 flex flex-wrap items-center gap-3 text-sm">
    <label v-for="l in layers" :key="l.id"><input v-model="on" type="checkbox" :value="l.id" /> {{ l.label }}</label>
    <label class="ml-auto">Zoom <input v-model.number="zoom" type="range" min="0.6" max="3" step="0.1" /></label>
  </div>
  <div class="card overflow-auto !p-0" style="max-height: 70vh">
    <svg :width="width" :height="height" role="group" aria-label="Timeline">
      <g v-for="(p, i) in periods" :key="p.id" class="cursor-pointer" tabindex="0" role="button" @click="selected = p.id" @keydown.enter="selected = p.id">
        <rect :x="i * bandWidth" y="0" :width="bandWidth" :height="height" :fill="selected === p.id ? '#c9a24b18' : i % 2 ? '#ffffff05' : 'transparent'" />
        <text :x="i * bandWidth + 6" y="20" fill="#e8dcc0" font-size="12">{{ p.name.length * 6 > bandWidth ? p.name.slice(0, Math.floor(bandWidth / 6.5)) + '…' : p.name }}</text>
        <title>{{ p.name }}: {{ formatYear(p.from) }} to {{ p.to > 2030 ? 'today' : formatYear(p.to) }}</title>
      </g>
      <g v-for="row in rows" :key="row.id">
        <line x1="0" :x2="width" :y1="row.y" :y2="row.y" stroke="#2c3444" />
        <text x="6" :y="row.y + 14" fill="#b9773f" font-size="11" letter-spacing="2">{{ row.label.toUpperCase() }}</text>
        <RouterLink v-for="it in row.items" :key="it.e.slug" :to="`/entity/${it.e.slug}`">
          <g :transform="`translate(${it.left},${row.y + 30 + it.lane * 18})`">
            <rect v-if="it.span" y="-9" :width="it.span" height="12" :fill="atlas.colorOf(it.e.category)" opacity=".2" />
            <circle cy="-3" r="3.5" :fill="atlas.colorOf(it.e.category)" />
            <text x="7" fill="#dcd6c8" font-size="11">{{ it.e.name }}</text>
            <title>{{ it.e.name }} — {{ dateLabel(it.e) }}: {{ formatYear(it.e.start) }}</title>
          </g>
        </RouterLink>
      </g>
    </svg>
  </div>

  <section class="parchment mt-6">
    <label class="text-sm">Period
      <select v-model="selected" class="rounded border border-copper px-2 py-1">
        <option v-for="p in PERIODS" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
    </label>
    <h2 class="mt-3">{{ period.name }}</h2>
    <p class="text-sm">{{ period.from <= -10000 ? 'Before writing' : formatYear(period.from) }} to {{ period.to > 2030 ? 'today' : formatYear(period.to) }}</p>
    <p>{{ period.context }}</p>
    <div class="mt-3 grid gap-4 md:grid-cols-2">
      <div v-for="p in panels" :key="p.t">
        <h3>{{ p.t }}</h3>
        <p v-if="!p.l.length" class="text-sm">None recorded.</p>
        <p class="text-sm"><RouterLink v-for="e in p.l" :key="e.slug" :to="`/entity/${e.slug}`" class="mr-3 inline-block">{{ e.name }}</RouterLink></p>
      </div>
    </div>
  </section>
</template>
