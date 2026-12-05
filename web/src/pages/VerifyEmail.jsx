import { useEffect, useState, useRef  } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { verifyEmail, getProfile } from '../services/authService'
import { useAuth } from '../context/AuthContext'

function VerifyEmail() {
  const [searchParams] = useSearchParams()
  const { accessToken, setUser } = useAuth()

  const [status, setStatus] = useState('verifying')
  const [message, setMessage] = useState('Verifying your email...')
  const hasVerified = useRef(false)

  useEffect(() => {
    if (hasVerified.current) return
hasVerified.current = true
    const token = searchParams.get('token')

    if (!token) {
      setStatus('error')
      setMessage('Verification token is missing.')
      return
    }

    const verify = async () => {
      try {
        await verifyEmail(token)

        if (accessToken) {
          const profile = await getProfile(accessToken)
          setUser(profile.user)
        }

        setStatus('success')
        setMessage('Your email has been verified successfully!')
      } catch (error) {
        setStatus('error')
        setMessage(
          error.response?.data?.message ||
            'Email verification failed. The link may be invalid or expired.',
        )
      }
    }

    verify()
  }, [searchParams, accessToken, setUser])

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
