import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/layout/AppLayout'
import { AdminPage } from './pages/AdminPage'
import { ConsultorPage } from './pages/ConsultorPage'
import { NotFoundPage } from './pages/NotFoundPage'

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Navigate to="/consultor" replace />} />
        <Route path="/consultor" element={<ConsultorPage />} />
        <Route path="/administrador" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default App
