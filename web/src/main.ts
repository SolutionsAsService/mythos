import { createPinia } from 'pinia'
import { createApp } from 'vue'
import '@fontsource/cormorant-garamond/400.css'
import '@fontsource/cormorant-garamond/600.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/600.css'
import App from './App.vue'
import { router } from './router.ts'
import './style.css'

createApp(App).use(createPinia()).use(router).mount('#app')
