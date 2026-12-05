
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getAIMemories,
  addAIMemory,
  updateAIMemory,
  deleteAIMemory,
  clearAIMemories,
  updateAIMemoryStatus,
} from '../services/aiService'

function AIMemory() {
  const [memories, setMemories] = useState([])
  const [enabled, setEnabled] = useState(true)
  const [content, setContent] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadMemories = async () => {
    try {
      const response = await getAIMemories()
setMemories(response.data.memories || [])
setEnabled(response.data.enabled)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load AI memories.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    getAIMemories()
      .then((response) => {
        if (active) {
          setMemories(response.data.memories || [])
          setEnabled(response.data.enabled)
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || 'Unable to load AI memories.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleSave = async (event) => {
    event.preventDefault()
    if (!content.trim()) return

    setSaving(true)
    setError('')
    setMessage('')

    try {
      if (editingId) {
        await updateAIMemory(editingId, content.trim())
        setMessage('Memory updated successfully.')
      } else {
        await addAIMemory(content.trim())
        setMessage('Memory saved successfully.')
      }

      setContent('')
      setEditingId(null)
      await loadMemories()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save memory.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (memory) => {
    setEditingId(memory._id)
    setContent(memory.content)
    setMessage('')
    setError('')
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this memory?')) return

    try {
      await deleteAIMemory(id)
      setMessage('Memory deleted successfully.')
      await loadMemories()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete memory.')
    }
  }

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear all AI memories?')) return

    try {
      await clearAIMemories()
      setMemories([])
      setContent('')
      setEditingId(null)
      setMessage('All memories cleared.')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to clear memories.')
    }
  }

  const handleToggle = async () => {
    try {
      setError('')
      const response = await updateAIMemoryStatus(!enabled)
setEnabled(response.data.enabled)
setMessage(response.data.enabled
  ? 'AI Memory enabled.'
  : 'AI Memory disabled.')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update memory settings.')
    }
  }

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>AI Memory Settings</p>
        </div>
        <Link to="/ai">AI Assistant</Link>
      </header>

      <section className="converter-card ai-memory-card">
        <h2>Manage AI Memory</h2>
        <p className="converter-description">
          Save useful preferences and information so the AI can personalize future conversations.
        </p>

        <div className="ai-memory-toggle">
          <div>
            <strong>AI Memory</strong>
            <p>{enabled ? 'Memory is enabled.' : 'Memory is disabled.'}</p>
          </div>
          <button type="button" onClick={handleToggle}>
            {enabled ? 'Disable Memory' : 'Enable Memory'}
          </button>
        </div>

        <form onSubmit={handleSave} className="ai-memory-form">
          <label htmlFor="ai-memory-content">
            {editingId ? 'Edit memory' : 'Add a memory'}
          </label>
          <textarea
            id="ai-memory-content"
            rows={3}
            maxLength={1000}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Example: My preferred language is Roman Urdu."
            disabled={!enabled || saving}
            required
          />
          <div className="ai-memory-actions">
            <button
              className="convert-button"
              type="submit"
              disabled={!enabled || saving || !content.trim()}
            >
              {saving ? 'Saving...' : editingId ? 'Update Memory' : 'Save Memory'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null)
                  setContent('')
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && <p className="currency-error" role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
      </section>

      <section className="converter-card ai-memory-card">
        <div className="ai-memory-list-heading">
          <h2>Saved Memories</h2>
          <button
            type="button"
            onClick={handleClear}
            disabled={memories.length === 0}
          >
            Clear All
          </button>
        </div>

        {loading ? (
          <p>Loading memories...</p>
        ) : memories.length === 0 ? (
          <p>No saved memories yet.</p>
        ) : (
          <div className="ai-memory-list">
            {memories.map((memory) => (
              <article className="ai-memory-item" key={memory._id}>
                <p>{memory.content}</p>
                <div>
                  <button type="button" onClick={() => handleEdit(memory)}>
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(memory._id)}>
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default AIMemory
