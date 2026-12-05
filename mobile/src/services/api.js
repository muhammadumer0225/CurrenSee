
import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'http://192.168.1.3:5000/api/v1'

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const saveTokens = async (accessToken, refreshToken) => {
  await AsyncStorage.multiSet([
    ['accessToken', accessToken],
    ['refreshToken', refreshToken],
  ])
}

export const clearTokens = async () => {
  await AsyncStorage.multiRemove([
    'accessToken',
    'refreshToken',
  ])
}

// Attach access token to every request
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('accessToken')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Automatically refresh expired access tokens
let refreshPromise = null

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/signup') ||
      originalRequest.url?.includes('/auth/refresh')
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = (async () => {
          const refreshToken = await AsyncStorage.getItem('refreshToken')

          if (!refreshToken) {
            throw new Error('Refresh token not found')
          }

          const response = await axios.post(
            `${API_URL}/auth/refresh`,
            { refreshToken },
            { timeout: 20000 }
          )

          const data = response.data.data || response.data

          if (!data.accessToken || !data.refreshToken) {
            throw new Error('Invalid refresh response')
          }

          await saveTokens(data.accessToken, data.refreshToken)

          return data.accessToken
        })()
      }

      const newAccessToken = await refreshPromise

      originalRequest.headers = originalRequest.headers || {}
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

      return api(originalRequest)
    } catch (refreshError) {
      await clearTokens()
      return Promise.reject(refreshError)
    } finally {
      refreshPromise = null
    }
  }
)

export default api
