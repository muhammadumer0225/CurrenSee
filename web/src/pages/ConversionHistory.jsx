
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getConversionHistory } from '../services/currencyService'

function ConversionHistory() {
  const [history, setHistory] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadHistory = async (page) => {
    try {
      setLoading(true)
      setError('')

      const response = await getConversionHistory(page, pagination.limit)

      setHistory(response.data)
      setPagination(response.pagination)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load conversion history.',
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    let active = true

    getConversionHistory(1, pagination.limit)
      .then((response) => {
        if (active) {
          setHistory(response.data)
          setPagination(response.pagination)
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load conversion history.',
          )
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [pagination.limit])

  const formatNumber = (value) =>
    new Intl.NumberFormat('en-US', {
      maximumFractionDigits: 6,
    }).format(value)

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Conversion History</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card history-card">
        <h2>Your conversions</h2>
        <p className="converter-description">
          Review your previously completed currency conversions.
        </p>

        {loading && <p>Loading conversion history...</p>}

        {error && <p className="currency-error" role="alert">{error}</p>}

        {!loading && !error && history.length === 0 && (
          <p>No conversion history found. Complete a conversion to see it here.</p>
        )}

        {!loading && history.length > 0 && (
          <>
            <div className="history-table-wrapper">
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Exchange Rate</th>
                    <th>Converted Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {history.map((item) => (
                    <tr key={item._id}>
                      <td>
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                      <td>
                        {formatNumber(item.amount)} {item.from}
                      </td>
                      <td>
                        1 {item.from} = {formatNumber(item.rate)} {item.to}
                      </td>
                      <td>
                        {formatNumber(item.result)} {item.to}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="history-pagination">
              <p>
                Page {pagination.page} of {pagination.totalPages}
                {' · '}
                {pagination.total} total conversions
              </p>

              <div>
                <button
                  type="button"
                  onClick={() => loadHistory(pagination.page - 1)}
                  disabled={loading || pagination.page <= 1}
                >
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => loadHistory(pagination.page + 1)}
                  disabled={
                    loading || pagination.page >= pagination.totalPages
                  }
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <footer className="currency-footer">
        Your conversion history is private to your account.
      </footer>
    </main>
  )
}

export default ConversionHistory

