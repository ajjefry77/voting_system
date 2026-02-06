```vue
<template>
  <div class="max-w-3xl mx-auto mt-10 p-6 bg-white rounded-xl shadow space-y-6" dir="rtl">
    <h1 class="text-2xl font-bold text-center text-gray-800">لیست نظرسنجی‌ها</h1>

    <div v-if="surveys.length" class="space-y-4">
      <div
        v-for="survey in surveys"
        :key="survey.key"
        class="border rounded-xl p-4 flex justify-between items-center gap-4 hover:shadow-md transition-shadow duration-300"
      >
        <div>
          <h2 class="text-lg font-semibold text-gray-900">{{ survey.title }}</h2>
          <p class="text-sm text-gray-500">شناسه: {{ survey.key }}</p>
          <p class="text-sm text-gray-500 break-all">
            لینک:
            <span
              class="text-blue-600 cursor-pointer underline hover:text-blue-800"
              @click="copyLink(survey.key)"
              title="کپی لینک"
            >
              {{ fullLink(survey.key) }}
            </span>
          </p>
        </div>

        <div class="flex gap-2">
          <button
            @click="copyLink(survey.key)"
            class="text-sm bg-blue-600 text-white rounded px-3 py-1 hover:bg-blue-700 active:scale-95 transition transform duration-150"
          >
            کپی لینک
          </button>
          <router-link
            :to="`/survey/${survey.key}`"
            class="text-sm bg-gray-200 px-3 py-1 rounded hover:bg-gray-300 active:scale-95 transition transform duration-150"
          >
            نمایش
          </router-link>
        </div>
      </div>
    </div>

    <div v-else class="text-center text-gray-500 text-lg select-none">
      هیچ نظرسنجی‌ای وجود ندارد
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import CryptoJS from 'crypto-js'
import Swal from 'sweetalert2'
import { useAuthStore } from '@/stores/Auth-store'

const surveys = ref([])
const API_URL = import.meta.env.VITE_APP_URL
const SECRET_KEY = '1234567890abcdef'

const fetchSurveyList = async () => {
  const userStore = useAuthStore()
  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'surveyList',
  }

  const orderedData = {}
  Object.keys(data)
    .sort()
    .forEach((k) => {
      orderedData[k] = data[k]
    })

  const signature = CryptoJS.HmacSHA256(JSON.stringify(orderedData), SECRET_KEY).toString()
  const payload = { ...data, signature }

  try {
    const response = await axios.post(API_URL, payload)
    let rawList = []

    if (Array.isArray(response.data)) {
      rawList = response.data
    } else if (response.data.success && Array.isArray(response.data.data)) {
      rawList = response.data.data
    } else {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: 'فرمت داده‌های نظرسنجی ناشناس است.',
        position: 'top',
        toast: true,
        timer: 2000,
      })
      return
    }

    // ✅ فقط موارد منتشر شده را نگه دار
    surveys.value = rawList.filter((survey) => survey.is_published === true)
  } catch (err) {
    console.error('❌ خطا در دریافت surveyList:', err)
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'خطا در ارتباط با سرور',
      position: 'top',
      toast: true,
      timer: 2000,
    })
  }
}

onMounted(async () => {
  await fetchSurveyList()
})

const fullLink = (key) => `${window.location.origin}/survey/${key}`

const copyLink = (key) => {
  const link = fullLink(key)
  navigator.clipboard
    .writeText(link)
    .then(() => {
      Swal.fire({
        icon: 'success',
        title: 'لینک کپی شد ✅',
        showConfirmButton: false,
        timer: 1500,
        position: 'top',
        toast: true,
        timerProgressBar: true,
      })
    })
    .catch(() => {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: 'کپی لینک موفق نبود. لطفاً دستی کپی کنید.',
        position: 'top',
        toast: true,
        timer: 2000,
      })
    })
}
</script>

<style scoped>
/* استایل‌ها بدون تغییر */
</style>
```
