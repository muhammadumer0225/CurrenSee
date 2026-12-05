
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'

import {
  refreshAccessToken as refreshSession,
  getProfile,
  logout as logoutUser,
} from '../services/authService'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)

  const [accessToken, setAccessToken] = useState(
    localStorage.getItem('accessToken'),
  )

  const [refreshToken, setRefreshToken] = useState(
    localStorage.getItem('refreshToken'),
  )

  const [isLoading, setIsLoading] = useState(
    Boolean(localStorage.getItem('refreshToken')),
  )

  const hasRestoredSession = useRef(false)
useEffect(() => {
  const syncTokens = () => {
    setAccessToken(localStorage.getItem('accessToken'))
    setRefreshToken(localStorage.getItem('refreshToken'))
  }

const handleSessionExpired = () => {
  setUser(null)
  setAccessToken(null)
  setRefreshToken(null)
  setIsLoading(false)
}

  window.addEventListener('auth:tokens-refreshed', syncTokens)
  window.addEventListener('auth:session-expired', handleSessionExpired)

  return () => {
    window.removeEventListener('auth:tokens-refreshed', syncTokens)
    window.removeEventListener('auth:session-expired', handleSessionExpired)
  }
}, [])

  // Restore session when application starts
  useEffect(() => {
    if (hasRestoredSession.current) return

    hasRestoredSession.current = true

    const restoreSession = async () => {
      const savedRefreshToken = localStorage.getItem('refreshToken')

      if (!savedRefreshToken) {
        setIsLoading(false)
        return
      }

      try {
        const response = await refreshSession(savedRefreshToken)

        const newAccessToken = response.data.accessToken
        const newRefreshToken = response.data.refreshToken

        localStorage.setItem('accessToken', newAccessToken)
        localStorage.setItem('refreshToken', newRefreshToken)

        setAccessToken(newAccessToken)
        setRefreshToken(newRefreshToken)

        const profile = await getProfile(newAccessToken)
        setUser(profile.user)
      } catch (error) {
        console.error('Session restoration failed:', error.message)

        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')

        setUser(null)
        setAccessToken(null)
        setRefreshToken(null)
      } finally {
        setIsLoading(false)
      }
    }

    restoreSession()
  }, [])

  const login = (userData, access, refresh) => {
    localStorage.setItem('accessToken', access)
    localStorage.setItem('refreshToken', refresh)

    setUser(userData)
    setAccessToken(access)
    setRefreshToken(refresh)
  }

 const logout = async () => {
  try {
    if (refreshToken) {
      await logoutUser(refreshToken)
    }
  } catch (error) {
    console.error('Backend logout failed:', error.message)
  } finally {
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')

    setUser(null)
    setAccessToken(null)
    setRefreshToken(null)
  }
}

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        refreshToken,
        isLoading,
        login,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  return useContext(AuthContext)
}
