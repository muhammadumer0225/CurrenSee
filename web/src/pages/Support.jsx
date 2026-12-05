import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  createSupportTicket,
  getMySupportTickets,
} from '../services/supportService'

function Support() {
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState('other')
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadTickets = async () => {
    try {
      setTickets(await getMySupportTickets())
    } catch {
      setError('Unable to load your support tickets.')
    }
  }

  useEffect(() => {
    let active = true

    getMySupportTickets()
      .then((result) => {
        if (active) setTickets(result)
      })
      .catch(() => {
        if (active) {
          setError('Unable to load your support tickets.')
        }
      })

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await createSupportTicket({ subject, message, category })
      setSubject('')
      setMessage('')
      setCategory('other')
      setSuccess('Your support ticket has been created.')
      await loadTickets()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create support ticket.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Customer Support</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card support-card">
        <h2>Create a Support Ticket</h2>
        <p className="converter-description">
          Describe your issue and our support team will review your request.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="support-subject">Subject</label>
          <input
            id="support-subject"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            maxLength={150}
            placeholder="Enter ticket subject"
            required
          />

          <label htmlFor="support-category">Category</label>
          <select
            id="support-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="account">Account</option>
            <option value="currency">Currency</option>
            <option value="technical">Technical</option>
            <option value="other">Other</option>
          </select>

          <label htmlFor="support-message">Describe your issue</label>
          <textarea
            id="support-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            rows={6}
            maxLength={3000}
            placeholder="Explain how we can help..."
            required
          />

          <button
            className="convert-button"
            type="submit"
            disabled={loading || !subject.trim() || !message.trim()}
          >
            {loading ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </form>

        {success && <p role="status">{success}</p>}
        {error && <p className="currency-error" role="alert">{error}</p>}
      </section>

      <section className="converter-card support-card ticket-list">
        <h2>My Support Tickets</h2>

        {tickets.length === 0 ? (
          <p className="converter-description">You haven't created any tickets yet.</p>
        ) : (
          tickets.map((ticket) => (
            <article className="ticket-item" key={ticket._id}>
              <h3>{ticket.subject}</h3>
              <p>{ticket.message}</p>
              <p className="converter-description">
                Category: {ticket.category} · Status: {ticket.status.replace('_', ' ')}
              </p>
              {ticket.adminResponse && (
                <p><strong>Support response:</strong> {ticket.adminResponse}</p>
              )}
              <small>{new Date(ticket.createdAt).toLocaleString()}</small>
            </article>
          ))
        )}
      </section>
    </main>
  )
}

export default Support