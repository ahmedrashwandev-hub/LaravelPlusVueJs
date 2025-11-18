import api from './api'

/**
 * Task API Service
 * Handles all task-related API calls
 */
export const taskService = {
  /**
   * Get all tasks for the authenticated user
   */
  async getAll() {
    const response = await api.get('/tasks')
    return response.data
  },

  /**
   * Get a single task by ID
   */
  async getById(id) {
    const response = await api.get(`/tasks/${id}`)
    return response.data
  },

  /**
   * Create a new task
   */
  async create(taskData) {
    const response = await api.post('/tasks', taskData)
    return response.data
  },

  /**
   * Update an existing task
   */
  async update(id, taskData) {
    const response = await api.put(`/tasks/${id}`, taskData)
    return response.data
  },

  /**
   * Delete a task
   */
  async delete(id) {
    const response = await api.delete(`/tasks/${id}`)
    return response.data
  },
}

export default taskService

