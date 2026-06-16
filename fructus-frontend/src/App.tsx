import { Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { orchardTheme } from './lib/theme'
import HomePage from './pages/HomePage'
import FieldPage from './pages/FieldPage'
import LoginPage from './pages/LoginPage'
import { getStoredToken } from './lib/auth-api'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  return getStoredToken() ? <>{children}</> : <Navigate to="/login" replace />
}

// Redirect already-logged-in users away from /login
function PublicRoute({ children }: { children: React.ReactNode }) {
  return getStoredToken() ? <Navigate to="/" replace /> : <>{children}</>
}

export default function App() {
  return (
    <ThemeProvider theme={orchardTheme}>
      <CssBaseline />
      <Routes>
        <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
        <Route path="/" element={<PrivateRoute><HomePage /></PrivateRoute>} />
        <Route path="/field/:id" element={<PrivateRoute><FieldPage /></PrivateRoute>} />
        {/* Catch-all → redirect to home (PrivateRoute will handle auth) */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ThemeProvider>
  )
}
