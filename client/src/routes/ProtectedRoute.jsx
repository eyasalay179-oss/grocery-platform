import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Spinner from '../components/ui/Spinner'
import { homeForRole } from '../utils/roleHome'

// Wraps routes that need a login, e.g. <ProtectedRoute roles={['admin']} />.
// This only hides pages; the real protection is verifyToken + requireRole on the server.
function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth()

  if (loading) return <Spinner />

  // not logged in -> log in first
  if (!user) return <Navigate to="/login" replace />

  // logged in with the wrong role -> back to your own home page
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homeForRole(user.role)} replace />
  }

  // allowed: show the page inside this route
  return <Outlet />
}

export default ProtectedRoute
