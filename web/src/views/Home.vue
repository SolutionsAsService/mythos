<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import curated from '../../data/curated.json'
import EntityCard from '../components/EntityCard.vue'
import NetworkGraph from '../components/NetworkGraph.vue'
import { neighbourhood } from '../lib/graph.ts'
import { PERIODS } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const router = useRouter()
const seeds = ['greek-mythology', 'norse-mythology', 'tolkien', 'shakespeare', 'dune', 'warhammer-40000', 'star-wars']
const selected = ref('tolkien')
const nodes = computed(() => {
  const near = neighbourhood(atlas.index, seeds, 1, r => r.type !== 'po' && r.type !== 'as' && r.evidence === 'w')
  return [...near]
})
const links = computed(() => atlas.relations.filter(r => r.type !== 'po'))
const creatorsInfluences = (slug: string) =>
  atlas.linksOf(slug).filter(r => r.target === slug && r.type !== 'cr' && r.type !== 'po').slice(0, 4).map(r => atlas.entity(r.source)?.name).join(', ')
</script>

<template>
  <section class="relative overflow-hidden py-12 text-center">
    <svg class="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-25" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#c9a24b" stroke-width=".7">
        <circle v-for="r in [60, 110, 160, 230, 320]" :key="r" cx="400" cy="200" :r="r" />
        <ellipse cx="400" cy="200" rx="300" ry="110" transform="rotate(-18 400 200)" />
        <path v-for="i in 24" :key="i" d="M400 40V54" :transform="`rotate(${i * 15} 400 200)`" />
        <path d="M120 90 190 140 240 80 310 120M560 300 610 250 690 290 730 210" />
      </g>
      <g fill="#e8dcc0"><circle v-for="p in ['120,90', '190,140', '240,80', '310,120', '560,300', '610,250', '690,290', '730,210']" :key="p" :cx="p.split(',')[0]" :cy="p.split(',')[1]" r="3" /></g>
    </svg>
    <p class="eyebrow">An atlas of human imagination</p>
    <h1 class="hero-title mt-3">EVERY STORY <em>HAS AN ORIGIN.</em></h1>
    <div class="ornament" aria-hidden="true">◆</div>
    <p class="mx-auto mt-4 max-w-2xl font-serif text-2xl italic">Explore the interconnected mythology, literature, philosophy, and imagination that shaped the worlds we know.</p>
    <p class="mt-6 flex flex-wrap justify-center gap-3">
      <RouterLink class="btn btn-solid" to="/atlas">EXPLORE THE ATLAS</RouterLink>
      <RouterLink class="btn" to="/discover">DISCOVER A CONNECTION</RouterLink>
    </p>
    <p class="mt-4 text-sm text-mist">{{ atlas.entities.length }} entries · {{ atlas.relations.length }} classified links · {{ atlas.sources.length }} sources</p>
  </section>

  <section>
    <h2>The map in miniature</h2>
    <p class="mb-2 text-sm text-mist">Well documented links around seven landmarks. Select a node; double-click to read about it.</p>
    <div class="card !p-0">
      <NetworkGraph :nodes="nodes" :relations="links" :selected="selected" height="30rem" @select="s => (selected = s)" @open="s => router.push(`/entity/${s}`)" />
    </div>
    <p class="mt-2"><RouterLink :to="`/entity/${selected}`">Read about {{ atlas.entity(selected)?.name }} →</RouterLink></p>
  </section>

  <section class="mt-12">
    <h2>Mythological traditions</h2>
    <div class="grid-cards"><EntityCard v-for="s in curated.featuredTraditions" :key="s" :slug="s" /></div>
  </section>

  <section class="mt-12">
    <h2>The evolution of storytelling</h2>
    <ol class="flex gap-3 overflow-x-auto pb-2">
      <li v-for="p in PERIODS" :key="p.id" class="card w-56 shrink-0 !border-t-gold">
        <p class="eyebrow">{{ p.name }}</p><p class="text-sm text-mist">{{ p.context }}</p>
      </li>
    </ol>
    <RouterLink to="/timeline">Open the timeline →</RouterLink>
  </section>

  <section class="mt-12">
    <h2>Fictional universes</h2>
    <div class="grid-cards"><EntityCard v-for="s in curated.featuredUniverses" :key="s" :slug="s" /></div>
  </section>

  <section class="mt-12">
    <h2>Creators and what shaped them</h2>
    <div class="grid-cards">
      <RouterLink v-for="s in curated.featuredCreators" :key="s" class="parchment block hover:!no-underline" :to="`/entity/${s}`">
        <h3>{{ atlas.entity(s)?.name }}</h3>
        <p class="text-sm !text-ink">{{ creatorsInfluences(s) ? `Drew on: ${creatorsInfluences(s)}` : atlas.entity(s)?.description }}</p>
      </RouterLink>
    </div>
  </section>

  <section class="mt-12">
    <h2>Unexpected connections</h2>
    <ul class="grid gap-3 md:grid-cols-2">
      <li v-for="q in curated.questions" :key="q.q" class="card"><RouterLink :to="{ path: '/discover', query: { from: q.from, to: q.to } }">{{ q.q }}</RouterLink></li>
    </ul>
  </section>

  <section class="mt-12">
    <h2>Recently added</h2>
    <div class="grid-cards"><EntityCard v-for="s in curated.recent" :key="s" :slug="s" /></div>
  </section>

  <section class="mt-12">
    <h2>Exploration trails</h2>
    <div class="grid-cards">
      <RouterLink v-for="t in curated.trails" :key="t.id" class="card block" :to="{ path: '/discover', hash: `#${t.id}` }">
        <h3>{{ t.title }}</h3><p class="text-sm text-mist">{{ t.summary }}</p>
      </RouterLink>
    </div>
  </section>
</template>
