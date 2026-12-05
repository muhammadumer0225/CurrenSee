
import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { sendVerificationEmail } from '../services/authService'

function EmailVerificationReminder() {
  const { user, accessToken } = useAuth()

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (!user || user.isEmailVerified) {
    return null
  }

  const handleResend = async () => {
    setMessage('')
    setError('')
    setLoading(true)

    try {
      await sendVerificationEmail(accessToken)
      setMessage('Verification email sent. Please check your inbox.')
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
    <section role="status">
      <p>
        Your email address is not verified. Please verify your email to
        complete your account setup.
      </p>

      <button onClick={handleResend} disabled={loading || !accessToken}>
        {loading ? 'Sending...' : 'Resend Verification Email'}
      </button>

      {message && <p>{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

export default EmailVerificationReminder
