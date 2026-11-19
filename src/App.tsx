import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth/AuthContext'
import { RequireAdmin, RequireAuth } from './auth/RouteGuards'
import { AppLayout } from './components/layout/AppLayout'
import { AdminPage } from './pages/AdminPage'
import { AdminDocumentsPage } from './pages/AdminDocumentsPage'
import { AdminUsersPage } from './pages/AdminUsersPage'
import { CategoriesPage } from './pages/CategoriesPage'
import { CategoryManagementPage } from './pages/CategoryManagementPage'
import { ChatPage } from './pages/ChatPage'
import { ConsultorPage } from './pages/ConsultorPage'
import { DocumentDetailPage } from './pages/DocumentDetailPage'
import { LoginPage } from './pages/LoginPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { ProfilePage } from './pages/ProfilePage'
import { RegisterPage } from './pages/RegisterPage'

function HomeRedirect() {
  const { user } = useAuth()
  return (
    <Navigate
      to={user?.role === 'administrador' ? '/admin/explorar' : '/explorar'}
      replace
    />
  )
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/registro" element={<RegisterPage />} />

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />
          <Route path="/consultor" element={<Navigate to="/explorar" replace />} />
          <Route path="/explorar" element={<ConsultorPage />} />
          <Route path="/categorias" element={<Navigate to="/explorar" replace />} />
          <Route path="/categorias/:id" element={<CategoriesPage />} />
          <Route path="/documentos" element={<HomeRedirect />} />
          <Route path="/documentos/:id" element={<DocumentDetailPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/perfil" element={<ProfilePage />} />

          <Route element={<RequireAdmin />}>
            <Route path="/administrador" element={<Navigate to="/admin/explorar" replace />} />
            <Route path="/admin/explorar" element={<ConsultorPage />} />
            <Route path="/admin/explorar/categorias/:id" element={<CategoriesPage />} />
            <Route path="/admin/explorar/documentos/:id" element={<DocumentDetailPage />} />
            <Route path="/admin/chat" element={<ChatPage />} />
            <Route path="/admin/cargar" element={<AdminPage />} />
            <Route path="/admin/documentos" element={<AdminDocumentsPage />} />
            <Route path="/admin/documentos/:id" element={<DocumentDetailPage />} />
            <Route path="/admin/categorias" element={<CategoryManagementPage />} />
            <Route path="/admin/usuarios" element={<AdminUsersPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
