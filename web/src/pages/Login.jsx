
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'

import {
  login as loginUser,
  googleLogin as googleLoginUser,
} from '../services/authService'

import { useAuth } from '../context/AuthContext'

function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSuccess = (data) => {
    login(data.user, data.accessToken, data.refreshToken)

    navigate('/dashboard', {
      replace: true,
      state: { loginSuccess: true },
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const data = await loginUser(formData)
      handleSuccess(data.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Login failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (response) => {
    setError('')
    setLoading(true)

    try {
      const data = await googleLoginUser(response.credential)
      handleSuccess(data.data)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Google login failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <h1>Login to CurrenSee</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p>OR</p>

      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={() => setError('Google login was unsuccessful.')}
      />

      <p>
        <a href="/forgot-password">Forgot Password?</a>
      </p>

      {error && <p role="alert">{error}</p>}
    </main>
  )
}

export default Login
