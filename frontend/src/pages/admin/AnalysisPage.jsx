import { useEffect, useState } from 'react'
import api from '../../services/api'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4']

export default function AnalysisPage() {
  const [revenue, setRevenue] = useState([])
  const [topPackages, setTopPackages] = useState([])
  const [vehicleUtil, setVehicleUtil] = useState([])
  const [stats, setStats] = useState(null)
  const [year, setYear] = useState(new Date().getFullYear())

  useEffect(() => {
    api.get(`/analysis/revenue?year=${year}`).then(r => setRevenue(r.data.data || []))
    api.get('/analysis/top-packages').then(r => setTopPackages(r.data.data || []))
    api.get('/analysis/vehicle-utilization').then(r => setVehicleUtil(r.data.data || []))
    api.get('/analysis/stats').then(r => setStats(r.data.data))
  }, [year])

  const statCards = stats ? [
    { label: 'Total Bookings', value: stats.totalBookings, color: 'blue' },
    { label: 'Confirmed', value: stats.confirmed, color: 'green' },
    { label: 'Pending', value: stats.pending, color: 'yellow' },
    { label: 'Cancelled', value: stats.cancelled, color: 'red' },
    { label: 'Current Month Revenue', value: `₹${Number(stats.currentMonthRevenue).toLocaleString()}`, color: 'purple' },
  ] : []

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Performance Analysis</h1>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        {statCards.map(s => (
          <div key={s.label} className="card p-4">
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Monthly Revenue ({year})</h2>
            <select className="input w-auto text-sm" value={year} onChange={e => setYear(Number(e.target.value))}>
              {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          {revenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={revenue}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip formatter={v => [`₹${v.toLocaleString()}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>

        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Top Packages by Bookings</h2>
          {topPackages.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={topPackages} dataKey="bookings" nameKey="packageName" cx="50%" cy="50%" outerRadius={90} label={({ packageName, percent }) => `${packageName.split(' ')[0]} ${(percent*100).toFixed(0)}%`}>
                  {topPackages.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v, n, p) => [v, p.payload.packageName]} />
              </PieChart>
            </ResponsiveContainer>
          ) : <EmptyChart />}
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Vehicle Utilization (Total Trips)</h2>
        {vehicleUtil.length > 0 ? (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={vehicleUtil} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="vehicleNumber" tick={{ fontSize: 12 }} width={100} />
              <Tooltip formatter={v => [v, 'Trips']} />
              <Bar dataKey="trips" fill="#10b981" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : <EmptyChart />}
      </div>
    </div>
  )
}

function EmptyChart() {
  return <div className="h-52 flex items-center justify-center text-gray-400 text-sm">No data available yet</div>
}
