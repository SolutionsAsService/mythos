<script setup lang="ts">
import { EVIDENCE, RELATION_TYPES } from '../lib/model.ts'
</script>

<template>
  <h1>Method and fine print</h1>
  <div class="max-w-3xl space-y-4">
    <p>Not every similarity is an influence. Every link in this atlas is classified, and carries an evidence level.</p>
    <h2>Relationship types</h2>
    <ul class="list-disc pl-5"><li v-for="t in RELATION_TYPES" :key="t.key">{{ t.label }}</li></ul>
    <p><strong>Belongs to</strong> and <strong>Created or wrote</strong> are structural links. They record membership and authorship, not influence.</p>
    <h2>Evidence levels</h2>
    <ul class="list-disc pl-5">
      <li v-for="e in EVIDENCE" :key="e.label">{{ e.label }} (confidence score {{ e.score }})</li>
    </ul>
    <p>The score is derived from the level. It is not a measurement.</p>
    <h2>Limits of the seed data</h2>
    <p>The starting dataset was compiled with AI assistance from general scholarly knowledge. No link has yet been reviewed by a human editor or checked against the cited pages, and every link is marked unreviewed. Dates, especially ancient ones, are approximate. Verify before relying on anything here in research.</p>
    <h2>Living traditions</h2>
    <p>Many traditions mapped here are practised today. “Mythology” describes their narratives as a subject of study and passes no judgement on belief.</p>
    <h2>Franchises and copyright</h2>
    <p>Descriptions are original summaries. Names of books, films, games and franchises belong to their owners. This project is not affiliated with or endorsed by any of them, and uses no franchise artwork.</p>
    <h2>Your data</h2>
    <p>Collections, search history, colour choices and editorial drafts stay in your browser's local storage. The site has no accounts, analytics or tracking.</p>
  </div>
</template>
