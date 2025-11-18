import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '@/services/api'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const user = ref(JSON.parse(localStorage.getItem('user')) || null)
  const token = ref(localStorage.getItem('token') || null)
  const loading = ref(false)
  const error = ref(null)

  const isAuthenticated = computed(() => !!token.value)

  const setAuth = (userData, tokenData) => {
    user.value = userData
    token.value = tokenData
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('token', tokenData)
  }

  const clearAuth = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('user')
    localStorage.removeItem('token')
  }

  const register = async (name, email, password, password_confirmation) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/register', {
        name,
        email,
        password,
        password_confirmation,
      })
      setAuth(response.data.user, response.data.token)
      router.push('/dashboard')
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Registration failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  const login = async (email, password) => {
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/login', {
        email,
        password,
      })
      setAuth(response.data.user, response.data.token)
      router.push('/dashboard')
      return response.data
    } catch (err) {
      error.value = err.response?.data?.message || 'Login failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    loading.value = true
    error.value = null
    
    try {
      // Attempt to revoke token on server
      if (token.value) {
        await api.post('/logout')
      }
    } catch (err) {
      // Even if API call fails, we still want to clear local auth
      // This ensures user can always logout locally
      console.error('Logout API error:', err)
    } finally {
      // Always clear authentication data from local storage
      clearAuth()
      loading.value = false
      
      // Redirect to login page
      router.push('/login')
    }
  }

  const fetchUser = async () => {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/user')
      user.value = response.data.user
      localStorage.setItem('user', JSON.stringify(response.data.user))
      return response.data.user
    } catch (err) {
      error.value = err.response?.data?.message || 'Failed to fetch user'
      clearAuth()
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    register,
    login,
    logout,
    fetchUser,
  }
})

