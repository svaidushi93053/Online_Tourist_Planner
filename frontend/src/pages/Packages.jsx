import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { Clock, MapPin, Users, Star, Search } from 'lucide-react'

export default function Packages() {
  const [packages, setPackages] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/packages').then(r => {
      setPackages(r.data.data || [])
      setFiltered(r.data.data || [])
    }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(packages.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.destinations?.some(d => d.destinationName.toLowerCase().includes(q))
    ))
  }, [search, packages])

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-900 mb-3">Explore Travel Packages</h1>
        <p className="text-gray-500 text-lg">Discover curated trips designed for unforgettable experiences</p>
        <div className="mt-6 max-w-md mx-auto relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            className="input pl-10"
            placeholder="Search destinations, packages..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card h-80 animate-pulse bg-gray-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <MapPin className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No packages found matching your search.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(pkg => <PackageCard key={pkg.id} pkg={pkg} />)}
        </div>
      )}
    </div>
  )
}

function PackageCard({ pkg }) {
  return (
    <div className="card overflow-hidden hover:shadow-lg transition-shadow duration-200 group">
      <div className="relative h-52 overflow-hidden bg-gray-200">
        {pkg.imageUrl ? (
          <img
            src={pkg.imageUrl}
            alt={pkg.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={e => { e.target.style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-400 to-blue-600">
            <MapPin className="h-16 w-16 text-white/60" />
          </div>
        )}
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-bold text-blue-700">
          ₹{pkg.price?.toLocaleString()}/person
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 mb-1">{pkg.name}</h3>
        <p className="text-sm text-gray-500 line-clamp-2 mb-3">{pkg.description}</p>

        <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {pkg.totalDays}D/{pkg.totalNights}N</span>
          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Up to {pkg.capacity}</span>
        </div>

        {pkg.destinations?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {pkg.destinations.slice(0, 3).map(d => (
              <span key={d.id} className="badge-blue text-xs">{d.destinationName}</span>
            ))}
          </div>
        )}

        <Link to={`/packages/${pkg.id}`} className="btn-primary block text-center text-sm">
          View Details & Book
        </Link>
      </div>
    </div>
  )
}
