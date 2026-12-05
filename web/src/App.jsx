import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Signup from './pages/Signup'
import Login from './pages/Login'
import VerifyEmail from './pages/VerifyEmail'
import ResendVerification from './pages/ResendVerification'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'
import AdminRoute from './components/AdminRoute'
import AdminDashboard from './pages/AdminDashboard'
import CurrencyConverter from './pages/CurrencyConverter'
import HistoricalRates from './pages/HistoricalRates'
import ConversionHistory from './pages/ConversionHistory'
import RateAlerts from './pages/RateAlerts'
import Notifications from './pages/Notifications'
import News from './pages/News'
import HelpCenter from './pages/HelpCenter'
import Feedback from './pages/Feedback'
import Support from './pages/Support'
import AIAssistant from './pages/AIAssistant'
import AIMemory from './pages/AIMemory'
import Forecast from './pages/Forecast'

function App() {
  return (
    <BrowserRouter>

<Routes>
  <Route path="/" element={<Navigate to="/login" replace />} />
  <Route path="/login" element={<Login />} />
  <Route path="/signup" element={<Signup />} />
  <Route path="/verify-email" element={<VerifyEmail />} />
  <Route path="/resend-verification" element={<ResendVerification />} />
  <Route path="/forgot-password" element={<ForgotPassword />} />
  <Route path="/reset-password" element={<ResetPassword />} />
  <Route path="/ai" element={<AIAssistant />} />

  <Route element={<ProtectedRoute />}>
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/profile" element={<Profile />} />
    <Route path="/converter" element={<CurrencyConverter />} />
    <Route path="/historical-rates" element={<HistoricalRates />} />
    <Route path="/history" element={<ConversionHistory />} />
    <Route path="/alerts" element={<RateAlerts />} />
    <Route path="/notifications" element={<Notifications />} />
    <Route path="/news" element={<News />} />
    <Route path="/help" element={<HelpCenter />} />
    <Route path="/feedback" element={<Feedback />} />
    <Route path="/support" element={<Support />} />
    <Route path="/ai/memory" element={<AIMemory />} />
    <Route path="/forecast" element={<Forecast />} />
  </Route>

  <Route element={<AdminRoute />}>
  <Route path="/admin" element={<AdminDashboard />} />
</Route>
</Routes>

    </BrowserRouter>
  )
}

export default App
