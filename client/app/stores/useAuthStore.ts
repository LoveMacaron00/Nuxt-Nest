import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<any>(null)
  const token = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  const api = axios.create({
    baseURL: 'http://localhost:3001',
    timeout: 5000,
  })

  // ✅ REGISTER
  async function register(payload: any) {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.post('/auth/register', payload)
      user.value = data.user
      token.value = data.access_token
      if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('user', JSON.stringify(data.user))
      }
      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // ✅ LOGIN
  async function login(payload: any) {
    loading.value = true
    error.value = null
    try {
      const { data } = await api.post('/auth/login', payload)
      user.value = data.user
      token.value = data.access_token
      if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('user', JSON.stringify(data.user))
      }
      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // ✅ LOGOUT
  function logout() {
    user.value = null
    token.value = null
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
      localStorage.removeItem('user')
    }
  }

  // ✅ INIT (Restore session from localStorage)
  function initAuth() {
    if (typeof window !== 'undefined') {
      const storedToken = localStorage.getItem('access_token')
      const storedUser = localStorage.getItem('user')
      if (storedToken && storedUser) {
        token.value = storedToken
        user.value = JSON.parse(storedUser)
      }
    }
  }

  return {
    user,
    token,
    loading,
    error,
    register,
    login,
    logout,
    initAuth
  }
})