<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { search } from '../lib/graph.ts'
import { CATEGORIES } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const router = useRouter()
const q = ref('')
const active = ref(-1)
const open = ref(false)
const hits = computed(() => search(atlas.entities, atlas.index, q.value, 8))

function go(slug?: string) {
  atlas.remember(q.value)
  open.value = false
  router.push(slug ? `/entity/${slug}` : { path: '/search', query: { q: q.value } })
}
function move(d: number) {
  active.value = hits.value.length ? (active.value + d + hits.value.length) % hits.value.length : -1
}
</script>

<template>
  <form class="relative" role="search" @submit.prevent="go(hits[active]?.slug)">
    <input v-model="q" class="field w-full" type="search" placeholder="Search the archive" aria-label="Search the archive" autocomplete="off"
      @input="active = -1; open = true" @focus="open = true" @blur="open = false"
      @keydown.down.prevent="move(1)" @keydown.up.prevent="move(-1)" @keydown.esc="open = false" />
    <ul v-if="open && hits.length" class="card absolute z-30 mt-1 w-full !p-1 text-sm shadow-xl">
      <li v-for="(h, i) in hits" :key="h.slug">
        <button type="button" class="block w-full rounded px-2 py-1 text-left hover:bg-edge" :class="{ 'bg-edge': i === active }" @mousedown.prevent="go(h.slug)">
          {{ h.name }} <span class="text-xs text-mist">{{ CATEGORIES[h.category].label }}</span>
        </button>
      </li>
    </ul>
  </form>
</template>
