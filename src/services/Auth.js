import router from '@/router'
import CryptoJS from 'crypto-js'
import { callApi } from './Apiservice'
import { useAuthStore } from '@/stores/Auth-store'

function hashPassword(password) {
  const md5 = CryptoJS.MD5(password).toString()
  const sha256 = CryptoJS.SHA256(md5).toString()
  return sha256
}

export async function login({ email, password }) {
  const authStore = useAuthStore()
  const hashedPassword = hashPassword(password)

   authStore.setCredentials(email, hashedPassword)

  try {
    const result = await callApi('login', {
      username: email,
      password: hashedPassword
    })

    if (!result.success) {
      throw new Error(result.message || 'نام کاربری یا رمز عبور اشتباه است')
    }

    const token = result.token || result.success  // بسته به پاسخ API ممکن است کلید متفاوت باشد
    if (!token) {
      throw new Error('توکن از سمت سرور دریافت نشد')
    }

    authStore.setCredentials(email, hashedPassword, token)
    router.push('/')
  } catch (error) {
    throw new Error(error.message || 'خطای ناشناخته‌ای رخ داده است')
  }
}

export function logout() {
  const authStore = useAuthStore()
  authStore.clear()
  router.push('/login')
}
