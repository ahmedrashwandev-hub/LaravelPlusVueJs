<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-900">Task Management</h1>
          <div class="flex items-center space-x-4">
            <span class="text-sm text-gray-600">Welcome, {{ authStore.user?.name }}</span>
            <button
              @click="handleLogout"
              :disabled="authStore.loading"
              class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="authStore.loading">Logging out...</span>
              <span v-else>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Loading State -->
      <div v-if="isInitialLoading" class="flex items-center justify-center py-12">
        <div class="text-center">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p class="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="loadingError" class="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
        <div class="flex items-center">
          <svg class="h-5 w-5 text-red-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p class="text-red-800">{{ loadingError }}</p>
        </div>
        <button
          @click="loadDashboardData"
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm font-medium"
        >
          Retry
        </button>
      </div>

      <!-- Dashboard Content -->
      <template v-else>
        <!-- Statistics Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0 bg-indigo-500 rounded-md p-3">
              <svg class="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Total Tasks</p>
              <p class="text-2xl font-semibold text-gray-900">{{ taskStore.totalTasks }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0 bg-green-500 rounded-md p-3">
              <svg class="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Completed</p>
              <p class="text-2xl font-semibold text-gray-900">{{ taskStore.completedTasks }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-md p-6">
          <div class="flex items-center">
            <div class="flex-shrink-0 bg-yellow-500 rounded-md p-3">
              <svg class="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div class="ml-4">
              <p class="text-sm font-medium text-gray-500">Pending</p>
              <p class="text-2xl font-semibold text-gray-900">{{ taskStore.pendingTasks }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="mb-8 flex flex-col sm:flex-row gap-4">
        <router-link
          to="/tasks/create"
          class="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm"
        >
          <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          Create New Task
        </router-link>
        <router-link
          to="/tasks"
          class="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 shadow-sm"
        >
          View All Tasks
        </router-link>
      </div>

      <!-- Recent Tasks Section -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-8">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-xl font-semibold text-gray-900">Recent Tasks</h2>
          <router-link
            to="/tasks"
            class="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
          >
            View All →
          </router-link>
        </div>
        <div v-if="taskStore.recentTasks.length === 0" class="text-center py-8">
          <p class="text-gray-500">No recent tasks. Create your first task below!</p>
        </div>
        <div v-else class="space-y-3">
          <div
            v-for="task in taskStore.recentTasks"
            :key="task.id"
            class="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div class="flex items-center space-x-3 flex-1">
              <input
                type="checkbox"
                :checked="task.completed"
                @change="toggleTask(task)"
                class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
              />
              <div class="flex-1">
                <h4
                  :class="[
                    'font-medium',
                    task.completed ? 'line-through text-gray-500' : 'text-gray-900'
                  ]"
                >
                  {{ task.title }}
                </h4>
                <div class="flex items-center space-x-3 mt-1 text-sm text-gray-500">
                  <span
                    :class="[
                      'px-2 py-0.5 rounded text-xs font-medium',
                      getPriorityClass(task.priority)
                    ]"
                  >
                    {{ task.priority }}
                  </span>
                  <span v-if="task.due_date">
                    Due: {{ formatDate(task.due_date) }}
                  </span>
                </div>
              </div>
            </div>
            <div class="flex items-center space-x-2">
              <router-link
                :to="`/tasks/${task.id}/edit`"
                class="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                title="Edit task"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </router-link>
            </div>
          </div>
        </div>
      </div>

      </template>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useTaskStore } from '@/stores/taskStore'

const authStore = useAuthStore()
const taskStore = useTaskStore()
const isLoading = ref(true)
const loadingError = ref(null)

const isInitialLoading = computed(() => isLoading.value && taskStore.tasks.length === 0)

const loadDashboardData = async () => {
  isLoading.value = true
  loadingError.value = null
  
  try {
    // Fetch user data if not already loaded
    if (!authStore.user && authStore.token) {
      await authStore.fetchUser()
    }
    
    // Fetch tasks
    await taskStore.fetchTasks()
  } catch (error) {
    loadingError.value = error.response?.data?.message || 'Failed to load dashboard data'
    console.error('Dashboard loading error:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
})

const handleLogout = async () => {
  await authStore.logout()
}

const toggleTask = async (task) => {
  try {
    await taskStore.toggleComplete(task.id, task.completed)
  } catch (error) {
    console.error('Error toggling task:', error)
  }
}

const getPriorityClass = (priority) => {
  const classes = {
    Low: 'bg-green-100 text-green-800',
    Medium: 'bg-yellow-100 text-yellow-800',
    High: 'bg-red-100 text-red-800',
  }
  return classes[priority] || 'bg-gray-100 text-gray-800'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}
</script>

