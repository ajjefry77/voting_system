import { defineStore } from 'pinia'

const STORAGE_KEY = 'authData'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    username: null,
    password: null,
    token: null,
    expiresAt: null,
  }),
  actions: {
    setCredentials(username, password, token = null, durationInMinutes = 60) {
      const expiresAt = Date.now() + durationInMinutes * 60 * 1000

      this.username = username
      this.password = password
      this.token = token
      this.expiresAt = expiresAt

      const data = {
        username,
        password,
        token,
        expiresAt,
      }

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    },

    loadFromStorage() {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return

      try {
        const data = JSON.parse(raw)
        if (data.expiresAt && Date.now() < data.expiresAt) {
          this.username = data.username
          this.password = data.password
          this.token = data.token
          this.expiresAt = data.expiresAt
        } else {
          this.clear() // اطلاعات منقضی شده
        }
      } catch (e) {
        this.clear() // اطلاعات ناقص یا خراب
      }
    },

    clear() {
      this.username = null
      this.password = null
      this.token = null
      this.expiresAt = null
      localStorage.removeItem(STORAGE_KEY)
    }
  }
})
