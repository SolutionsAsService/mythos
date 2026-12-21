<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import SearchBox from './components/SearchBox.vue'
import { useAtlas } from './stores/atlas.ts'

const atlas = useAtlas()
const router = useRouter()
const open = ref(false)
router.afterEach(() => { open.value = false })
onMounted(atlas.init)
const nav = ['atlas', 'timeline', 'cultures', 'library', 'archetypes', 'creators', 'discover', 'collections']
</script>

<template>
  <a href="#main" class="sr-only focus:not-sr-only">Skip to content</a>
  <header class="border-b border-edge">
    <div class="wrap flex flex-wrap items-center gap-x-5 gap-y-2 py-3">
      <RouterLink to="/" class="font-serif text-2xl font-semibold tracking-wide !text-parchment">Mythos Atlas</RouterLink>
      <button class="btn ml-auto lg:hidden" :aria-expanded="open" @click="open = !open">Menu</button>
      <nav aria-label="Sections" class="w-full flex-wrap gap-x-4 gap-y-1 text-xs uppercase tracking-widest lg:flex lg:w-auto" :class="open ? 'flex' : 'hidden'">
        <RouterLink v-for="n in nav" :key="n" :to="`/${n}`" class="!text-mist" active-class="!text-gold">{{ n }}</RouterLink>
      </nav>
      <SearchBox class="w-full lg:ml-auto lg:w-60" />
    </div>
  </header>
  <main id="main" class="wrap py-8">
    <div v-if="atlas.error" class="card">
      <p>{{ atlas.error }}</p>
      <button class="btn mt-2" @click="atlas.init">Try again</button>
    </div>
    <p v-else-if="!atlas.ready" role="status">Opening the archive…</p>
    <RouterView v-else :key="$route.path" />
  </main>
  <footer class="mt-12 border-t border-edge py-6 text-sm text-mist">
    <div class="wrap flex flex-wrap gap-4">
      <span>Mythos Atlas</span>
      <RouterLink to="/about">Method and fine print</RouterLink>
      <RouterLink to="/sources">Sources</RouterLink>
      <RouterLink to="/compare">Compare worlds</RouterLink>
      <RouterLink to="/admin">Editorial desk</RouterLink>
    </div>
  </footer>
</template>
