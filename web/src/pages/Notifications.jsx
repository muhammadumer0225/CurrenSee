import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/rateAlertService'

function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadNotifications = async () => {
    try {
      const result = await getNotifications()
      setNotifications(result.data || [])
      setUnreadCount(result.pagination?.unreadCount || 0)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load notifications.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    getNotifications()
      .then((result) => {
        if (active) {
          setNotifications(result.data || [])
          setUnreadCount(result.pagination?.unreadCount || 0)
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load notifications.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleRead = async (id) => {
    try {
      await markNotificationRead(id)
      await loadNotifications()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update notification.')
    }
  }

  const handleReadAll = async () => {
    try {
      await markAllNotificationsRead()
      setMessage('All notifications marked as read.')
      await loadNotifications()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update notifications.')
    }
  }

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Notifications</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card">
        <h2>My Notifications</h2>
        <p className="converter-description">
          Unread notifications: {unreadCount}
        </p>

        {unreadCount > 0 && (
          <button type="button" onClick={handleReadAll}>
            Mark all as read
          </button>
        )}

        {error && <p className="currency-error" role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}

        {loading ? (
          <p>Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p>You have no notifications.</p>
        ) : (
          <div>
            {notifications.map((notification) => (
              <article
                key={notification._id}
                className="notification-item"
              >
                <h3>{notification.title}</h3>
                <p>{notification.message}</p>
                <small>
                  {new Date(notification.createdAt).toLocaleString()}
                </small>

                <p>{notification.isRead ? 'Read' : 'Unread'}</p>

                {!notification.isRead && (
                  <button
                    type="button"
                    onClick={() => handleRead(notification._id)}
                  >
                    Mark as read
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Notifications
