import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { Package, Calendar, CheckCircle, Clock, XCircle, MapPin } from 'lucide-react'

export default function UserDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/bookings/my').then(r => setBookings(r.data.data || [])).finally(() => setLoading(false))
  }, [])

  const statusBadge = (status) => {
    const map = { CONFIRMED: 'badge-green', PENDING: 'badge-yellow', CANCELLED: 'badge-red' }
    return <span className={map[status] || 'badge-blue'}>{status}</span>
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Welcome, {user?.name}! 👋</h1>
        <p className="text-gray-500 mt-1">Ready for your next adventure?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard icon={<Package className="h-6 w-6" />} label="Total Bookings" value={bookings.length} color="blue" />
        <StatCard icon={<CheckCircle className="h-6 w-6" />} label="Confirmed" value={bookings.filter(b => b.bookingStatus === 'CONFIRMED').length} color="green" />
        <StatCard icon={<Clock className="h-6 w-6" />} label="Upcoming" value={bookings.filter(b => new Date(b.travelDate) > new Date() && b.bookingStatus === 'CONFIRMED').length} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">My Bookings</h2>
              <Link to="/my-bookings" className="text-sm text-blue-600 hover:text-blue-800">View all →</Link>
            </div>
            {loading ? (
              <div className="py-8 text-center text-gray-400">Loading...</div>
            ) : bookings.length === 0 ? (
              <div className="py-8 text-center">
                <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No bookings yet.</p>
                <Link to="/packages" className="btn-primary inline-block mt-3 text-sm">Browse Packages</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 5).map(b => (
                  <div key={b.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-sm">{b.travelPackage?.name}</p>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                        <Calendar className="h-3 w-3" /> {b.travelDate}
                      </p>
                    </div>
                    <div className="text-right">
                      {statusBadge(b.bookingStatus)}
                      <p className="text-xs text-gray-600 mt-1">₹{b.totalAmount?.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card p-6 flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-gray-900">Quick Actions</h2>
          <Link to="/packages" className="btn-primary text-center text-sm">Browse Packages</Link>
          <Link to="/my-bookings" className="btn-secondary text-center text-sm">My Bookings</Link>
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <div className="text-2xl mb-1">🤖</div>
            <p className="text-sm text-blue-800 font-medium">Need help planning?</p>
            <p className="text-xs text-blue-600 mt-1">Use the AI chatbot (bottom right) to get personalized package suggestions!</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    yellow: 'bg-yellow-50 text-yellow-600'
  }
  return (
    <div className="card p-6 flex items-center gap-4">
      <div className={`rounded-xl p-3 ${colors[color]}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
        <p className="text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}
