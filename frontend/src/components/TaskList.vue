<template>
  <div class="space-y-4">
    <div v-if="taskStore.loading && taskStore.tasks.length === 0" class="text-center py-12">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      <p class="mt-2 text-gray-600">Loading tasks...</p>
    </div>

    <div v-else-if="taskStore.filteredTasks.length === 0" class="text-center py-12">
      <p class="text-gray-500">No tasks found.</p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="task in taskStore.filteredTasks"
        :key="task.id"
        class="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow"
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
                <h4
                  :class="[
                    'text-lg font-semibold',
                    task.completed ? 'line-through text-gray-500' : 'text-gray-900'
                  ]"
                >
                  {{ task.title }}
                </h4>
                <p
                  v-if="task.description"
                  :class="[
                    'mt-1 text-sm',
                    task.completed ? 'text-gray-400' : 'text-gray-600'
                  ]"
                >
                  {{ task.description }}
                </p>
                <div class="mt-2 flex items-center space-x-4 text-sm">
                  <span
                    :class="[
                      'px-2 py-1 rounded-full text-xs font-medium',
                      getPriorityClass(task.priority)
                    ]"
                  >
                    {{ task.priority }}
                  </span>
                  <span v-if="task.due_date" class="text-gray-500">
                    Due: {{ formatDate(task.due_date) }}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div class="flex items-center space-x-2 ml-4">
            <button
              @click="editTask(task)"
              class="p-2 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
              title="Edit task"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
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
              class="px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useTaskStore } from '@/stores/taskStore'

const emit = defineEmits(['edit'])

const taskStore = useTaskStore()
const taskToDelete = ref(null)

const toggleTask = async (task) => {
  try {
    await taskStore.toggleComplete(task.id, task.completed)
  } catch (error) {
    // Error is handled in the store
  }
}

const editTask = (task) => {
  emit('edit', task)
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
      // Error is handled in the store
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
</script>

