<template>
  <div class="p-6 max-w-3xl mx-auto space-y-8 min-h-screen">
    <!-- عنوان صفحه -->
    <h1 class="text-3xl font-bold text-center text-blue-700">🧾 ساخت نظرسنجی</h1>

    <!-- فرم ساخت سوال -->
    <div class="bg-white rounded-xl shadow-md p-6 space-y-6 border border-blue-100">
      <!-- عنوان نظرسنجی -->
      <input
        v-model="surveyTitle"
        type="text"
        placeholder="عنوان نظرسنجی (مثلاً: رضایت مشتری)"
        class="w-full border border-blue-200 rounded-md p-3 focus:ring-2 focus:ring-blue-300 focus:outline-none"
      />

      <!-- باکس سوال -->
      <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-4">
        <!-- عنوان سوال -->
        <input
          v-model="questionTitle"
          type="text"
          placeholder="عنوان سوال"
          class="w-full border border-blue-300 rounded-md p-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
        />

        <!-- انتخاب نوع سوال -->
        <select
          v-model="questionType"
          class="w-full border border-blue-300 rounded-md p-3 focus:ring-2 focus:ring-blue-400 focus:outline-none"
        >
          <option disabled value="">نوع سوال را انتخاب کنید</option>
          <option value="multiple">چند گزینه‌ای</option>
          <option value="multi">چند انتخابی</option>
          <option value="text">پاسخ کوتاه</option>
          <option value="rating">امتیازدهی</option>
          <option value="yesno">بله / خیر</option>
        </select>

        <!-- گزینه‌ها -->
        <div v-if="questionType === 'multiple' || questionType === 'multi'" class="space-y-2">
          <label class="text-sm font-medium text-gray-700">گزینه‌ها:</label>
          <div v-for="(option, index) in options" :key="index" class="flex gap-2 items-center">
            <input
              v-model="options[index]"
              type="text"
              placeholder="متن گزینه"
              class="flex-1 border border-blue-200 rounded-md p-2"
            />
            <button
              @click="removeOption(index)"
              class="text-red-500 hover:text-red-700 text-lg font-bold"
              title="حذف گزینه"
            >
              ×
            </button>
          </div>
          <button @click="addOption" class="text-sm text-blue-600 hover:underline mt-1">
            + افزودن گزینه
          </button>
        </div>

        <!-- نمایش نوع سوال غیرگزینه‌ای -->
        <div v-else-if="questionType === 'rating'" class="text-blue-600 text-sm">
          🔢 سوال امتیازی از ۱ تا ۵
        </div>
        <div v-else-if="questionType === 'text'" class="text-blue-600 text-sm">
          ✍️ پاسخ کوتاه متنی
        </div>
        <div v-else-if="questionType === 'yesno'" class="text-blue-600 text-sm">✅ بله / خیر</div>

        <!-- دکمه افزودن سوال -->
        <button
          @click="submitQuestion"
          class="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg transition"
        >
          افزودن سوال
        </button>
      </div>

      <!-- لیست سوالات -->
      <div v-if="currentQuestions.length" class="space-y-2 pt-4 border-t border-gray-100">
        <h3 class="text-gray-700 font-semibold mb-2">📋 سوالات این نظرسنجی:</h3>
        <ul class="space-y-2">
          <li
            v-for="(q, i) in currentQuestions"
            :key="i"
            class="flex justify-between items-center p-2 bg-blue-50 rounded-md"
          >
            <div>
              {{ q.title }}
              <span class="text-sm text-gray-500">({{ getTypeLabel(q.type) }})</span>
            </div>
            <div class="flex gap-2">
              <button @click="editQuestion(i)" class="text-yellow-600 hover:text-yellow-700">
                ✏️
              </button>
              <button @click="removeQuestion(i)" class="text-red-600 hover:text-red-700">🗑</button>
            </div>
          </li>
        </ul>
      </div>

      <!-- دکمه نهایی ذخیره نظرسنجی -->
      <button
        @click="editingSurveyId !== null ? editSurvey() : submitSurvey()"
        class="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded-lg transition"
      >
        📦 {{ editingSurveyId !== null ? 'ویرایش نظرسنجی' : 'ذخیره کل نظرسنجی' }}
      </button>
    </div>

    <!-- لیست نظرسنجی‌های ثبت‌شده -->
    <div class="bg-white rounded-xl shadow-md p-6 space-y-6 border border-blue-100">
      <h1 class="text-2xl font-bold text-blue-700 text-center mb-5">📋 لیست نظرسنجی‌ها</h1>

      <!-- نمایش لیست نظرسنجی‌ها -->
      <div v-if="surveys.length" class="space-y-4 p-5 survey-list-scroll">
        <div
          v-for="(survey, index) in surveys"
          :key="survey.key"
          class="bg-white p-4 rounded-xl border shadow-sm"
        >
          <div class="flex justify-between items-center flex-wrap gap-y-3">
            <div>
              <h2 class="text-blue-800 font-semibold text-lg">{{ survey.title }}</h2>
              <p class="text-sm text-gray-600">
                🗓 {{ survey.createdAt }} | سوالات: {{ survey.questions }}
              </p>
            </div>

            <!-- دکمه‌ها -->
            <div class="survey-card-actions">
              <button
                v-if="!survey.is_published"
                @click="loadSurveyByKey(survey.key)"
                class="survey-btn survey-btn-view"
              >
                🔍 مشاهده
              </button>
              <button
                v-if="!survey.is_published"
                @click="publishSurvey(survey.key)"
                class="survey-btn survey-btn-publish"
              >
                📢 انتشار
              </button>
              <button
                v-if="!survey.is_published"
                @click="deleteSurvey(survey)"
                class="survey-btn survey-btn-delete"
              >
                🗑 حذف
              </button>
              <span v-else class="survey-btn survey-btn-disabled">✅ منتشر شده</span>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="text-center text-gray-500 mt-10">هنوز هیچ نظرسنجی ثبت نشده است.</div>
    </div>
  </div>
