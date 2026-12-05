import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCurrencies } from '../services/currencyService'
import {
  getRateAlerts,
  createRateAlert,
  updateRateAlert,
  deleteRateAlert,
} from '../services/rateAlertService'

function RateAlerts() {
  const [currencies, setCurrencies] = useState([])
  const [alerts, setAlerts] = useState([])
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('PKR')
  const [targetRate, setTargetRate] = useState('')
  const [condition, setCondition] = useState('above')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const loadAlerts = async () => {
    try {
      const data = await getRateAlerts()
      setAlerts(data.data || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load alerts.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    Promise.all([getCurrencies(), getRateAlerts()])
      .then(([currencyResult, alertResult]) => {
        if (active) {
          setCurrencies(currencyResult)
          setAlerts(alertResult.data || [])
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message ||
              'Unable to load currencies and alerts.',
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

  const handleCreate = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')

    if (from === to) {
      setError('Please select two different currencies.')
      return
    }

    try {
      setSaving(true)
      await createRateAlert({
        from,
        to,
        targetRate: Number(targetRate),
        condition,
      })
      setTargetRate('')
      setMessage('Rate alert created successfully.')
      await loadAlerts()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create alert.')
    } finally {
      setSaving(false)
    }
  }

  const toggleAlert = async (alert) => {
    setError('')
    try {
      await updateRateAlert(alert._id, {
        isActive: !alert.isActive,
      })
      await loadAlerts()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update alert.')
    }
  }

  const removeAlert = async (id) => {
    if (!window.confirm('Are you sure you want to delete this alert?')) return

    setError('')
    try {
      await deleteRateAlert(id)
      setMessage('Alert deleted successfully.')
      await loadAlerts()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete alert.')
    }
  }

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Rate Alerts</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card">
        <h2>Create rate alert</h2>
        <p className="converter-description">
          Get notified when an exchange rate reaches your target.
        </p>

        <form onSubmit={handleCreate}>
          <div className="currency-fields">
            <div>
              <label htmlFor="alert-from">From</label>
              <select id="alert-from" value={from} onChange={(e) => setFrom(e.target.value)}>
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="alert-to">To</label>
              <select id="alert-to" value={to} onChange={(e) => setTo(e.target.value)}>
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="currency-fields">
            <div>
              <label htmlFor="target-rate">Target rate</label>
              <input
                id="target-rate"
                type="number"
                min="0.000001"
                step="any"
                value={targetRate}
                onChange={(e) => setTargetRate(e.target.value)}
                placeholder="Enter target rate"
                required
              />
            </div>

            <div>
              <label htmlFor="alert-condition">Condition</label>
              <select
                id="alert-condition"
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
              >
                <option value="above">Rate goes above target</option>
                <option value="below">Rate goes below target</option>
              </select>
            </div>
          </div>

          <button className="convert-button" type="submit" disabled={saving || !currencies.length}>
            {saving ? 'Creating...' : 'Create Alert'}
          </button>
        </form>

        {error && <p className="currency-error" role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}
      </section>

      <section className="converter-card">
        <h2>My rate alerts</h2>

        {loading ? (
          <p>Loading alerts...</p>
        ) : alerts.length === 0 ? (
          <p>No rate alerts created yet.</p>
        ) : (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Currency pair</th>
                  <th>Target rate</th>
                  <th>Condition</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {alerts.map((alert) => (
                  <tr key={alert._id}>
                    <td>{alert.from} / {alert.to}</td>
                    <td>{Number(alert.targetRate).toFixed(4)}</td>
                    <td>{alert.condition}</td>
                    <td>
                      {alert.isTriggered
                        ? 'Triggered'
                        : alert.isActive
                          ? 'Active'
                          : 'Inactive'}
                    </td>
                    <td>
                      {!alert.isTriggered && (
                        <button type="button" onClick={() => toggleAlert(alert)}>
                          {alert.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                      <button type="button" onClick={() => removeAlert(alert._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}

export default RateAlerts

