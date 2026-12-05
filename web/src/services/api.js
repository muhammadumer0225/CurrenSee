
import axios from 'axios'

const baseURL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add access token to every request
api.interceptors.request.use((config) => {
  const accessToken = localStorage.getItem('accessToken')

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

let refreshPromise = null

// Automatically refresh expired access tokens
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    const excludedUrls = [
      '/auth/login',
      '/auth/signup',
      '/auth/refresh',
      '/auth/forgot-password',
      '/auth/reset-password',
      '/auth/logout',
      '/email-verification/verify',
    ]

    const isExcluded = excludedUrls.some((url) =>
      originalRequest?.url?.includes(url),
    )

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isExcluded
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    const refreshToken = localStorage.getItem('refreshToken')

if (!refreshToken) {
  localStorage.removeItem('accessToken')
  localStorage.removeItem('refreshToken')

  window.dispatchEvent(new Event('auth:session-expired'))
  window.location.assign('/login')

  return Promise.reject(error)
}

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${baseURL}/auth/refresh`, { refreshToken })
          .then((response) => response.data.data)
          .finally(() => {
            refreshPromise = null
          })
      }

      const tokens = await refreshPromise

      localStorage.setItem('accessToken', tokens.accessToken)
      localStorage.setItem('refreshToken', tokens.refreshToken)
      window.dispatchEvent(
  new Event('auth:tokens-refreshed'),
)

      originalRequest.headers.Authorization = `Bearer ${tokens.accessToken}`

      return api(originalRequest)
    } catch (refreshError) {
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
      window.dispatchEvent(new Event('auth:session-expired'))

      window.location.assign('/login')

      return Promise.reject(refreshError)
    }
  },
)

export default api