</template>

<script setup>
// 📦 ایمپورت‌ها
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/Auth-store'
import axios from 'axios'
import CryptoJS from 'crypto-js'
import Swal from 'sweetalert2'
import 'animate.css'

// 🧮 متغیرها
const surveyTitle = ref('')
const questionTitle = ref('')
const questionType = ref('')
const options = ref([])
const currentQuestions = ref([])
const surveys = ref([])
const editingQuestionIndex = ref(null)
const editingSurveyId = ref(null)
const API_URL = import.meta.env.VITE_APP_URL
const SECRET_KEY = '1234567890abcdef'

// ➕ افزودن گزینه
const addOption = () => options.value.push('')
const removeOption = (index) => options.value.splice(index, 1)

// ➕ افزودن یا ویرایش سوال
const submitQuestion = () => {
  if (!questionTitle.value || !questionType.value) {
    alert('عنوان و نوع سوال الزامی است')
    return
  }

  const q = {
    title: questionTitle.value,
    type: questionType.value,
    options:
      questionType.value === 'multiple' || questionType.value === 'multi'
        ? [...options.value]
        : questionType.value === 'yesno'
          ? ['بله', 'خیر']
          : [],
  }

  if (editingQuestionIndex.value !== null) {
    currentQuestions.value[editingQuestionIndex.value] = q
    editingQuestionIndex.value = null
  } else {
    currentQuestions.value.push(q)
  }

  questionTitle.value = ''
  questionType.value = ''
  options.value = []
}

// ✏️ ویرایش سوال
const editQuestion = (index) => {
  const q = currentQuestions.value[index]
  questionTitle.value = q.title
  questionType.value = q.type
  options.value = [...q.options]
  editingQuestionIndex.value = index
}

// 🗑 حذف سوال
const removeQuestion = (index) => {
  currentQuestions.value.splice(index, 1)
}

