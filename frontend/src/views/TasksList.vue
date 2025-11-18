<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div class="flex justify-between items-center">
          <h1 class="text-2xl font-bold text-gray-900">All Tasks</h1>
          <div class="flex items-center space-x-4">
            <router-link
              to="/tasks/create"
              class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm font-medium"
            >
              + Create Task
            </router-link>
            <router-link
              to="/dashboard"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Dashboard
            </router-link>
            <span class="text-sm text-gray-600">Welcome, {{ authStore.user?.name }}</span>
            <button
              @click="handleLogout"
              :disabled="authStore.loading"
              class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm font-medium disabled:opacity-50"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- Filters -->
      <div class="bg-white rounded-lg shadow-md p-6 mb-6">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
          <h2 class="text-xl font-semibold text-gray-900">Filter Tasks</h2>
          <div class="flex space-x-2">
            <button
              @click="taskStore.setFilter('all')"
              :class="[
                'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                taskStore.filter === 'all'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              All ({{ taskStore.totalTasks }})
            </button>
            <button
              @click="taskStore.setFilter('pending')"
              :class="[
                'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                taskStore.filter === 'pending'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              Pending ({{ taskStore.pendingTasks }})
            </button>
            <button
              @click="taskStore.setFilter('completed')"
              :class="[
                'px-4 py-2 rounded-md text-sm font-medium transition-colors',
                taskStore.filter === 'completed'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              ]"
            >
              Completed ({{ taskStore.completedTasks }})
            </button>
          </div>
        </div>
      </div>

      <!-- Error Message -->
      <div v-if="taskStore.error" class="mb-6 rounded-md bg-red-50 p-4">
        <div class="flex">
          <div class="flex-shrink-0">
            <svg class="h-5 w-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="ml-3">
            <p class="text-sm text-red-800">{{ taskStore.error }}</p>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="taskStore.loading && taskStore.tasks.length === 0" class="bg-white rounded-lg shadow-md p-12 text-center">
        <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        <p class="mt-4 text-gray-600">Loading tasks...</p>
      </div>

      <!-- Empty State -->
      <div v-else-if="taskStore.filteredTasks.length === 0" class="bg-white rounded-lg shadow-md p-12 text-center">
        <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        <h3 class="mt-2 text-sm font-medium text-gray-900">No tasks found</h3>
        <p class="mt-1 text-sm text-gray-500">
          {{ taskStore.filter === 'all' ? 'Get started by creating a new task.' : `No ${taskStore.filter} tasks found.` }}
        </p>
        <div class="mt-6">
          <router-link
            to="/tasks/create"
            class="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
          >
            + Create Task
          </router-link>
        </div>
      </div>

      <!-- Tasks List -->
      <div v-else class="space-y-4">
        <div
          v-for="task in taskStore.filteredTasks"
          :key="task.id"
          class="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <div class="flex items-center space-x-3">
                <input
                  :id="`task-${task.id}`"
                  type="checkbox"
                  :checked="task.completed"
                  @change="toggleTask(task)"
                  class="h-5 w-5 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded cursor-pointer"
                />
                <div class="flex-1">
                  <h3
                    :class="[
                      'text-lg font-semibold',
                      task.completed ? 'line-through text-gray-500' : 'text-gray-900'
                    ]"
                  >
                    {{ task.title }}
                  </h3>
                  <p
                    v-if="task.description"
                    :class="[
                      'mt-1 text-sm',
                      task.completed ? 'text-gray-400' : 'text-gray-600'
                    ]"
                  >
                    {{ task.description }}
                  </p>
                  <div class="mt-3 flex items-center space-x-4 text-sm">
                    <span
                      :class="[
                        'px-2 py-1 rounded-full text-xs font-medium',
                        getPriorityClass(task.priority)
                      ]"
                    >
                      {{ task.priority }}
                    </span>
                    <span v-if="task.due_date" class="text-gray-500">
                      <svg class="inline-block w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Due: {{ formatDate(task.due_date) }}
                    </span>
                    <span
                      :class="[
                        'px-2 py-1 rounded-full text-xs font-medium',
                        task.completed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      ]"
                    >
                      {{ task.completed ? 'Completed' : 'Pending' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div class="flex items-center space-x-2 ml-4">
              <router-link
                :to="`/tasks/${task.id}/edit`"
                class="p-2 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                title="Edit task"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </router-link>
              <button
                @click="confirmDelete(task)"
                class="p-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
                title="Delete task"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Delete Confirmation Modal -->
      <div
        v-if="taskToDelete"
        class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50"
        @click="taskToDelete = null"
      >
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white" @click.stop>
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-2">Delete Task</h3>
            <p class="text-sm text-gray-500 mb-4">
              Are you sure you want to delete "{{ taskToDelete.title }}"? This action cannot be undone.
            </p>
            <div class="flex justify-end space-x-3">
              <button
                @click="taskToDelete = null"
                class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                @click="deleteTask"
                :disabled="taskStore.loading"
                class="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
              >
                <span v-if="taskStore.loading">Deleting...</span>
                <span v-else>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useTaskStore } from '@/stores/taskStore'

const router = useRouter()
const authStore = useAuthStore()
const taskStore = useTaskStore()
const taskToDelete = ref(null)

onMounted(async () => {
  try {
    await taskStore.fetchTasks()
  } catch (error) {
    console.error('Error loading tasks:', error)
  }
})

const toggleTask = async (task) => {
  try {
    await taskStore.toggleComplete(task.id, task.completed)
  } catch (error) {
    console.error('Error toggling task:', error)
  }
}

const confirmDelete = (task) => {
  taskToDelete.value = task
}

const deleteTask = async () => {
  if (taskToDelete.value) {
    try {
      await taskStore.deleteTask(taskToDelete.value.id)
      taskToDelete.value = null
    } catch (error) {
      console.error('Error deleting task:', error)
    }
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

const handleLogout = async () => {
  await authStore.logout()
}
</script>

