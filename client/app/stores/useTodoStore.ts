import { defineStore } from 'pinia'
import { ref } from 'vue'
import axios from 'axios'
import { useAuthStore } from './useAuthStore'

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<any[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const api = axios.create({
    baseURL: 'http://localhost:3001',
    timeout: 5000,
  })

  // Add interceptor to include userId in queries or token (we are using userId query for simplicity now)
  const getAuthUserId = () => {
    const authStore = useAuthStore()
    return authStore.user?.id
  }

  // ✅ GET
  async function fetchTodos() {
    const userId = getAuthUserId()
    if (!userId) return

    loading.value = true
    error.value = null
    try {
      const { data } = await api.get(`/todos?userId=${userId}`)
      todos.value = data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message
    } finally {
      loading.value = false
    }
  }

  // ✅ CREATE
  async function createTodo(payload: { title: string, dueDate?: string, dueTime?: string }) {
    const userId = getAuthUserId()
    if (!userId) return

    try {
      const { data } = await api.post('/todos', {
        title: payload.title,
        dueDate: payload.dueDate,
        dueTime: payload.dueTime,
        isCompleted: false,
        userId
      })

      // Update UI immediately (put at start since we sort DESC)
      todos.value.unshift(data)

      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message
      throw err
    }
  }

  // ✅ UPDATE
  async function toggleTodo(id: number, isCompleted: boolean) {
    const userId = getAuthUserId()
    if (!userId) return

    try {
      const { data } = await api.patch(`/todos/${id}?userId=${userId}`, { isCompleted })

      // Update state without refetching
      const index = todos.value.findIndex(t => t.id === id)
      if (index !== -1) {
        todos.value[index] = data
      }

      return data
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message
      throw err
    }
  }

  // ✅ DELETE
  async function deleteTodo(id: number) {
    const userId = getAuthUserId()
    if (!userId) return

    try {
      await api.delete(`/todos/${id}?userId=${userId}`)

      // Remove from state
      todos.value = todos.value.filter(t => t.id !== id)
    } catch (err: any) {
      error.value = err.response?.data?.message || err.message
      throw err
    }
  }

  return {
    todos,
    loading,
    error,
    fetchTodos,
    createTodo,
    toggleTodo,
    deleteTodo,
  }
})