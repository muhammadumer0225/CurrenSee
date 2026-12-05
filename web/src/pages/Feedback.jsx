import { useState } from 'react'
import { Link } from 'react-router-dom'
import { submitFeedback } from '../services/feedbackService'

function Feedback() {
  const [rating, setRating] = useState(5)
  const [category, setCategory] = useState('general')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setSuccess('')
    setError('')

    try {
      await submitFeedback({ rating, category, message })
      setSuccess('Thank you! Your feedback has been submitted.')
      setRating(5)
      setCategory('general')
      setMessage('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit feedback.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Share Your Feedback</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card">
        <h2>We value your feedback</h2>
        <p className="converter-description">
          Help us improve CurrenSee by sharing your experience.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="feedback-rating">Your rating</label>
          <select
            id="feedback-rating"
            value={rating}
            onChange={(event) => setRating(Number(event.target.value))}
          >
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value} {value === 1 ? 'Star' : 'Stars'}
              </option>
            ))}
          </select>

          <label htmlFor="feedback-category">Category</label>
          <select
            id="feedback-category"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="general">General</option>
            <option value="suggestion">Suggestion</option>
            <option value="bug">Bug Report</option>
            <option value="other">Other</option>
          </select>

          <label htmlFor="feedback-message">Your feedback</label>
          <textarea
            id="feedback-message"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Tell us about your experience..."
            rows={6}
            maxLength={2000}
            required
          />

          <button
            className="convert-button"
            type="submit"
            disabled={loading || !message.trim()}
          >
            {loading ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        {success && <p role="status">{success}</p>}
        {error && <p className="currency-error" role="alert">{error}</p>}
      </section>
    </main>
  )
}

export default Feedback