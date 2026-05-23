import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { Users, Package, Bus, TrendingUp, CalendarCheck, Clock, XCircle } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    api.get('/analysis/stats').then(r => setStats(r.data.data))
    api.get('/bookings').then(r => setBookings((r.data.data || []).slice(0, 10)))
  }, [])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard color="blue" icon={<CalendarCheck />} label="Total Bookings" value={stats?.totalBookings ?? '...'} />
        <StatCard color="green" icon={<TrendingUp />} label="Confirmed" value={stats?.confirmed ?? '...'} />
        <StatCard color="yellow" icon={<Clock />} label="Pending" value={stats?.pending ?? '...'} />
        <StatCard color="purple" icon={<TrendingUp />} label="This Month Rev." value={stats ? `₹${Number(stats.currentMonthRevenue).toLocaleString()}` : '...'} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { to: '/admin/vehicles', icon: <Bus />, label: 'Manage Vehicles', desc: 'Add, edit fleet' },
          { to: '/admin/packages', icon: <Package />, label: 'Manage Packages', desc: 'Create itineraries' },
          { to: '/admin/analysis', icon: <TrendingUp />, label: 'Analysis', desc: 'Revenue & trends' },
          { to: '/admin/reports', icon: <Users />, label: 'Reports', desc: 'Bookings & revenue' },
        ].map(a => (
          <Link key={a.to} to={a.to} className="card p-5 hover:shadow-md transition-shadow flex flex-col gap-2">
            <div className="text-blue-600">{a.icon}</div>
            <p className="font-semibold text-gray-900 text-sm">{a.label}</p>
            <p className="text-xs text-gray-500">{a.desc}</p>
          </Link>
        ))}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Bookings</h2>
          <Link to="/admin/reports" className="text-sm text-blue-600 hover:text-blue-800">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="pb-2">ID</th>
                <th className="pb-2">Customer</th>
                <th className="pb-2">Package</th>
                <th className="pb-2">Date</th>
                <th className="pb-2">Amount</th>
                <th className="pb-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {bookings.map(b => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="py-2 text-gray-400 text-xs">{b.transactionId}</td>
                  <td className="py-2 font-medium">{b.user?.name}</td>
                  <td className="py-2 text-gray-600">{b.travelPackage?.name}</td>
                  <td className="py-2 text-gray-500">{b.travelDate}</td>
                  <td className="py-2 text-gray-700">₹{b.totalAmount?.toLocaleString()}</td>
                  <td className="py-2">
                    <span className={b.bookingStatus === 'CONFIRMED' ? 'badge-green' : b.bookingStatus === 'PENDING' ? 'badge-yellow' : 'badge-red'}>
                      {b.bookingStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, color }) {
  const colors = { blue: 'bg-blue-50 text-blue-600', green: 'bg-green-50 text-green-600', yellow: 'bg-yellow-50 text-yellow-600', purple: 'bg-purple-50 text-purple-600' }
  return (
    <div className="card p-5 flex items-center gap-3">
      <div className={`rounded-xl p-2.5 ${colors[color]}`}>{icon}</div>
      <div>
        <p className="text-xl font-bold text-gray-900">{value}</p>
        <p className="text-xs text-gray-500">{label}</p>
      </div>
    </div>
  )
}
