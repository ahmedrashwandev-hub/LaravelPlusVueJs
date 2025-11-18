import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'

export const useTaskStore = defineStore('task', () => {
  const tasks = ref([])
  const loading = ref(false)
  const error = ref(null)
  const filter = ref('all') // 'all', 'completed', 'pending'

  const filteredTasks = computed(() => {
    if (filter.value === 'completed') {
      return tasks.value.filter(task => task.completed)
    } else if (filter.value === 'pending') {
      return tasks.value.filter(task => !task.completed)
    }
    return tasks.value
  })

  const totalTasks = computed(() => tasks.value.length)
  const completedTasks = computed(() => tasks.value.filter(task => task.completed).length)
  const pendingTasks = computed(() => tasks.value.filter(task => !task.completed).length)
  const recentTasks = computed(() => {
    return tasks.value
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 5)
  })

  const setFilter = (filterType) => {
    filter.value = filterType
  }

  const fetchTasks = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/tasks')
      tasks.value = response.data.tasks || []
      return response.data.tasks || []
    } catch (err) {
      const errorMessage = err.response?.data?.message || 
                          (err.response?.data?.errors ? JSON.stringify(err.response.data.errors) : null) ||
                          'Failed to fetch tasks'
      error.value = errorMessage
      throw err
    } finally {
      loading.value = false
    }
  }

  const createTask = async (taskData) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/tasks', taskData)
      tasks.value.unshift(response.data.task)
      return response.data.task
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to create task'
      if (err.response?.data?.errors) {
        error.value = err.response.data.errors
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateTask = async (id, taskData) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.put(`/tasks/${id}`, taskData)
      const index = tasks.value.findIndex(task => task.id === id)
      if (index !== -1) {
        tasks.value[index] = response.data.task
      }
      return response.data.task
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to update task'
      if (err.response?.data?.errors) {
        error.value = err.response.data.errors
      }
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteTask = async (id) => {
    loading.value = true
    error.value = null
    try {
      await api.delete(`/tasks/${id}`)
      tasks.value = tasks.value.filter(task => task.id !== id)
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to delete task'
      throw err
    } finally {
      loading.value = false
    }
  }

  const toggleComplete = async (id, completed) => {
    const task = tasks.value.find(t => t.id === id)
    if (task) {
      return updateTask(id, { ...task, completed: !completed })
    }
  }

  const getTaskById = async (id) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get(`/tasks/${id}`)
      return response.data.task
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to fetch task'
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    tasks,
    filteredTasks,
    loading,
    error,
    filter,
    totalTasks,
    completedTasks,
    pendingTasks,
    recentTasks,
    setFilter,
    fetchTasks,
    createTask,
    updateTask,
    deleteTask,
    toggleComplete,
    getTaskById,
  }
})

