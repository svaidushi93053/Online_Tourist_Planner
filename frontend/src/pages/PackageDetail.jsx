import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Clock, Users, MapPin, Utensils, Hotel, Eye, ArrowLeft } from 'lucide-react'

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
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
    </div>
  )

  if (!pkg) return <div className="text-center py-20 text-gray-500">Package not found.</div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <Link to="/packages" className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 text-sm">
        <ArrowLeft className="h-4 w-4" /> Back to Packages
      </Link>

      <div className="card overflow-hidden mb-8">
        <div className="relative h-72 bg-gray-200">
          {pkg.imageUrl ? (
            <img src={pkg.imageUrl} alt={pkg.name} className="w-full h-full object-cover" onError={e => e.target.style.display='none'} />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-400 to-blue-700 flex items-center justify-center">
              <MapPin className="h-20 w-20 text-white/40" />
            </div>
          )}
        </div>

        <div className="p-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{pkg.name}</h1>
              <p className="text-gray-500 mt-2">{pkg.description}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <p className="text-3xl font-bold text-blue-700">₹{pkg.price?.toLocaleString()}</p>
              <p className="text-sm text-gray-500">per person</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
            <InfoPill icon={<Clock />} label="Duration" value={`${pkg.totalDays} Days / ${pkg.totalNights} Nights`} />
            <InfoPill icon={<Users />} label="Max Capacity" value={`${pkg.capacity} persons`} />
            <InfoPill icon={<MapPin />} label="Destinations" value={`${pkg.destinations?.length || 0} places`} />
          </div>

          {pkg.destinations?.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Itinerary & Destinations</h2>
              <div className="space-y-4">
                {pkg.destinations.map((d, i) => (
                  <div key={d.id} className="border border-gray-200 rounded-xl p-5 bg-gray-50">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="bg-blue-600 text-white text-sm font-bold rounded-full w-7 h-7 flex items-center justify-center">{i + 1}</span>
                      <h3 className="font-bold text-gray-900 text-lg">{d.destinationName}</h3>
                      <span className="text-sm text-gray-500">— {d.noOfDays}D/{d.noOfNights}N</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                      {d.foodDetails && (
                        <div className="flex gap-2"><Utensils className="h-4 w-4 text-orange-500 flex-shrink-0 mt-0.5" /><div><p className="font-medium text-gray-700">Food</p><p className="text-gray-500">{d.foodDetails}</p></div></div>
                      )}
                      {d.accommodationDetails && (
                        <div className="flex gap-2"><Hotel className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" /><div><p className="font-medium text-gray-700">Stay</p><p className="text-gray-500">{d.accommodationDetails}</p></div></div>
                      )}
                      {d.sightseeingDetails && (
                        <div className="flex gap-2"><Eye className="h-4 w-4 text-green-500 flex-shrink-0 mt-0.5" /><div><p className="font-medium text-gray-700">Sightseeing</p><p className="text-gray-500">{d.sightseeingDetails}</p></div></div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {user?.role === 'USER' ? (
            <button onClick={() => navigate(`/book/${pkg.id}`)} className="btn-primary w-full py-4 text-lg">
              Book This Package
            </button>
          ) : !user ? (
            <div className="text-center">
              <p className="text-gray-500 mb-3">Please login to book this package</p>
              <Link to="/login" className="btn-primary inline-block px-8">Login to Book</Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function InfoPill({ icon, label, value }) {
  return (
    <div className="bg-blue-50 rounded-xl p-4 flex items-center gap-3">
      <div className="text-blue-600">{icon}</div>
      <div>
        <p className="text-xs text-gray-500">{label}</p>
        <p className="text-sm font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  )
}
