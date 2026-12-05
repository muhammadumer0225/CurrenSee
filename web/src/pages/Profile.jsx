
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

function Profile() {
  const { user, accessToken, setUser } = useAuth()

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
const [newPassword, setNewPassword] = useState('')
const [passwordMessage, setPasswordMessage] = useState('')
const [passwordError, setPasswordError] = useState('')
const [passwordLoading, setPasswordLoading] = useState(false)

  useEffect(() => {
    setName(user?.name || '')
    setEmail(user?.email || '')
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await api.patch(
        '/profile',
        { name, email },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      )

      setUser(response.data.user)
      setMessage(response.data.message)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Unable to update profile. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
  e.preventDefault()
  setPasswordMessage('')
  setPasswordError('')
  setPasswordLoading(true)

  try {
    const response = await api.patch(
      '/profile/change-password',
      {
        currentPassword,
        newPassword,
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    )

    setPasswordMessage(response.data.message)
    setCurrentPassword('')
    setNewPassword('')
  } catch (err) {
    setPasswordError(
      err.response?.data?.message ||
        'Unable to change password. Please try again.',
    )
  } finally {
    setPasswordLoading(false)
  }
}

  return (
    <main>
      <h1>My Profile</h1>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="name">Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            minLength={2}
            maxLength={50}
            required
          />
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Updating...' : 'Update Profile'}
        </button>
      </form>

      <h2>Change Password</h2>

<form onSubmit={handlePasswordChange}>
  <div>
    <label htmlFor="currentPassword">Current Password</label>
    <input
      id="currentPassword"
      type="password"
      value={currentPassword}
      onChange={(e) => setCurrentPassword(e.target.value)}
      required
    />
  </div>

  <div>
    <label htmlFor="newPassword">New Password</label>
    <input
      id="newPassword"
      type="password"
      value={newPassword}
      onChange={(e) => setNewPassword(e.target.value)}
      minLength={8}
      maxLength={128}
      required
    />
  </div>

  <button type="submit" disabled={passwordLoading}>
    {passwordLoading ? 'Changing...' : 'Change Password'}
  </button>
</form>

{passwordMessage && <p role="status">{passwordMessage}</p>}
{passwordError && <p role="alert">{passwordError}</p>}

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </main>
  )
}

export default Profile
