
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { sendAIMessage, getAIUsage } from '../services/aiService'

function AIAssistant() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [usage, setUsage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef(null)

  const loadUsage = async () => {
    try {
      const response = await getAIUsage()
      setUsage(response.usage)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load AI usage.')
    }
  }

  useEffect(() => {
    let active = true

    getAIUsage()
      .then((response) => {
        if (active) setUsage(response.usage)
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load AI usage.')
        }
      })

    return () => {
      active = false
    }
  }, [user])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSend = async (event) => {
    event.preventDefault()

    const text = message.trim()
    if (!text || loading) return

    const updatedMessages = [...messages, { role: 'user', content: text }]

    setMessages(updatedMessages)
    setMessage('')
    setError('')
    setLoading(true)

    try {
      const response = await sendAIMessage(updatedMessages)
      const reply = response.data.reply

      setMessages([
        ...updatedMessages,
        { role: 'assistant', content: reply },
      ])

      if (response.usage) setUsage(response.usage)
      else await loadUsage()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to get AI response.')
      await loadUsage()
    } finally {
      setLoading(false)
    }
  }

  const remaining = usage?.remaining ?? null

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee AI</h1>
          <p>Your currency and finance assistant</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card ai-chat-card">
        <div className="ai-chat-heading">
          <div>
            <h2>AI Assistant</h2>
            <p className="converter-description">
              Ask about exchange rates, currencies, forex concepts and CurrenSee.
            </p>
          </div>

          {usage && (
            <div className="ai-usage">
              <strong>{remaining}</strong>
              <span>requests left today</span>
            </div>
          )}
        </div>

        {!user && (
          <p className="ai-guest-note">
            Guest access: 5 requests per day. <Link to="/login">Login</Link> for 50 daily requests.
          </p>
        )}

        <div className="ai-messages" aria-live="polite">
          {messages.length === 0 && (
            <div className="ai-welcome">
              <h3>How can I help you?</h3>
              <p>Try asking: "What is an exchange rate?" or "Explain USD to PKR."</p>
            </div>
          )}

          {messages.map((item, index) => (
            <div
              key={index}
              className={`ai-message ${item.role === 'user' ? 'ai-user-message' : 'ai-assistant-message'}`}
            >
              <strong>{item.role === 'user' ? 'You' : 'CurrenSee AI'}</strong>
              <p>{item.content}</p>
            </div>
          ))}

          {loading && (
            <div className="ai-message ai-assistant-message">
              <strong>CurrenSee AI</strong>
              <p>Thinking...</p>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {error && <p className="currency-error" role="alert">{error}</p>}

        <form className="ai-chat-form" onSubmit={handleSend}>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Ask your question..."
            rows={3}
            maxLength={4000}
            disabled={loading || remaining === 0}
            required
          />

          <button
            className="convert-button"
            type="submit"
            disabled={loading || !message.trim() || remaining === 0}
          >
            {loading ? 'Sending...' : 'Send Message'}
          </button>
        </form>

        <p className="ai-disclaimer">
          AI responses may be inaccurate. Forecasts and financial information are not guaranteed.
        </p>
      </section>
    </main>
  )
}

export default AIAssistant