const submitSurvey = async () => {
  if (!surveyTitle.value || !currentQuestions.value.length) {
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'لطفاً عنوان نظرسنجی و حداقل یک سوال وارد کنید',
      position: 'top',
      toast: true,
      timer: 1500,
      timerProgressBar: true,
    })
    return
  }

  const userStore = useAuthStore()

  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'surveyCreate',
    title: surveyTitle.value,
    questions: currentQuestions.value.map((q) => {
      const base = {
        title: q.title,
        type:
          q.type === 'yesno'
            ? 'Boolean'
            : q.type === 'rating'
              ? 'Rate'
              : q.type === 'text'
                ? 'Text'
                : q.type === 'multiple'
                  ? 'Option'
                  : q.type === 'multi'
                    ? 'Multi'
                    : '',
      }
      if (q.type === 'multiple' || q.type === 'multi') {
        base.items = [...q.options]
      } else {
        base.items = []
      }
      return base
    }),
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
        title: 'نظرسنجی ذخیره شد!',
        showConfirmButton: false,
        timer: 1500,
        position: 'top',
        toast: true,
        timerProgressBar: true,
      })

      // ریست فرم
      surveyTitle.value = ''
      questionTitle.value = ''
      questionType.value = ''
      options.value = []
      currentQuestions.value = []
      editingQuestionIndex.value = null
      editingSurveyId.value = null

      await fetchSurveyList()
    } else {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: 'خطا در ذخیره: ' + (response.data.message || 'پاسخ نامشخص'),
        position: 'top',
        toast: true,
        timer: 2000,
      })
    }
  } catch (e) {
    console.error('خطا در اتصال به API:', e)
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'خطا در اتصال به سرور',
      position: 'top',
      toast: true,
      timer: 2000,
    })
  }
}

// تابع ویرایش نظرسنجی
const editSurvey = async () => {
  if (!surveyTitle.value || !currentQuestions.value.length) {
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'لطفاً عنوان نظرسنجی و حداقل یک سوال وارد کنید',
      position: 'top',
      toast: true,
      timer: 1500,
      timerProgressBar: true,
    })
    return
  }

  const userStore = useAuthStore()
  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'surveyEdit',
    key: editingSurveyId.value,
    title: surveyTitle.value,
    questions: currentQuestions.value.map((q) => {
      const base = {
        title: q.title,
        type:
          q.type === 'yesno'
            ? 'Boolean'
            : q.type === 'rating'
              ? 'Rate'
              : q.type === 'text'
                ? 'Text'
                : q.type === 'multiple'
                  ? 'Option'
                  : q.type === 'multi'
                    ? 'Multi'
                    : '',
      }
      if (q.type === 'multiple' || q.type === 'multi') {
        base.items = [...q.options]
      } else {
        base.items = []
      }
      return base
    }),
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
        title: 'ویرایش با موفقیت انجام شد!',
        showConfirmButton: false,
        timer: 1500,
        position: 'top',
        toast: true,
        timerProgressBar: true,
      })

      // ریست فرم
      surveyTitle.value = ''
      questionTitle.value = ''
      questionType.value = ''
      options.value = []
      currentQuestions.value = []
      editingQuestionIndex.value = null
      editingSurveyId.value = null

      await fetchSurveyList()
    } else {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: 'خطا در ویرایش: ' + (response.data.message || 'پاسخ نامشخص'),
        position: 'top',
        toast: true,
        timer: 2000,
      })
      console.log(response)
    }
  } catch (e) {
    console.error('خطا در اتصال به API:', e)
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'خطا در اتصال به سرور',
      position: 'top',
      toast: true,
      timer: 2000,
    })
  }
}

