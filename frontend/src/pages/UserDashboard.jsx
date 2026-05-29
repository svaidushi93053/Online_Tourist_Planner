import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'
import { Package, Calendar, CheckCircle, Clock, MapPin } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

export default function UserDashboard() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/bookings/my').then(r => setBookings(r.data.data || [])).finally(() => setLoading(false))
  }, [])

  const statusBadge = (status) => {
    const map = {
      CONFIRMED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
    }
    return <Badge className={map[status] || 'bg-rose-100 text-rose-800'}>{status}</Badge>
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Welcome, {user?.name}! 👋</h1>
        <p className="text-muted-foreground mt-1">Ready for your next adventure?</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard icon={<Package className="h-6 w-6" />} label="Total Bookings" value={bookings.length} color="primary" />
        <StatCard icon={<CheckCircle className="h-6 w-6" />} label="Confirmed" value={bookings.filter(b => b.bookingStatus === 'CONFIRMED').length} color="green" />
        <StatCard icon={<Clock className="h-6 w-6" />} label="Upcoming" value={bookings.filter(b => new Date(b.travelDate) > new Date() && b.bookingStatus === 'CONFIRMED').length} color="yellow" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-foreground">My Bookings</h2>
                <Link to="/my-bookings" className="text-sm text-primary hover:text-primary/80">View all →</Link>
              </div>
              {loading ? (
                <div className="py-8 text-center text-muted-foreground">Loading...</div>
              ) : bookings.length === 0 ? (
                <div className="py-8 text-center">
                  <MapPin className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground">No bookings yet.</p>
                  <Button asChild className="mt-3 text-sm">
                    <Link to="/packages">Browse Packages</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookings.slice(0, 5).map(b => (
                    <div key={b.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-sm text-foreground">{b.travelPackage?.name}</p>
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                          <Calendar className="h-3 w-3" /> {b.travelDate}
                        </p>
                      </div>
                      <div className="text-right">
                        {statusBadge(b.bookingStatus)}
                        <p className="text-xs text-muted-foreground mt-1">₹{b.totalAmount?.toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardContent className="p-6 flex flex-col gap-4">
            <h2 className="text-lg font-semibold text-foreground">Quick Actions</h2>
            <Button asChild className="text-center text-sm">
              <Link to="/packages">Browse Packages</Link>
            </Button>
            <Button asChild variant="outline" className="text-center text-sm">
              <Link to="/my-bookings">My Bookings</Link>
            </Button>
            <div className="bg-primary/5 dark:bg-primary/10 rounded-xl p-4 text-center">
              <div className="text-2xl mb-1">🤖</div>
              <p className="text-sm text-primary font-medium">Need help planning?</p>
              <p className="text-xs text-muted-foreground mt-1">Use the AI chatbot (bottom right) to get personalized package suggestions!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    primary: 'bg-primary/10 text-primary',
    green: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
    yellow: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400'
  }
  return (
    <Card>
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`rounded-xl p-3 ${colors[color]}`}>{icon}</div>
        <div>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}
