```vue
<template>
  <div
    class="max-w-3xl mx-auto mt-12 p-8 bg-white rounded-2xl shadow-lg"
    dir="rtl"
    style="font-family: 'Vazir', sans-serif"
  >
    <h1 class="text-3xl font-extrabold mb-8 text-center text-blue-700 drop-shadow-md">
      {{ surveyTitle }}
    </h1>

    <!-- نوار پیشرفت با درصد عددی -->
    <div class="w-full mb-4">
      <div class="flex justify-between mb-1 text-gray-700 font-semibold text-sm">
        <span>پیشرفت: {{ currentQuestionIndex + 1 }} / {{ questions.length }}</span>
        <span>{{ progressPercent }}%</span>
      </div>
      <div class="w-full bg-gray-200 rounded-full h-4">
        <div
          class="bg-blue-600 h-4 rounded-full transition-all duration-300"
          :style="{ width: progressPercent + '%' }"
        ></div>
      </div>
    </div>

    <form @submit.prevent="submitAnswers" v-if="questions.length" class="space-y-6">
      <div
        class="border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300"
      >
        <p class="font-bold text-lg mb-4 text-gray-800">سوال {{ currentQuestionIndex + 1 }}:</p>
        <p class="mb-6 text-gray-700 text-base leading-relaxed">{{ currentQuestion.title }}</p>

        <!-- انواع سوالات -->
        <template v-if="currentQuestion.type === 'multiple'">
          <div class="space-y-3">
            <div
              v-for="(opt, idx) in currentQuestion.options"
              :key="opt.key"
              class="flex items-center gap-3"
            >
              <input
                type="radio"
                :name="'q' + currentQuestionIndex"
                :value="opt.title"
                v-model="answers[currentQuestionIndex]"
                class="w-5 h-5 text-blue-600 border-gray-300 rounded"
              />
              <label class="cursor-pointer select-none text-gray-700 hover:text-blue-600">{{
                opt.title
              }}</label>
            </div>
          </div>
        </template>

        <template v-else-if="currentQuestion.type === 'multi'">
          <div class="space-y-3">
            <div
              v-for="(opt, idx) in currentQuestion.options"
              :key="opt.key"
              class="flex items-center gap-3"
            >
              <input
                type="checkbox"
                :value="opt.title"
                @change="toggleMultiAnswer(currentQuestionIndex, opt.title, $event.target.checked)"
                :checked="answers[currentQuestionIndex]?.includes(opt.title) ?? false"
                class="w-5 h-5 text-blue-600 border-gray-300 rounded"
              />
              <label class="cursor-pointer select-none text-gray-700 hover:text-blue-600">{{
                opt.title
              }}</label>
            </div>
          </div>
        </template>

        <template v-else-if="currentQuestion.type === 'text'">
          <input
            type="text"
            v-model="answers[currentQuestionIndex]"
            placeholder="پاسخ خود را وارد کنید..."
            class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-blue-400 transition"
          />
        </template>

        <template v-else-if="currentQuestion.type === 'rating'">
          <div class="flex items-center gap-2">
            <template v-for="n in 5" :key="n">
              <svg
                @click="answers[currentQuestionIndex] = n"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                :class="[
                  'w-8 h-8 cursor-pointer transition-transform duration-200',
                  answers[currentQuestionIndex] >= n ? 'text-yellow-400' : 'text-gray-300',
                  'hover:scale-110',
                ]"
              >
                <path
                  fill-rule="evenodd"
                  d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.2 3.683a1
           1 0 00.95.69h3.862c.969 0 1.371 1.24.588
           1.81l-3.124 2.27a1 1 0 00-.364 1.118l1.2
           3.683c.3.921-.755 1.688-1.54 1.118L10
           13.347l-3.124 2.27c-.784.57-1.838-.197-1.539-1.118l1.2-3.683a1
           1 0 00-.364-1.118L3.05 9.11c-.783-.57-.38-1.81.588-1.81h3.862a1
           1 0 00.95-.69l1.2-3.683z"
                  clip-rule="evenodd"
                />
              </svg>
            </template>
          </div>
        </template>

        <template v-else-if="currentQuestion.type === 'yesno'">
          <div class="flex gap-6 mt-1">
            <label class="flex items-center gap-2 cursor-pointer text-gray-700 hover:text-blue-600">
              <input
                type="radio"
                :name="'q' + currentQuestionIndex"
                value="بله"
                v-model="answers[currentQuestionIndex]"
                class="w-5 h-5 text-green-600 border-gray-300 rounded"
              />
              بله
            </label>
            <label class="flex items-center gap-2 cursor-pointer text-gray-700 hover:text-red-600">
              <input
                type="radio"
                :name="'q' + currentQuestionIndex"
                value="خیر"
                v-model="answers[currentQuestionIndex]"
                class="w-5 h-5 text-red-600 border-gray-300 rounded"
              />
              خیر
            </label>
          </div>
        </template>
      </div>

      <!-- دکمه‌های ناوبری -->
      <div class="flex justify-between">
        <button
          type="button"
          @click="prevQuestion"
          :disabled="currentQuestionIndex === 0"
          class="px-6 py-3 rounded-xl bg-gray-300 text-gray-600 disabled:opacity-50 hover:bg-gray-400"
        >
          سوال قبل
        </button>

        <button
          v-if="currentQuestionIndex < questions.length - 1"
          type="button"
          @click="nextQuestion"
          class="px-6 py-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
        >
          سوال بعد
        </button>

        <button
          v-else
          type="submit"
          class="px-6 py-3 rounded-xl bg-green-600 text-white hover:bg-green-700"
        >
          ارسال پاسخ‌ها
        </button>
      </div>
    </form>

    <div v-else class="text-center text-gray-400 text-xl mt-20">
      سوالی برای این نظرسنجی وجود ندارد.
    </div>

    <!-- مودال تایید و نمایش پاسخ‌ها -->
    <transition name="fade">
      <div
        v-if="showModal"
        class="fixed inset-0 z-50 flex items-center justify-center"
        style="background-color: rgba(0, 0, 0, 0.5)"
      >
        <div class="bg-white w-full max-w-md mx-4 rounded-2xl p-6 shadow-lg relative text-center">
          <template v-if="!showAnswers">
            <h2 class="text-2xl font-bold text-green-600 mb-4">پاسخ‌های شما با موفقیت ثبت شد 🎉</h2>
            <p class="text-gray-700 mb-6">از مشارکت شما سپاسگزاریم.</p>
            <button
              @click="showAnswers = true"
              class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              مشاهده پاسخ‌ها
            </button>
          </template>

          <template v-else>
            <h2 class="text-xl font-bold mb-4 text-blue-700">پاسخ‌های شما</h2>
            <ul class="space-y-2 text-gray-700 max-h-60 overflow-y-auto text-right">
              <li
                v-for="(ans, index) in Object.entries(submittedAnswers)"
                :key="index"
                class="bg-gray-100 p-3 rounded-lg"
              >
                <strong class="text-blue-600">سوال {{ Number(index) + 1 }}:</strong>
                <span class="block mt-1">
                  <template v-if="Array.isArray(ans[1])">
                    <span v-for="(a, i) in ans[1]" :key="i"
                      >{{ a }}<span v-if="i < ans[1].length - 1">، </span></span
                    >
                  </template>
                  <template v-else>
                    {{ ans[1] }}
                  </template>
                </span>
              </li>
            </ul>
            <div class="mt-6">
              <button
                @click="closeModal"
                class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
              >
                بستن
              </button>
            </div>
          </template>
        </div>
      </div>
    </transition>

    <transition name="fade">
      <div
        v-if="showUserForm"
        class="fixed inset-0 z-50 flex items-center justify-center"
        style="background-color: rgba(0, 0, 0, 0.5)"
      >
        <div class="bg-white w-full max-w-md mx-4 rounded-2xl p-6 shadow-lg relative text-center">
          <h2 class="text-xl font-bold mb-4 text-blue-700">اطلاعات شما</h2>
          <div class="space-y-4 text-right">
            <div>
              <label class="block mb-1 font-semibold">نام</label>
              <input
                v-model="name"
                type="text"
                placeholder="نام خود را وارد کنید"
                class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 transition"
              />
            </div>
            <div>
              <label class="block mb-1 font-semibold">شماره موبایل</label>
              <input
                v-model="mobile"
                type="tel"
                placeholder="شماره موبایل خود را وارد کنید"
                class="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 transition"
              />
            </div>
          </div>
          <div class="mt-6 flex justify-between">
            <button
              @click="showUserForm = false"
              class="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              بازگشت
            </button>
            <button
              @click="sendFinalAnswers"
              class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              ارسال نهایی
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import axios from 'axios'
import CryptoJS from 'crypto-js'
import Swal from 'sweetalert2'
import { useAuthStore } from '@/stores/Auth-store'

const surveyTitle = ref('')
const questions = ref([])
const answers = ref({})
const currentQuestionIndex = ref(0)
const showModal = ref(false)
const showAnswers = ref(false)
const submittedAnswers = ref({})
const API_URL = import.meta.env.VITE_APP_URL
const SECRET_KEY = '1234567890abcdef'
const route = useRoute()
const name = ref('')
const mobile = ref('')
const showUserForm = ref(false) // برای نمایش فرم نام و موبایل

const fetchSurveyDetails = async () => {
  const userStore = useAuthStore()
  const surveyKey = route.params.id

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
            ? 'yesno'
            : q.type === 'Rate'
              ? 'rating'
              : q.type === 'Text'
                ? 'text'
                : q.type === 'Option'
                  ? 'multiple'
                  : q.type === 'Multi'
                    ? 'multi'
                    : '',
        options: q.items ? q.items.map((item) => ({ key: item.key, title: item.title })) : [],
      }))
      answers.value = {} // مقداردهی اولیه پاسخ‌ها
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

const currentQuestion = computed(() => questions.value[currentQuestionIndex.value])

const progressPercent = computed(() => {
  if (questions.value.length === 0) return 0
  return Math.round(((currentQuestionIndex.value + 1) / questions.value.length) * 100)
})

function toggleMultiAnswer(questionIndex, option, checked) {
  if (!answers.value[questionIndex]) {
    answers.value[questionIndex] = []
  }

  if (checked) {
    if (!answers.value[questionIndex].includes(option)) {
      answers.value[questionIndex].push(option)
    }
  } else {
    answers.value[questionIndex] = answers.value[questionIndex].filter((o) => o !== option)
  }
}

function nextQuestion() {
  if (currentQuestionIndex.value < questions.value.length - 1) {
    if (
      answers.value[currentQuestionIndex.value] === undefined ||
      (Array.isArray(answers.value[currentQuestionIndex.value]) &&
        answers.value[currentQuestionIndex.value].length === 0)
    ) {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: 'لطفاً به سوال جاری پاسخ دهید.',
        position: 'top',
        toast: true,
        timer: 2000,
      })
      return
    }
    currentQuestionIndex.value++
  }
}

function prevQuestion() {
  if (currentQuestionIndex.value > 0) {
    currentQuestionIndex.value--
  }
}

async function submitAnswers() {
  // اول بررسی پاسخ‌ها
  const hasAnswers =
    Object.keys(answers.value).length === questions.value.length &&
    Object.values(answers.value).every(
      (ans) => ans !== undefined && (!Array.isArray(ans) || ans.length > 0),
    )
  if (!hasAnswers) {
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

  // نمایش فرم نام و موبایل
  showUserForm.value = true
}

async function sendFinalAnswers() {
  if (!name.value.trim() || !mobile.value.trim()) {
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'لطفاً نام و شماره موبایل خود را وارد کنید.',
      position: 'top',
      toast: true,
      timer: 2000,
    })
    return
  }

  const userStore = useAuthStore()
  const surveyKey = route.params.id

  const polls = {}
  questions.value.forEach((q, index) => {
    polls[q.key] = answers.value[index]
  })

  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'submitSurvey',
    key: surveyKey,
    name: name.value,
    mobile: mobile.value,
    polls,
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
      submittedAnswers.value = JSON.parse(JSON.stringify(answers.value))
      showModal.value = true
      showAnswers.value = false
      answers.value = {}
      currentQuestionIndex.value = 0
      showUserForm.value = false
      name.value = ''
      mobile.value = ''
    } else {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: 'خطا در ارسال پاسخ‌ها: ' + (response.data.message || 'پاسخ نامشخص'),
        position: 'top',
        toast: true,
        timer: 2000,
      })
      console.log(response)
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

function closeModal() {
  showModal.value = false
  showAnswers.value = false
}

onMounted(async () => {
  await fetchSurveyDetails()
})
</script>

<style>
@import url('https://cdn.jsdelivr.net/gh/rastikerdar/vazir-font@v30.1.0/dist/font-face.css');

body {
  font-family: 'Vazir', sans-serif;
  background: #f9fafb;
  min-height: 100vh;
  margin: 0;
  padding: 0;
}

button:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.6);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
```
