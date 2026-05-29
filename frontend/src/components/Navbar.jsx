import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { MapPin, LogOut, User, LayoutDashboard, Package, Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const { theme, toggle } = useTheme()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <nav className="bg-rose-900 dark:bg-zinc-900 text-white shadow-lg border-b border-rose-800 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl hover:opacity-90 transition-opacity">
            <MapPin className="h-6 w-6 text-rose-300" />
            <span>WanderNest</span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link to="/packages" className="flex items-center gap-1 hover:text-rose-300 transition-colors text-sm px-2 py-1 rounded">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Packages</span>
            </Link>

            {user ? (
              <>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  className="flex items-center gap-1 hover:text-rose-300 transition-colors text-sm px-2 py-1 rounded"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span className="hidden sm:inline">{isAdmin ? 'Admin' : 'Dashboard'}</span>
                </Link>
                <span className="hidden md:flex items-center gap-1 text-sm text-rose-200 dark:text-zinc-400 px-2">
                  <User className="h-4 w-4" />
                  {user.name}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-white hover:text-rose-300 hover:bg-rose-800/50 dark:hover:bg-zinc-800 gap-1 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden sm:inline">Logout</span>
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm hover:text-rose-300 transition-colors px-2 py-1">
                  Login
                </Link>
                <Button asChild size="sm" className="bg-rose-400 hover:bg-rose-300 text-rose-900 font-semibold">
                  <Link to="/register">Register</Link>
                </Button>
              </>
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={toggle}
              className="text-white hover:text-rose-300 hover:bg-rose-800/50 dark:hover:bg-zinc-800 cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </nav>
  )
}
