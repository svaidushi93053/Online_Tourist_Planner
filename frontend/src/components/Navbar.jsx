import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MapPin, LogOut, User, LayoutDashboard, Package } from 'lucide-react'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="bg-blue-900 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl">
            <MapPin className="h-6 w-6 text-yellow-400" />
            <span>KT Tourist Planner</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link to="/packages" className="flex items-center gap-1 hover:text-yellow-300 transition-colors text-sm">
              <Package className="h-4 w-4" /> Packages
            </Link>

            {user ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="flex items-center gap-1 hover:text-yellow-300 transition-colors text-sm"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  {isAdmin ? 'Admin' : 'Dashboard'}
                </Link>
                <div className="flex items-center gap-2 text-sm text-blue-200">
                  <User className="h-4 w-4" />
                  <span>{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1 text-sm bg-blue-700 hover:bg-blue-600 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm hover:text-yellow-300 transition-colors">Login</Link>
                <Link to="/register" className="text-sm bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-semibold px-3 py-1.5 rounded-lg transition-colors">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
