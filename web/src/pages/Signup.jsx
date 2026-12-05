
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { GoogleLogin } from '@react-oauth/google'

import {
  signup,
  googleLogin as googleLoginUser,
} from '../services/authService'

import { useAuth } from '../context/AuthContext'

function Signup() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const data = await signup(formData)

      login(data.user, data.accessToken, data.refreshToken)

      setMessage('Account created! Please check your email for verification.')
      setFormData({ name: '', email: '', password: '' })
    } catch (err) {
      setError(
        err.response?.data?.message || 'Signup failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (response) => {
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const result = await googleLoginUser(response.credential)

      login(
        result.data.user,
        result.data.accessToken,
        result.data.refreshToken,
      )

      navigate('/dashboard', {
        replace: true,
        state: { loginSuccess: true },
      })
    } catch (err) {
      setError(
        err.response?.data?.message || 'Google signup failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <h1>Create Your CurrenSee Account</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            minLength={2}
            maxLength={50}
            required
          />
        </div>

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
            minLength={8}
            maxLength={128}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Creating Account...' : 'Sign Up'}
        </button>
      </form>

      <p>OR</p>

      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={() => setError('Google signup was unsuccessful.')}
      />

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </main>
  )
}

export default Signup
