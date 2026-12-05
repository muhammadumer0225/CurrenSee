import api from './api'

export const signup = async (userData) => {
  const response = await api.post('/auth/signup', userData)
  return response.data
}

export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials)
  return response.data
}

export const logout = async (refreshToken) => {
  const response = await api.post('/auth/logout', { refreshToken })
  return response.data
}

export const refreshAccessToken = async (refreshToken) => {
  const response = await api.post('/auth/refresh', { refreshToken })
  return response.data
}

export const getProfile = async (accessToken) => {
  const response = await api.get('/profile', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  })
  return response.data
}

export const sendVerificationEmail = async (accessToken) => {
  const response = await api.post(
    '/email-verification/send',
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  )
  return response.data
}

export const verifyEmail = async (token) => {
  const response = await api.post('/email-verification/verify', { token })
  return response.data
}

export const googleLogin = async (idToken) => {
  const response = await api.post('/auth/google', { idToken })
  return response.data
}