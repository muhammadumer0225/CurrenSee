import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { verifyEmail, getProfile } from '../services/authService'
import { useAuth } from '../context/useAuth'

function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const { accessToken, setUser } = useAuth()

  const token = searchParams.get('token')

  const [status, setStatus] = useState(token ? 'verifying' : 'error')
  const [message, setMessage] = useState(
    token ? 'Verifying your email...' : 'Verification token is missing.',
  )

  useEffect(() => {
    if (!token) return

    let active = true

    const verify = async () => {
      try {
        await verifyEmail(token)

        if (accessToken) {
          const profile = await getProfile(accessToken)

          if (active) setUser(profile.user)
        }

        if (active) {
          setStatus('success')
          setMessage('Your email has been verified successfully!')
        }
      } catch (error) {
        if (active) {
          setStatus('error')
          setMessage(
            error.response?.data?.message ||
              'Email verification failed. The link may be invalid or expired.',
          )
        }
      }
    }

    verify()

    return () => {
      active = false
    }
  }, [token, accessToken, setUser])

  return (
    <main>
      <h1>Email Verification</h1>

      <p role="status">{message}</p>

      {status === 'success' && (
        <Link to="/login">Go to Login</Link>
      )}

      {status === 'error' && (
        <Link to="/signup">Back to Signup</Link>
      )}
    </main>
  )
}

export default VerifyEmail
