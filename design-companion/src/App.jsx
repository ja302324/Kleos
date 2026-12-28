import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import GetStarted from './pages/GetStarted'

// Loaded on first visit, so the landing page doesn't wait for Supabase or the dashboard.
const SignIn = lazy(() => import('./pages/SignIn'))
const SignUp = lazy(() => import('./pages/SignUp'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Privacy = lazy(() => import('./pages/Privacy'))

function App() {
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/" element={<GetStarted />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/privacy" element={<Privacy />} />
      </Routes>
    </Suspense>
  )
}

export default App
