import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getCurrencies,
  convertCurrency,
} from '../services/currencyService'

function CurrencyConverter() {
  const [currencies, setCurrencies] = useState([])
  const [amount, setAmount] = useState('1')
  const [from, setFrom] = useState('USD')
  const [to, setTo] = useState('PKR')
  const [conversion, setConversion] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadCurrencies = async () => {
      try {
        const data = await getCurrencies()
        setCurrencies(data)
      } catch {
        setError('Unable to load supported currencies.')
      }
    }

    loadCurrencies()
  }, [])

  const handleConvert = async (event) => {
    event.preventDefault()
    setError('')
    setConversion(null)

    const numericAmount = Number(amount)

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter an amount greater than zero.')
      return
    }

    try {
      setLoading(true)
      const result = await convertCurrency(numericAmount, from, to)
      setConversion(result)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Conversion failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const handleSwap = () => {
    setFrom(to)
    setTo(from)
    setConversion(null)
    setError('')
  }

  const formatNumber = (value) =>
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 6,
    }).format(value)

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Currency Converter</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card">
        <h2>Convert currencies</h2>
        <p className="converter-description">
          Check exchange rates and convert between supported currencies.
        </p>

        <form onSubmit={handleConvert}>
          <label htmlFor="amount">Amount</label>
          <input
            id="amount"
            type="number"
            min="0.000001"
            step="any"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="Enter amount"
            required
          />

          <div className="currency-fields">
            <div>
              <label htmlFor="from">From</label>
              <select
                id="from"
                value={from}
                onChange={(event) => {
                  setFrom(event.target.value)
                  setConversion(null)
                }}
                disabled={!currencies.length}
              >
                {currencies.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.code} - {currency.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="swap-button"
              type="button"
              onClick={handleSwap}
              aria-label="Swap currencies"
              title="Swap currencies"
            >
              ⇄
            </button>

            <div>
              <label htmlFor="to">To</label>
              <select
                id="to"
                value={to}
                onChange={(event) => {
                  setTo(event.target.value)
                  setConversion(null)
                }}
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

          <button
            className="convert-button"
            type="submit"
            disabled={loading || !currencies.length}
          >
            {loading ? 'Converting...' : 'Convert'}
          </button>
        </form>

        {error && <p className="currency-error" role="alert">{error}</p>}

        {conversion && (
          <div className="conversion-result" role="status">
            <p className="result-label">Converted amount</p>
            <h2>
              {formatNumber(conversion.result)} {conversion.to}
            </h2>
            <p>
              {formatNumber(conversion.amount)} {conversion.from} =
              {' '}{formatNumber(conversion.result)} {conversion.to}
            </p>
            <p className="exchange-rate">
              1 {conversion.from} = {formatNumber(conversion.rate)}{' '}
              {conversion.to}
            </p>
            <p className="provider-date">
              Provider rate date: {conversion.providerDate}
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

export default CurrencyConverter
