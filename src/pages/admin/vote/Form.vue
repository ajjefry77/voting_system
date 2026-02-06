```vue
<template>
  <div class="p-6 max-w-3xl mx-auto space-y-8 min-h-screen">
    <h1 class="text-3xl font-bold text-center text-blue-700">🧾 {{ surveyTitle }}</h1>

    <div class="bg-white rounded-xl shadow-md p-6 space-y-6 border border-blue-100">
      <div v-if="questions.length === 0" class="text-center text-gray-500">
        هیچ سوالی برای این نظرسنجی یافت نشد.
      </div>

      <div v-else class="space-y-6">
        <div v-for="(question, index) in questions" :key="question.key" class="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-4">
          <h3 class="text-lg font-semibold text-gray-700">{{ question.title }}</h3>
          
          <!-- سوال بله/خیر -->
          <div v-if="question.type === 'Boolean'" class="space-y-2">
            <label v-for="option in ['بله', 'خیر']" :key="option" class="flex items-center gap-2">
              <input
                v-model="responses[index]"
                type="radio"
                :value="option"
                :name="'question-' + index"
                class="form-radio text-blue-500"
              />
              <span>{{ option }}</span>
            </label>
          </div>

          <!-- سوال امتیازی -->
          <div v-else-if="question.type === 'Rate'" class="space-y-2">
            <select
              v-model="responses[index]"
              class="w-full border border-blue-300 rounded-md p-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            >
              <option disabled value="">امتیاز را انتخاب کنید</option>
              <option v-for="n in 5" :key="n" :value="n">{{ n }}</option>
            </select>
          </div>

          <!-- سوال متنی -->
          <div v-else-if="question.type === 'Text'" class="space-y-2">
            <input
              v-model="responses[index]"
              type="text"
              placeholder="پاسخ خود را وارد کنید"
              class="w-full border border-blue-300 rounded-md p-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
            />
          </div>

          <!-- سوال چندگزینه‌ای -->
          <div v-else-if="question.type === 'Option'" class="space-y-2">
            <label v-for="option in question.options" :key="option.key" class="flex items-center gap-2">
              <input
                v-model="responses[index]"
                type="radio"
                :value="option.title"
                :name="'question-' + index"
                class="form-radio text-blue-500"
              />
              <span>{{ option.title }}</span>
            </label>
          </div>

          <!-- سوال چندانتخابی -->
          <div v-else-if="question.type === 'Multi'" class="space-y-2">
            <label v-for="option in question.options" :key="option.key" class="flex items-center gap-2">
              <input
                v-model="responses[index]"
                type="checkbox"
                :value="option.title"
                class="form-checkbox text-blue-500"
              />
              <span>{{ option.title }}</span>
            </label>
          </div>
        </div>

        <button
          @click="submitResponses"
          class="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition"
        >
          📦 ارسال پاسخ‌ها
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import CryptoJS from 'crypto-js'
import Swal from 'sweetalert2'
import { useAuthStore } from '@/stores/Auth-store'

const surveyTitle = ref('')
const questions = ref([])
const responses = ref([])
const API_URL = import.meta.env.VITE_APP_URL
const SECRET_KEY = '1234567890abcdef'
const route = useRoute()

const fetchSurveyDetails = async () => {
  const userStore = useAuthStore()
  const surveyKey = route.params.key

  if (!surveyKey) {
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'شناسه نظرسنجی ارائه نشده است.',
      position: 'top',
      toast: true,
      timer: 2000,
    })
    return
  }

  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'getSurveyDetails',
    key: surveyKey,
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
    if (response.data.success) {
      const s = response.data.data || response.data
      surveyTitle.value = s.title
      questions.value = s.items.map((q) => ({
        key: q.key,
        title: q.title,
        type:
          q.type === 'Boolean'
            ? 'Boolean'
            : q.type === 'Rate'
              ? 'Rate'
              : q.type === 'Text'
                ? 'Text'
                : q.type === 'Option'
                  ? 'Option'
                  : q.type === 'Multi'
                    ? 'Multi'
                    : '',
        options: q.items ? q.items.map((item) => ({ key: item.key, title: item.title })) : [],
      }))
      responses.value = Array(questions.value.length).fill(null) // مقداردهی اولیه پاسخ‌ها
    } else {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: 'خطا در دریافت جزئیات نظرسنجی: ' + (response.data.message || 'پاسخ نامشخص'),
        position: 'top',
        toast: true,
        timer: 2000,
      })
    }
  } catch (error) {
    console.error('❌ خطا در گرفتن نظرسنجی:', error)
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'مشکل در اتصال به سرور برای دریافت نظرسنجی',
      position: 'top',
      toast: true,
      timer: 2000,
    })
  }
}

const submitResponses = async () => {
  if (responses.value.some((r) => r === null || (Array.isArray(r) && r.length === 0))) {
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'لطفاً به تمام سوالات پاسخ دهید.',
      position: 'top',
      toast: true,
      timer: 2000,
    })
    return
  }

  const userStore = useAuthStore()
  const surveyKey = route.params.key
  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'submitSurveyResponse',
    key: surveyKey,
    responses: questions.value.map((q, index) => ({
      questionKey: q.key,
      response: responses.value[index],
    })),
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
    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'پاسخ‌ها با موفقیت ارسال شدند!',
        showConfirmButton: false,
        timer: 1500,
        position: 'top',
        toast: true,
        timerProgressBar: true,
      })
      responses.value = Array(questions.value.length).fill(null) // ریست پاسخ‌ها
    } else {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: 'خطا در ارسال پاسخ‌ها: ' + (response.data.message || 'پاسخ نامشخص'),
        position: 'top',
        toast: true,
        timer: 2000,
      })
    }
  } catch (error) {
    console.error('❌ خطا در ارسال پاسخ‌ها:', error)
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'مشکل در اتصال به سرور برای ارسال پاسخ‌ها',
      position: 'top',
      toast: true,
      timer: 2000,
    })
  }
}

onMounted(async () => {
  await fetchSurveyDetails()
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700&display=swap');

body {
  font-family: 'Rubik', sans-serif;
  background-color: #f0f7ff;
}

.card {
  background-color: #ffffff;
  padding: 2rem;
  border-radius: 1.25rem;
  box-shadow: 0 6px 16px rgba(0, 123, 255, 0.06);
  border: 1px solid #e0f0ff;
}

input,
select,
textarea {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #c7e0ff;
  border-radius: 0.75rem;
  font-size: 0.9rem;
  background-color: #f9fcff;
  transition: 0.3s ease;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px #dbeafe;
}

button {
  transition: all 0.3s ease;
  font-weight: 600;
  border-radius: 0.75rem;
  font-size: 0.9rem;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
  padding: 0.6rem 1.25rem;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-green {
  background-color: #22c55e;
  color: white;
  padding: 0.6rem 1.25rem;
}

.btn-green:hover {
  background-color: #16a34a;
}

.btn-danger {
  color: #ef4444;
  font-size: 0.875rem;
}

.btn-warning {
  color: #eab308;
  font-size: 0.875rem;
}

.label {
  font-size: 0.875rem;
  font-weight: 500;
  color: #1e3a8a;
}

.option-input {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.list-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px dashed #dbeafe;
}

h1,
h2,
h3 {
  color: #1d4ed8;
}

select option[disabled] {
  color: #9ca3af;
}
</style>
```