// 🧹 حذف نظرسنجی از لیست
const deleteSurvey = async (survey) => {
  if (survey.is_published) {
    Swal.fire({
      icon: 'info',
      title: 'امکان حذف نیست',
      text: 'نظرسنجی‌های منتشر شده قابل حذف نیستند.',
      toast: true,
      position: 'top',
      timer: 2000,
      timerProgressBar: true,
    })
    return
  }

  const result = await Swal.fire({
    title: 'حذف نظرسنجی؟',
    text: 'آیا مطمئن هستید که می‌خواهید این نظرسنجی را حذف کنید؟',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'بله، حذف کن',
    cancelButtonText: 'لغو',
  })

  if (!result.isConfirmed) return

  const userStore = useAuthStore()

  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'deleteSurvey',
    key: survey.key,
  }

  const signature = CryptoJS.HmacSHA256(JSON.stringify(data), SECRET_KEY).toString()
  const payload = { ...data, signature }

  try {
    const response = await axios.post(API_URL, payload)
    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'نظرسنجی حذف شد!',
        toast: true,
        position: 'top',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      })
      await fetchSurveyList()
    } else {
      Swal.fire({
        icon: 'error',
        title: 'خطا',
        text: response.data.message || 'پاسخ نامشخص از سرور',
        toast: true,
        position: 'top',
        timer: 2000,
        timerProgressBar: true,
      })
    }
  } catch (error) {
    console.error('❌ خطا در حذف نظرسنجی:', error)
    Swal.fire({
      icon: 'error',
      title: 'خطا در حذف',
      text: 'ارتباط با سرور برقرار نشد.',
      toast: true,
      position: 'top',
      timer: 2000,
    })
  }
}

// 🏷 گرفتن عنوان فارسی نوع سوال
const getTypeLabel = (type) => {
  switch (type) {
    case 'multiple':
      return 'چند گزینه‌ای'
    case 'multi':
      return 'چند انتخابی'
    case 'text':
      return 'پاسخ کوتاه'
    case 'rating':
      return 'امتیازدهی'
    case 'yesno':
      return 'بله / خیر'
    default:
      return ''
  }
}

const fetchSurveyList = async () => {
  const userStore = useAuthStore()

  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'surveyList',
  }

  const signature = CryptoJS.HmacSHA256(JSON.stringify(data), SECRET_KEY).toString()
  const payload = { ...data, signature }

  try {
    const response = await axios.post(API_URL, payload)
    console.log('📋 surveyList response:', response.data)

    // اگر response.data مستقیماً آرایه‌ست
    if (Array.isArray(response.data)) {
      surveys.value = response.data
    }
    // اگر پاسخ به شکل { success: true, data: [...] } بود
    else if (response.data.success && Array.isArray(response.data.data)) {
      surveys.value = response.data.data
    } else {
      alert('فرمت داده‌های نظرسنجی ناشناس است.')
    }
  } catch (err) {
    console.error('❌ خطا در دریافت surveyList:', err)
    alert('خطا در ارتباط با سرور')
  }
}

const loadSurveyByKey = async (key) => {
  const userStore = useAuthStore()

  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'getSurveyDetails',
    key,
  }

  const signature = CryptoJS.HmacSHA256(JSON.stringify(data), SECRET_KEY).toString()
  const payload = { ...data, signature }

  try {
    const response = await axios.post(API_URL, payload)
    console.log('loadSurveyByKey response:', response.data)

    if (response.data.success) {
      const s = response.data

      if (s.is_published) {
        Swal.fire({
          icon: 'info',
          title: 'این نظرسنجی منتشر شده است',
          text: 'امکان ویرایش نظرسنجی‌های منتشرشده وجود ندارد.',
          toast: true,
          position: 'top',
          timer: 2000,
          timerProgressBar: true,
        })
        return
      }

      surveyTitle.value = s.title
      editingSurveyId.value = key
      currentQuestions.value = s.items.map((q) => {
        return {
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
          options: q.items ? [...q.items] : [],
        }
      })
    } else {
      alert('خطا در دریافت جزئیات نظرسنجی')
    }
  } catch (error) {
    console.error('❌ خطا در گرفتن نظرسنجی:', error)
    alert('مشکل در اتصال به سرور برای دریافت نظرسنجی')
  }
}

