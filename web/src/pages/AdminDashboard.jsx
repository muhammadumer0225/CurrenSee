import { useEffect, useState } from 'react'
import { useAuth } from '../context/useAuth'
import { getFeedbacks } from '../services/feedbackService'
import {
  getAllSupportTickets,
  updateSupportTicket,
} from '../services/supportService'

function AdminDashboard() {
  const { user } = useAuth()

  const [feedbacks, setFeedbacks] = useState([])
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [responses, setResponses] = useState({})

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [feedbackResult, ticketResult] = await Promise.all([
        getFeedbacks(1, 50),
        getAllSupportTickets(),
      ])

      setFeedbacks(feedbackResult.data || [])
      setTickets(ticketResult || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    Promise.all([
      getFeedbacks(1, 50),
      getAllSupportTickets(),
    ])
      .then(([feedbackResult, ticketResult]) => {
        if (active) {
          setFeedbacks(feedbackResult.data || [])
          setTickets(ticketResult || [])
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Failed to load admin data.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleTicketUpdate = async (ticket) => {
    try {
      setUpdatingId(ticket._id)
      setError('')

      await updateSupportTicket(ticket._id, {
        status: ticket.status,
        adminResponse: responses[ticket._id] ?? ticket.adminResponse ?? '',
      })

      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update ticket.')
    } finally {
      setUpdatingId(null)
    }
  }

  const averageRating = feedbacks.length
    ? (
        feedbacks.reduce((total, item) => total + item.rating, 0) /
        feedbacks.length
      ).toFixed(1)
    : '0.0'

  const openTickets = tickets.filter(
    (ticket) => ticket.status === 'open' || ticket.status === 'in_progress'
  ).length

  if (loading) return <main><p>Loading admin dashboard...</p></main>

  return (
    <main className="admin-dashboard">
      <h1>CurrenSee Admin Dashboard</h1>
      <p>Welcome, {user?.name}!</p>
      <p>Role: {user?.role}</p>

      {error && <p className="error-message">{error}</p>}

      <section className="admin-stats">
        <article className="admin-stat">
          <h3>Total Feedback</h3>
          <p>{feedbacks.length}</p>
        </article>

        <article className="admin-stat">
          <h3>Average Rating</h3>
          <p>{averageRating} / 5</p>
        </article>

        <article className="admin-stat">
          <h3>Total Tickets</h3>
          <p>{tickets.length}</p>
        </article>

        <article className="admin-stat">
          <h3>Open Tickets</h3>
          <p>{openTickets}</p>
        </article>
      </section>

      <section className="admin-section">
        <h2>User Feedback</h2>

        {feedbacks.length === 0 ? (
          <p>No feedback submitted yet.</p>
        ) : (
          feedbacks.map((item) => (
            <article className="admin-item" key={item._id}>
              <h3>{item.user?.name || 'Unknown User'}</h3>
              <p>{item.user?.email}</p>
              <p>Rating: {'⭐'.repeat(item.rating)} ({item.rating}/5)</p>
              <p>Category: {item.category}</p>
              <p>{item.message}</p>
              <small>{new Date(item.createdAt).toLocaleString()}</small>
            </article>
          ))
        )}
      </section>

      <section className="admin-section">
        <h2>Support Tickets</h2>

        {tickets.length === 0 ? (
          <p>No support tickets submitted yet.</p>
        ) : (
          tickets.map((ticket) => (
            <article className="admin-item" key={ticket._id}>
              <h3>{ticket.subject}</h3>
              <p>
                User: {ticket.user?.name || 'Unknown User'} (
                {ticket.user?.email || 'No email'})
              </p>
              <p>Category: {ticket.category}</p>
              <p>{ticket.message}</p>
              <small>
                Created: {new Date(ticket.createdAt).toLocaleString()}
              </small>

              <div className="admin-ticket-controls">
                <label htmlFor={`status-${ticket._id}`}>Ticket Status</label>
                <select
                  id={`status-${ticket._id}`}
                  value={ticket.status}
                  onChange={(event) =>
                    setTickets((current) =>
                      current.map((item) =>
                        item._id === ticket._id
                          ? { ...item, status: event.target.value }
                          : item
                      )
                    )
                  }
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>

                <label htmlFor={`response-${ticket._id}`}>Admin Response</label>
                <textarea
                  id={`response-${ticket._id}`}
                  rows="3"
                  maxLength="3000"
                  placeholder="Write a response to the user..."
                  value={responses[ticket._id] ?? ticket.adminResponse ?? ''}
                  onChange={(event) =>
                    setResponses((current) => ({
                      ...current,
                      [ticket._id]: event.target.value,
                    }))
                  }
                />

                <button
                  type="button"
                  disabled={updatingId === ticket._id}
                  onClick={() => handleTicketUpdate(ticket)}
                >
                  {updatingId === ticket._id ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      <button type="button" onClick={loadData}>Refresh Dashboard</button>
    </main>
  )
}

export default AdminDashboard
