import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { useAuthStore } from '@/stores/Auth-store'

const app = createApp(App)

const pinia = createPinia()
app.use(pinia)
app.use(router)

const vuetify = createVuetify({
  components,
  directives,
})
app.use(vuetify)

app.mount('#app')

// بعد از نصب pinia و مونت شدن اپ، حالا می‌تونی استور رو استفاده کنی
const authStore = useAuthStore()
authStore.loadFromStorage()


