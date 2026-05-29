import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import ChatbotButton from './components/chatbot/ChatbotButton'

import Login from './pages/Login'
import Register from './pages/Register'
import Packages from './pages/Packages'
import PackageDetail from './pages/PackageDetail'
import UserDashboard from './pages/UserDashboard'
import BookingPage from './pages/BookingPage'
import MyBookings from './pages/MyBookings'

import AdminDashboard from './pages/admin/AdminDashboard'
import VehicleManagement from './pages/admin/VehicleManagement'
import PackageManagement from './pages/admin/PackageManagement'
import DestinationManagement from './pages/admin/DestinationManagement'
import AnalysisPage from './pages/admin/AnalysisPage'
import ReportsPage from './pages/admin/ReportsPage'

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen flex flex-col bg-background">
            <Navbar />
            <main className="flex-1">
              <Routes>
                {/* Public */}
                <Route path="/" element={<Navigate to="/packages" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/packages" element={<Packages />} />
                <Route path="/packages/:id" element={<PackageDetail />} />

                {/* User */}
                <Route path="/dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
                <Route path="/book/:id" element={<ProtectedRoute><BookingPage /></ProtectedRoute>} />
                <Route path="/my-bookings" element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />

                {/* Admin */}
                <Route path="/admin" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
                <Route path="/admin/vehicles" element={<ProtectedRoute adminOnly><VehicleManagement /></ProtectedRoute>} />
                <Route path="/admin/packages" element={<ProtectedRoute adminOnly><PackageManagement /></ProtectedRoute>} />
                <Route path="/admin/packages/:id/destinations" element={<ProtectedRoute adminOnly><DestinationManagement /></ProtectedRoute>} />
                <Route path="/admin/analysis" element={<ProtectedRoute adminOnly><AnalysisPage /></ProtectedRoute>} />
                <Route path="/admin/reports" element={<ProtectedRoute adminOnly><ReportsPage /></ProtectedRoute>} />

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
            <ChatbotButton />
          </div>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
