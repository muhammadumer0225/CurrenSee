import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getCurrencies, getHistoricalRates } from '../services/currencyService'

function getDateString(date) {
  return date.toISOString().split('T')[0]
}

function HistoricalRates() {
  const today = getDateString(new Date())
  const monthAgo = new Date()
  monthAgo.setDate(monthAgo.getDate() - 30)

  const [currencies, setCurrencies] = useState([])
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('PKR')
  const [startDate, setStartDate] = useState(getDateString(monthAgo))
  const [endDate, setEndDate] = useState(today)
  const [rates, setRates] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getCurrencies()
      .then(setCurrencies)
      .catch(() => setError('Unable to load supported currencies.'))
  }, [])

  const loadRates = async (event) => {
    event.preventDefault()
    setError('')
    setRates([])

    if (startDate > endDate) {
      setError('Start date cannot be after end date.')
      return
    }

    try {
      setLoading(true)
      const data = await getHistoricalRates({
        from,
        to,
        startDate,
        endDate,
      })
      setRates(data.rates)
      if (!data.rates.length) {
        setError('No historical rates found for this date range.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load historical rates.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Historical Exchange Rates</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card historical-card">
        <h2>Exchange rate history</h2>
        <p className="converter-description">
          Explore how exchange rates have changed over time.
        </p>

        <form onSubmit={loadRates}>
          <div className="currency-fields">
            <div>
              <label htmlFor="history-from">From</label>
              <select
                id="history-from"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
                disabled={!currencies.length}
              >
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="history-to">To</label>
              <select
                id="history-to"
                value={to}
                onChange={(event) => setTo(event.target.value)}
                disabled={!currencies.length}
              >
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
              <label htmlFor="start-date">Start date</label>
              <input
                id="start-date"
                type="date"
                value={startDate}
                max={endDate}
                onChange={(event) => setStartDate(event.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="end-date">End date</label>
              <input
                id="end-date"
                type="date"
                value={endDate}
                min={startDate}
                max={today}
                onChange={(event) => setEndDate(event.target.value)}
                required
              />
            </div>
          </div>

          <button
            className="convert-button"
            type="submit"
            disabled={loading || !currencies.length}
          >
            {loading ? 'Loading rates...' : 'Show historical rates'}
          </button>
        </form>

        {error && <p className="currency-error" role="alert">{error}</p>}

        {rates.length > 0 && (
          <div className="historical-results">
            <h3>
              {from} to {to}
            </h3>
            <p className="converter-description">
              {startDate} — {endDate}
            </p>

            <div className="historical-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={rates}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => date.slice(5)}
                    minTickGap={25}
                  />
                  <YAxis domain={['auto', 'auto']} />
                  <Tooltip
                    labelFormatter={(date) => `Date: ${date}`}
                    formatter={(value) => [
                      Number(value).toFixed(4),
                      `1 ${from} in ${to}`,
                    ]}
                  />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <p className="historical-count">
              {rates.length} historical rate records
            </p>
          </div>
        )}
      </section>

      <footer className="currency-footer">
        Exchange rates are reference rates and may not reflect live market prices.
      </footer>
    </main>
  )
}

export default HistoricalRates
