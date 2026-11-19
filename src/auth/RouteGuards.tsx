import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from './AuthContext'

export function RequireAuth() {
  const { user, loading } = useAuth()
  if (loading) {
    return <p className="p-8 text-sm text-warm-gray">Comprobando sesión…</p>
  }
  return user ? <Outlet /> : <Navigate to="/login" replace />
}

export function RequireAdmin() {
  const { user } = useAuth()
  return user?.role === 'administrador'
    ? <Outlet />
    : <Navigate to="/explorar" replace />
}
