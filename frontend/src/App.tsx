import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import PracticePage from './pages/PracticePage'
import HistoryPage from './pages/HistoryPage'
import ProgressPage from './pages/ProgressPage'
import SessionPracticePage from './pages/SessionPracticePage'
import FeedbackPage from './pages/FeedbackPage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/practica" replace />} />
          <Route path="practica" element={<PracticePage />} />
          <Route path="sesiones" element={<HistoryPage />} />
          <Route path="sesiones/:id/practicar" element={<SessionPracticePage />} />
          <Route path="sesiones/:id/resultado" element={<FeedbackPage />} />
          <Route path="progreso" element={<ProgressPage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