const publishSurvey = async (key) => {
  const userStore = useAuthStore()

  const data = {
    username: userStore.username,
    password: userStore.password,
    action: 'publishSurvey', // اطمینان حاصل کن که این نام در سمت سرور پشتیبانی می‌شود
    key,
    is_published: true,
  }

  const signature = CryptoJS.HmacSHA256(JSON.stringify(data), SECRET_KEY).toString()
  const payload = { ...data, signature }

  try {
    const response = await axios.post(API_URL, payload)
    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'نظرسنجی با موفقیت منتشر شد!',
        toast: true,
        position: 'top',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      })
      await fetchSurveyList()
    } else {
      Swal.fire({
        icon: 'error',
        title: 'خطا در انتشار',
        text: response.data.message || 'پاسخ نامشخص از سرور',
        toast: true,
        position: 'top',
        timer: 2000,
        timerProgressBar: true,
      })
    }
  } catch (error) {
    console.error('❌ خطا در انتشار نظرسنجی:', error)
    Swal.fire({
      icon: 'error',
      title: 'خطا',
      text: 'مشکل در اتصال به سرور',
      toast: true,
      position: 'top',
      timer: 2000,
    })
  }
}

// 🚀 اجرای اولیه

onMounted(async () => {
  await fetchSurveyList()
})
</script>

<!-- 🌈 استایل‌دهی -->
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

/* عناصر ورودی */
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

/* دکمه‌ها */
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

/* لیبل‌ها و عنوان‌ها */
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

.survey-list-scroll {
  max-height: 320px;
  overflow-y: auto;
  padding-right: 12px;
  border-radius: 12px;

  transition: box-shadow 0.3s ease;
  margin-bottom: 20px !important;
}

/* سفارشی‌سازی اسکرول بار - فقط روی مرورگرهای وب‌کیت */
.survey-list-scroll::-webkit-scrollbar {
  width: 10px;
  border-radius: 12px;
  background: transparent;
}

.survey-list-scroll::-webkit-scrollbar-thumb {
  background-color: #3b82f6;
  border-radius: 12px;
  border: 2px solid #f0f7ff;
}

.survey-list-scroll::-webkit-scrollbar-thumb:hover {
  background-color: #2563eb;
}

/* کارت‌های لیست */
.survey-list-scroll > div {
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease;
  cursor: pointer;
}

.survey-list-scroll > div:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.25);
  background-color: #e0f2fe;
  border-color: #60a5fa;
}

/* فاصله بهتر بین کارت‌ها */
.survey-list-scroll > div + div {
  margin-top: 12px;
}

@media (max-width: 640px) {
  .survey-list-scroll {
    max-height: 200px;
  }
}

/* 🎨 دکمه‌های لیست نظرسنجی */
.survey-card-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
  margin-top: 4px;
}

.survey-btn {
  font-size: 0.8rem;
  padding: 0.35rem 0.75rem;
  border-radius: 8px;
  font-weight: 500;
  transition: all 0.2s ease;
  border: none;
  cursor: pointer;
  white-space: nowrap;
}

.survey-btn-view {
  background-color: #e0f2fe;
  color: #1d4ed8;
}
.survey-btn-view:hover {
  background-color: #bfdbfe;
  color: #1e40af;
}

.survey-btn-publish {
  background-color: #d1fae5;
  color: #047857;
}
.survey-btn-publish:hover {
  background-color: #a7f3d0;
  color: #065f46;
}

.survey-btn-delete {
  background-color: #fee2e2;
  color: #b91c1c;
}
.survey-btn-delete:hover {
  background-color: #fecaca;
  color: #991b1b;
}

.survey-btn-disabled {
  background-color: #f3f4f6;
  color: #9ca3af;
  cursor: not-allowed;
}

</style>
