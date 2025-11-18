<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <h3 class="text-lg font-semibold text-gray-900 mb-4">
      {{ editingTask ? 'Edit Task' : 'Create New Task' }}
    </h3>
    <form @submit.prevent="handleSubmit">
      <div class="space-y-4">
        <div>
          <label for="title" class="block text-sm font-medium text-gray-700">Title *</label>
          <input
            id="title"
            v-model="form.title"
            type="text"
            required
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
            placeholder="Enter task title"
          />
        </div>

        <div>
          <label for="description" class="block text-sm font-medium text-gray-700">Description</label>
          <textarea
            id="description"
            v-model="form.description"
            rows="3"
            class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
            placeholder="Enter task description"
          ></textarea>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label for="priority" class="block text-sm font-medium text-gray-700">Priority *</label>
            <select
              id="priority"
              v-model="form.priority"
              required
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>

          <div>
            <label for="due_date" class="block text-sm font-medium text-gray-700">Due Date</label>
            <input
              id="due_date"
              v-model="form.due_date"
              type="date"
              class="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm px-3 py-2 border"
            />
          </div>
        </div>

        <div class="flex items-center">
          <input
            id="completed"
            v-model="form.completed"
            type="checkbox"
            class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
          />
          <label for="completed" class="ml-2 block text-sm text-gray-900">Mark as completed</label>
        </div>
      </div>

      <div class="mt-6 flex justify-end space-x-3">
        <button
          v-if="editingTask"
          type="button"
          @click="cancelEdit"
          class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          :disabled="taskStore.loading"
          class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {{ editingTask ? 'Update Task' : 'Create Task' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useTaskStore } from '@/stores/taskStore'

const props = defineProps({
  task: {
    type: Object,
    default: null,
  },
})

const emit = defineEmits(['cancel', 'success'])

const taskStore = useTaskStore()
const editingTask = ref(props.task)

const form = ref({
  title: '',
  description: '',
  priority: 'Medium',
  due_date: '',
  completed: false,
})

watch(() => props.task, (newTask) => {
  editingTask.value = newTask
  if (newTask) {
    form.value = {
      title: newTask.title || '',
      description: newTask.description || '',
      priority: newTask.priority || 'Medium',
      due_date: newTask.due_date || '',
      completed: newTask.completed || false,
    }
  } else {
    resetForm()
  }
}, { immediate: true })

const resetForm = () => {
  form.value = {
    title: '',
    description: '',
    priority: 'Medium',
    due_date: '',
    completed: false,
  }
}

const handleSubmit = async () => {
  try {
    const taskData = {
      title: form.value.title,
      description: form.value.description,
      priority: form.value.priority,
      due_date: form.value.due_date || null,
      completed: form.value.completed,
    }

    if (editingTask.value) {
      await taskStore.updateTask(editingTask.value.id, taskData)
    } else {
      await taskStore.createTask(taskData)
      resetForm()
    }
    emit('success')
    editingTask.value = null
  } catch (error) {
    // Error is handled in the store
  }
}

const cancelEdit = () => {
  editingTask.value = null
  resetForm()
  emit('cancel')
}
</script>

