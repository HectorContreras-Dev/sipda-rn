import { Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import HomePage from './pages/HomePage'
import ProtectedRoute from './components/ProtectedRoute'
import NotFoundPage from './pages/NotFoundPage'
import ProfilePage from './pages/ProfilePage'
import PracticePage from './pages/PracticePage'
import CapturePage from './pages/CapturePage'
import TrainPage from './pages/TrainPage'
import TrainMotionPage from './pages/TrainMotionPage'
import AttemptPage from './pages/AttemptPage'
import CaptureMotionPage from './pages/CaptureMotionPage'
import AdminPage from './pages/AdminPage'
import ExamPage from './pages/ExamPage'

function App() {
  return (
    <Routes>
      {/* Sin sesión, ProtectedRoute manda a /login */}
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/home" element={ <ProtectedRoute> <HomePage /></ProtectedRoute>}/>
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminPage />
          </ProtectedRoute>
        }
      />
      {/* Solo existe en desarrollo (npm run dev), no en producción */}
      {import.meta.env.DEV && <Route path="/capture" element={<CapturePage />} />}
      {import.meta.env.DEV && <Route path="/train" element={<TrainPage />} />}
      {import.meta.env.DEV && <Route path="/capture-motion" element={<CaptureMotionPage />} />}
      {import.meta.env.DEV && <Route path="/train-motion" element={<TrainMotionPage />} />}
      {/* :letter es un parámetro: /practice/A, /practice/B... */}
      <Route
        path="/practice/:letter"
        element={
          <ProtectedRoute>
            <PracticePage />
          </ProtectedRoute>
        }
      />
      {/* Modo intento: /intento/A, /intento/B... */}
      <Route
        path="/intento/:letter"
        element={
          <ProtectedRoute>
            <AttemptPage />
          </ProtectedRoute>
        }
      />
            {/* Exámenes: /examen/static, /examen/motion, /examen/general */}
      <Route
        path="/examen/:type"
        element={
          <ProtectedRoute>
            <ExamPage />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}

export default App