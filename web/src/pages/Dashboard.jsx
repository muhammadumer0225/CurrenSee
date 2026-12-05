
import { useAuth } from '../context/AuthContext'
import EmailVerificationReminder from '../components/EmailVerificationReminder'
import { Link, useLocation } from 'react-router-dom'

function Dashboard() {
  const { user, logout } = useAuth()
  const location = useLocation()

  return (
    <main>
      <h1>CurrenSee Dashboard</h1>
      {location.state?.loginSuccess && (
  <p role="status">Login successful! Welcome back.</p>
)}
      <Link to="/profile">My Profile</Link>
      <Link to="/converter">Currency Converter</Link>
      <Link to="/historical-rates">Historical Rates</Link>
      <Link to="/history">Conversion History</Link>
      <Link to="/alerts">Rate Alerts</Link>
<Link to="/notifications">Notifications</Link>
<Link to="/news">Financial News</Link>
<Link to="/help">Help Center</Link>
<Link to="/feedback">Share Feedback</Link>
<Link to="/support">Customer Support</Link>
<Link to="/ai">AI Assistant</Link>
<Link to="/ai/memory">AI Memory Settings</Link>

      <EmailVerificationReminder />

      <h2>Welcome, {user?.name}!</h2>

      <p>Email: {user?.email}</p>
      <p>
        Email Status: {user?.isEmailVerified ? 'Verified' : 'Not Verified'}
      </p>

      <button onClick={logout}>Logout</button>
    </main>
  )
}

export default Dashboard
