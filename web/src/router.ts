import { createRouter, createWebHistory } from 'vue-router'
import { rootUrl } from './lib/root.ts'
import Home from './views/Home.vue'

export const router = createRouter({
  history: createWebHistory(rootUrl.pathname),
  scrollBehavior: (to, from, saved) => saved ?? (to.path === from.path ? false : { top: 0 }),
  routes: [
    { path: '/', component: Home, alias: '/index.html' },
    { path: '/atlas', component: () => import('./views/Atlas.vue'), meta: { title: 'Atlas' } },
    { path: '/timeline', component: () => import('./views/Timeline.vue'), meta: { title: 'Timeline' } },
    { path: '/cultures', component: () => import('./views/Browse.vue'), props: { section: 'cultures' }, meta: { title: 'Cultures' } },
    { path: '/library', component: () => import('./views/Browse.vue'), props: { section: 'library' }, meta: { title: 'Library' } },
    { path: '/archetypes', component: () => import('./views/Browse.vue'), props: { section: 'archetypes' }, meta: { title: 'Archetypes' } },
    { path: '/creators', component: () => import('./views/Browse.vue'), props: { section: 'creators' }, meta: { title: 'Creators' } },
    { path: '/discover', component: () => import('./views/Discover.vue'), meta: { title: 'Discover' } },
    { path: '/compare', component: () => import('./views/Compare.vue'), meta: { title: 'Compare' } },
    { path: '/collections', component: () => import('./views/Collections.vue'), meta: { title: 'Collections' } },
    { path: '/search', component: () => import('./views/Search.vue'), meta: { title: 'Search' } },
    { path: '/entity/:slug', component: () => import('./views/Entity.vue'), props: true },
    { path: '/sources', component: () => import('./views/Sources.vue'), meta: { title: 'Sources' } },
    { path: '/about', component: () => import('./views/About.vue'), meta: { title: 'Method and fine print' } },
    { path: '/admin', component: () => import('./views/Admin.vue'), meta: { title: 'Editorial desk' } },
    { path: '/:rest(.*)*', component: () => import('./views/NotFound.vue'), meta: { title: 'Not found' } },
  ],
})
router.afterEach(to => {
  if (to.meta.title) document.title = `${to.meta.title as string} — Mythos Atlas`
})
