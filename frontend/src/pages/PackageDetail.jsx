import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Clock, Users, MapPin, Utensils, Hotel, Eye, ArrowLeft, Loader2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function PackageDetail() {
  const { id } = useParams()
  const [pkg, setPkg] = useState(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    api.get(`/packages/${id}`).then(r => setPkg(r.data.data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
    </div>
  )

  if (!pkg) return <div className="text-center py-20 text-muted-foreground">Package not found.</div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link to="/packages" className="flex items-center gap-2 text-primary hover:text-primary/80 mb-6 text-sm">
        <ArrowLeft className="h-4 w-4" /> Back to Packages
      </Link>

      <Card className="overflow-hidden mb-8">
        <div className="relative h-72 bg-muted">
          {pkg.imageUrl ? (
            <img src={pkg.imageUrl} alt={pkg.name} className="w-full h-full object-cover" onError={e => e.target.style.display='none'} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-rose-400 to-rose-700 flex items-center justify-center">
              <MapPin className="h-20 w-20 text-white/40" />
            </div>
          )}
        </div>

        <CardContent className="p-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{pkg.name}</h1>
              <p className="text-muted-foreground mt-2">{pkg.description}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-3xl font-bold text-primary">₹{pkg.price?.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">per person</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <InfoPill icon={<Clock />} label="Duration" value={`${pkg.totalDays} Days / ${pkg.totalNights} Nights`} />
            <InfoPill icon={<Users />} label="Max Capacity" value={`${pkg.capacity} persons`} />
            <InfoPill icon={<MapPin />} label="Destinations" value={`${pkg.destinations?.length || 0} places`} />
          </div>

          {pkg.destinations?.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-foreground mb-4">Itinerary & Destinations</h2>
              <div className="space-y-4">
                {pkg.destinations.map((d, i) => (
                  <div key={d.id} className="border border-border rounded-xl p-5 bg-muted/40 dark:bg-muted/20">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="bg-primary text-primary-foreground text-sm font-bold rounded-full w-7 h-7 flex items-center justify-center">{i + 1}</span>
                      <h3 className="font-bold text-foreground text-lg">{d.destinationName}</h3>
                      <span className="text-sm text-muted-foreground">— {d.noOfDays}D/{d.noOfNights}N</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      {d.foodDetails && (
                        <div className="flex gap-2"><Utensils className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" /><div><p className="font-medium text-foreground">Food</p><p className="text-muted-foreground">{d.foodDetails}</p></div></div>
                      )}
                      {d.accommodationDetails && (
                        <div className="flex gap-2"><Hotel className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" /><div><p className="font-medium text-foreground">Stay</p><p className="text-muted-foreground">{d.accommodationDetails}</p></div></div>
                      )}
                      {d.sightseeingDetails && (
                        <div className="flex gap-2"><Eye className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" /><div><p className="font-medium text-foreground">Sightseeing</p><p className="text-muted-foreground">{d.sightseeingDetails}</p></div></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {user?.role === 'USER' ? (
            <Button onClick={() => navigate(`/book/${pkg.id}`)} className="w-full py-6 text-lg">
              Book This Package
            </Button>
          ) : !user ? (
            <div className="text-center">
              <p className="text-muted-foreground mb-3">Please login to book this package</p>
              <Button asChild className="px-8">
                <Link to="/login">Login to Book</Link>
              </Button>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

function InfoPill({ icon, label, value }) {
  return (
    <div className="bg-primary/10 rounded-xl p-4 flex items-center gap-3">
      <div className="text-primary">{icon}</div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-semibold text-foreground">{value}</p>
      </div>
    </div>
  )
}
