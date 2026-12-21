<script setup lang="ts">
import { computed } from 'vue'
import { EVIDENCE, RELATION_TYPES, type Relation } from '../lib/model.ts'
import { useAtlas } from '../stores/atlas.ts'

const props = defineProps<{ relation: Relation }>()
const atlas = useAtlas()
const type = computed(() => RELATION_TYPES[props.relation.type])
const cited = computed(() => props.relation.sources.map(id => atlas.sourceById.get(id)).filter(s => s !== undefined))
</script>

<template>
  <div class="border-l-2 pl-3 text-sm" :style="{ borderColor: type.color }">
    <p>
      <RouterLink :to="`/entity/${relation.source}`">{{ atlas.entity(relation.source)?.name }}</RouterLink>
      <span class="mx-1 text-mist">{{ type.directed ? '→' : '↔' }}</span>
      <RouterLink :to="`/entity/${relation.target}`">{{ atlas.entity(relation.target)?.name }}</RouterLink>
    </p>
    <p class="flex flex-wrap gap-1">
      <span class="chip">{{ type.label }}</span>
      <span class="chip" :title="`Confidence ${EVIDENCE[relation.evidence].score}, derived from the evidence level`">{{ EVIDENCE[relation.evidence].label }}</span>
    </p>
    <p>{{ relation.description }}</p>
    <p class="text-xs text-mist">
      <template v-if="cited.length">
        Sources: <span v-for="(s, i) in cited" :key="s.id">{{ i ? '; ' : '' }}{{ s.author }}, <cite>{{ s.title }}</cite></span>
      </template>
      <template v-else-if="relation.type === 'po' || relation.type === 'cr'">Structural link (membership or authorship).</template>
      <template v-else>No source attached: read this as an interpretive or speculative link.</template>
    </p>
  </div>
</template>
