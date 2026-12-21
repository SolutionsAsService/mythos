<script setup lang="ts">
import { computed } from 'vue'
import { formatYear } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const atlas = useAtlas()
const uses = computed(() => {
  const n = new Map<string, number>()
  for (const r of atlas.relations) for (const s of r.sources) n.set(s, (n.get(s) ?? 0) + 1)
  return n
})
const list = computed(() => [...atlas.sources].sort((a, b) => a.author.localeCompare(b.author)))
</script>

<template>
  <h1>Sources</h1>
  <p class="mb-4 max-w-3xl text-mist">
    Works that the atlas cites. Citations are at the level of the whole work, without page references, and have not yet been
    checked line by line against the texts. Treat them as where to look, and tell an editor where they fall short.
  </p>
  <ul class="space-y-2">
    <li v-for="s in list" :key="s.id" class="card text-sm">
      {{ s.author }}, <cite class="font-serif text-lg">{{ s.title }}</cite> ({{ formatYear(s.year) }}). {{ s.publisher }}.
      <span class="chip">{{ s.type }}</span>
      <span class="block text-mist">{{ s.notes }} Cited by {{ uses.get(s.id) ?? 0 }} links.</span>
    </li>
  </ul>
</template>
