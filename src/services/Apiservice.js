import axios from 'axios'

const API_URL = import.meta.env.VITE_APP_URL

export async function callApi(action, data = {}) {
  try {
    const payload = {
      ...data,
      action,
      
    }

    const response = await axios.post(API_URL, payload)
    return response.data
  } catch (error) {
    throw new Error(error.response?.data?.message || 'خطایی رخ داده است')
  }
}
