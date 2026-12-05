import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getFinancialNews } from '../services/newsService'

function News() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    getFinancialNews()
      .then(setArticles)
      .catch((err) => {
        setError(
          err.response?.data?.message || 'Unable to load financial news.'
        )
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <main className="currency-page">
      <header className="currency-header">
        <div>
          <h1>CurrenSee</h1>
          <p>Financial News</p>
        </div>
        <Link to="/dashboard">Dashboard</Link>
      </header>

      <section className="converter-card">
        <h2>Latest Financial News</h2>
        <p className="converter-description">
          Stay updated with currency, forex and exchange rate news.
        </p>

        {loading && <p>Loading financial news...</p>}

        {error && (
          <p className="currency-error" role="alert">{error}</p>
        )}

        {!loading && !error && articles.length === 0 && (
          <p>No financial news available right now.</p>
        )}

        <div className="news-list">
          {articles.map((article, index) => (
            <article className="news-item" key={`${article.link}-${index}`}>
              <h3>{article.title}</h3>

              <p className="converter-description">
                {article.publisher}
                {article.publishedAt &&
                  ` • ${new Date(article.publishedAt).toLocaleString()}`}
              </p>

              {article.description && <p>{article.description}</p>}

              {article.link && (
                <a href={article.link} target="_blank" rel="noopener noreferrer">
                  Read full article →
                </a>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default News