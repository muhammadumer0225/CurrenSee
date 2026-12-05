
import { useState } from 'react'
import { sendVerificationEmail } from '../services/authService'
import { useAuth } from '../context/AuthContext'

function ResendVerification() {
  const { accessToken } = useAuth()

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleResend = async () => {
    setMessage('')
    setError('')
    setLoading(true)

    try {
      await sendVerificationEmail(accessToken)
      setMessage('Verification email sent successfully. Please check your inbox.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to send verification email. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main>
      <h1>Verify Your Email</h1>

      <p>Please verify your email address to complete your account setup.</p>

      <button
        type="button"
        onClick={handleResend}
        disabled={loading || !accessToken}
      >
        {loading ? 'Sending...' : 'Resend Verification Email'}
      </button>

      {!accessToken && (
        <p role="alert">Please login first to resend the verification email.</p>
      )}

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </main>
  )
}

export default ResendVerification
