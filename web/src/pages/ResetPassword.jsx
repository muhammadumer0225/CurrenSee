
import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import api from '../services/api'

function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')

    if (!token) {
      setError('Invalid or missing reset link.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    try {
const response = await api.post('/auth/reset-password', {
  token,
  newPassword: password,
})

      setMessage(response.data.message)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to reset password. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <h1>Reset Password</h1>

      {token ? (
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="password">New Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              maxLength={128}
              required
            />
          </div>

          <div>
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" disabled={loading || Boolean(message)}>
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      ) : (
        <p>Invalid or missing reset link.</p>
      )}

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}

      {message && <Link to="/login">Go to Login</Link>}
    </main>
  )
}

export default ResetPassword
