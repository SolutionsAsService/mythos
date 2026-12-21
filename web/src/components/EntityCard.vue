<script setup lang="ts">
import { computed } from 'vue'
import { CATEGORIES, formatYear } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const props = defineProps<{ slug: string }>()
const atlas = useAtlas()
const e = computed(() => atlas.entity(props.slug))
</script>

<template>
  <RouterLink v-if="e" :to="`/entity/${e.slug}`" class="card block !text-inherit hover:border-gold hover:!no-underline">
    <span class="eyebrow flex items-center gap-2">
      <span class="inline-block size-2 rounded-full" :style="{ background: atlas.colorOf(e.category) }" />
      {{ CATEGORIES[e.category].label }}
    </span>
    <h3 class="mt-1">{{ e.name }}</h3>
    <p class="text-sm text-mist">{{ e.description }}</p>
    <p class="mt-2 text-xs text-mist">
      <span v-if="e.start !== null">{{ formatYear(e.start) }} · </span>{{ atlas.linksOf(e.slug).length }} connections
    </p>
  </RouterLink>
</template>
