import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { Users, Package, Bus, TrendingUp, CalendarCheck, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [bookings, setBookings] = useState([])

  useEffect(() => {
    api.get('/analysis/stats').then(r => setStats(r.data.data))
    api.get('/bookings').then(r => setBookings((r.data.data || []).slice(0, 10)))
  }, [])

  const statusCls = (s) => ({
    CONFIRMED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
  }[s] || 'bg-muted text-muted-foreground')

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-foreground mb-8">Admin Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard color="primary" icon={<CalendarCheck />} label="Total Bookings" value={stats?.totalBookings ?? '...'} />
        <StatCard color="green" icon={<TrendingUp />} label="Confirmed" value={stats?.confirmed ?? '...'} />
        <StatCard color="yellow" icon={<Clock />} label="Pending" value={stats?.pending ?? '...'} />
        <StatCard color="primary" icon={<TrendingUp />} label="This Month Rev." value={stats ? `₹${Number(stats.currentMonthRevenue).toLocaleString()}` : '...'} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { to: '/admin/vehicles', icon: <Bus />, label: 'Manage Vehicles', desc: 'Add, edit fleet' },
          { to: '/admin/packages', icon: <Package />, label: 'Manage Packages', desc: 'Create itineraries' },
          { to: '/admin/analysis', icon: <TrendingUp />, label: 'Analysis', desc: 'Revenue & trends' },
          { to: '/admin/reports', icon: <Users />, label: 'Reports', desc: 'Bookings & revenue' },
        ].map(a => (
          <Link key={a.to} to={a.to} className="block">
            <Card className="p-5 hover:shadow-md transition-shadow h-full flex flex-col gap-2 cursor-pointer">
              <div className="text-primary">{a.icon}</div>
              <p className="font-semibold text-foreground text-sm">{a.label}</p>
              <p className="text-xs text-muted-foreground">{a.desc}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-foreground">Recent Bookings</h2>
            <Link to="/admin/reports" className="text-sm text-primary hover:text-primary/80">View all →</Link>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Package</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bookings.map(b => (
                <TableRow key={b.id}>
                  <TableCell className="text-xs text-muted-foreground font-mono">{b.transactionId}</TableCell>
                  <TableCell className="font-medium">{b.user?.name}</TableCell>
                  <TableCell className="text-muted-foreground">{b.travelPackage?.name}</TableCell>
                  <TableCell className="text-muted-foreground">{b.travelDate}</TableCell>
                  <TableCell>₹{b.totalAmount?.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge className={statusCls(b.bookingStatus)}>{b.bookingStatus}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    green: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
    yellow: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
  }
  return (
    <Card>
      <CardContent className="p-5 flex items-center gap-3">
        <div className={`rounded-xl p-2.5 ${colors[color]}`}>{icon}</div>
        <div>
          <p className="text-xl font-bold text-foreground">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}
