
import React, { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import api, { saveTokens, clearTokens } from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    restoreSession()
  }, [])

  const restoreSession = async () => {
    try {
      const token = await AsyncStorage.getItem('accessToken')

      if (!token) return

      const response = await api.get('/profile')
      setUser(response.data.user || response.data)
    } catch (error) {
      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken')

        if (!refreshToken) {
          await clearTokens()
          return
        }

        const response = await api.post('/auth/refresh', {
          refreshToken,
        })

        const data = response.data.data || response.data

        await saveTokens(data.accessToken, data.refreshToken)

        const profile = await api.get('/profile')
        setUser(profile.data.user || profile.data)
      } catch {
        await clearTokens()
      }
    } finally {
      setLoading(false)
    }
  }

  const login = async (email, password) => {
    const response = await api.post('/auth/login', {
      email,
      password,
    })

    const data = response.data.data || response.data

    await saveTokens(data.accessToken, data.refreshToken)
    setUser(data.user)

    return data.user
  }

  const signup = async (name, email, password) => {
    const response = await api.post('/auth/signup', {
      name,
      email,
      password,
    })

    return response.data.data || response.data
  }

  const logout = async () => {
    try {
      const refreshToken = await AsyncStorage.getItem('refreshToken')

      await api.post('/auth/logout', { refreshToken })
    } catch {
      // Clear local session even if server logout fails.
    } finally {
      await clearTokens()
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, signup, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
