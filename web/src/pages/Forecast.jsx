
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
  Legend,
} from 'recharts'
import { getCurrencies } from '../services/currencyService'
import { getForecast } from '../services/forecastService'

function Forecast() {
  const [currencies, setCurrencies] = useState([])
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('PKR')
  const [horizon, setHorizon] = useState(7)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getCurrencies()
      .then(setCurrencies)
      .catch(() => setError('Unable to load currencies.'))
  }, [])

  const loadForecast = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const data = await getForecast({
        from,
        to,
        horizons: [1, 7, 30],
      })

      if (!data.success) {
        throw new Error('Forecast could not be generated.')
      }

      setResult(data.results)
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        'Unable to generate forecast.',
      )
    } finally {
      setLoading(false)
    }
  }

  const arima = result?.arima?.forecasts?.[`${horizon}d`]
  const ets = result?.ets?.forecasts?.[`${horizon}d`]

  const chartData = arima && ets
    ? arima.forecasts.map((item, index) => ({
        date: item.date,
        ARIMA: item.rate,
        ETS: ets.forecasts[index]?.rate,
      }))
    : []

  const formatRate = (value) =>
    Number(value).toLocaleString(undefined, {
      minimumFractionDigits: 3,
      maximumFractionDigits: 4,
    })

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Currency Forecasting</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card forecast-card">
        <h2>Exchange Rate Forecast</h2>
        <p className="converter-description">
          Forecast currency trends using ARIMA and ETS statistical models.
        </p>

        <form onSubmit={loadForecast}>
          <div className="currency-fields">
            <div>
              <label htmlFor="forecast-from">From</label>
              <select
                id="forecast-from"
                value={from}
                onChange={(event) => setFrom(event.target.value)}
              >
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="forecast-to">To</label>
              <select
                id="forecast-to"
                value={to}
                onChange={(event) => setTo(event.target.value)}
              >
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="convert-button"
            disabled={loading || !currencies.length || from === to}
          >
            {loading ? 'Generating forecast...' : 'Generate Forecast'}
          </button>
        </form>

        {error && <p className="currency-error" role="alert">{error}</p>}

        {result && (
          <div className="forecast-results">
            <div className="forecast-heading">
              <h3>{from} / {to}</h3>
              <span>95% confidence level</span>
            </div>

            <div className="forecast-horizons">
              {[1, 7, 30].map((days) => (
                <button
                  key={days}
                  type="button"
                  className={horizon === days ? 'active' : ''}
                  onClick={() => setHorizon(days)}
                >
                  {days} Day{days > 1 ? 's' : ''}
                </button>
              ))}
            </div>

            <div className="forecast-model-grid">
              {[
                { name: 'ARIMA', data: arima },
                { name: 'ETS', data: ets },
              ].map(({ name, data }) => (
                <article className="forecast-model" key={name}>
                  <h3>{name}</h3>
                  <strong>
                    {data ? formatRate(data.predictedRate) : 'N/A'}
                  </strong>
                  <span>{to} per 1 {from}</span>
                  <p className={`forecast-trend ${data?.trend || ''}`}>
                    Trend: {data?.trend || 'Unavailable'}
                  </p>
                  <small>
                    Change: {data?.changePercent ?? 'N/A'}%
                  </small>
                </article>
              ))}
            </div>

            <h3 className="forecast-chart-title">
              {horizon}-Day Model Comparison
            </h3>

            <div className="historical-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) => date.slice(5)}
                    minTickGap={25}
                  />
                  <YAxis domain={['auto', 'auto']} />
                  <Tooltip
                    formatter={(value) => [
                      formatRate(value),
                      'Predicted rate',
                    ]}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="ARIMA"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="ETS"
                    stroke="#16a34a"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <p className="forecast-disclaimer">
              Forecasts are statistical estimates based on historical
              reference rates. They are not guaranteed market prices
              or financial advice.
            </p>
          </div>
        )}
      </section>

      <footer className="currency-footer">
        CurrenSee Forecasting — ARIMA & ETS
      </footer>
    </main>
  )
}

export default Forecast
