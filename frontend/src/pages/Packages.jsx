import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import { Clock, MapPin, Users, Search, LayoutGrid, List, Layers } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

export default function Packages() {
  const [packages, setPackages] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('immersive')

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
    <div>
      {/* Sticky toolbar */}
      <div className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-10 h-9"
              placeholder="Search packages, destinations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-1 border border-border rounded-lg p-1">
            <ViewBtn active={view === 'immersive'} onClick={() => setView('immersive')} title="Immersive">
              <Layers className="h-4 w-4" />
            </ViewBtn>
            <ViewBtn active={view === 'grid'} onClick={() => setView('grid')} title="Grid">
              <LayoutGrid className="h-4 w-4" />
            </ViewBtn>
            <ViewBtn active={view === 'list'} onClick={() => setView('list')} title="List">
              <List className="h-4 w-4" />
            </ViewBtn>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-80 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <MapPin className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">No packages found matching your search.</p>
        </div>
      ) : view === 'immersive' ? (
        <ImmersiveView packages={filtered} />
      ) : view === 'grid' ? (
        <GridView packages={filtered} />
      ) : (
        <ListView packages={filtered} />
      )}
    </div>
  )
}

function ViewBtn({ active, onClick, title, children }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`p-1.5 rounded-md transition-colors ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
    >
      {children}
    </button>
  )
}

/* ─── Immersive View ─── */
function ImmersiveView({ packages }) {
  const gridRef = useRef(null)
  const trackRef = useRef(null)
  const slides = packages.slice(0, 8)

  const scrollToGrid = () => gridRef.current?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div>
      {/* Horizontal scroll-snap track */}
      <div
        ref={trackRef}
        className="relative h-[calc(100svh-57px)] flex overflow-x-scroll overflow-y-hidden snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' }}
      >
        {slides.map((pkg, i) => (
          <ImmersiveSlide
            key={pkg.id}
            pkg={pkg}
            index={i}
            total={slides.length}
            isLast={i === slides.length - 1}
            onSeeAll={scrollToGrid}
          />
        ))}
      </div>

      {/* Card grid below */}
      <div ref={gridRef} className="max-w-7xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-foreground">All Packages</h2>
          <p className="text-muted-foreground mt-1">Browse the complete collection</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map(pkg => <PackageCard key={pkg.id} pkg={pkg} />)}
        </div>
      </div>
    </div>
  )
}

function ImmersiveSlide({ pkg, index, total, isLast, onSeeAll }) {
  return (
    <div className="relative h-full w-screen flex-shrink-0 snap-start snap-always overflow-hidden">

      {/* ── Full-bleed photo (whole slide) ── */}
      {pkg.imageUrl ? (
        <img
          src={pkg.imageUrl}
          alt={pkg.name}
          className="absolute inset-0 w-full h-full object-cover"
          onError={e => { e.target.style.display = 'none' }}
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-rose-800" />
      )}

      {/* ── Left dark-to-transparent gradient (covers ~1/3) ── */}
      <div
        className="absolute inset-y-0 left-0 w-1/3 pointer-events-none"
        style={{ background: 'linear-gradient(to right, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.55) 55%, transparent 100%)' }}
      />

      {/* ── Left blur panel (same ~1/3 width, fades out to the right) ── */}
      <div
        className="absolute inset-y-0 left-0 w-1/3 pointer-events-none"
        style={{
          backdropFilter: 'blur(18px)',
          WebkitBackdropFilter: 'blur(18px)',
          maskImage: 'linear-gradient(to right, black 0%, black 50%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to right, black 0%, black 50%, transparent 100%)',
        }}
      />

      {/* ── Text content on top of the blur+gradient ── */}
      <div className="absolute inset-y-0 left-0 w-1/3 flex flex-col justify-center px-8 text-white">
        {/* counter */}
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40 mb-4">
          {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
        </p>

        <h2 className="text-2xl lg:text-3xl font-bold leading-tight mb-2">{pkg.name}</h2>
        <p className="text-sm text-white/70 line-clamp-3 mb-5 leading-relaxed">{pkg.description}</p>

        <div className="flex flex-col gap-2 mb-5">
          <span className="flex items-center gap-2 text-sm text-white/60">
            <Clock className="h-3.5 w-3.5 flex-shrink-0" />
            {pkg.totalDays} Days / {pkg.totalNights} Nights
          </span>
          <span className="flex items-center gap-2 text-sm text-white/60">
            <Users className="h-3.5 w-3.5 flex-shrink-0" />
            Up to {pkg.capacity} persons
          </span>
          {pkg.destinations?.length > 0 && (
            <span className="flex items-center gap-2 text-sm text-white/60">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              {pkg.destinations.slice(0, 3).map(d => d.destinationName).join(' · ')}
            </span>
          )}
        </div>

        <div className="text-2xl font-bold mb-4">
          ₹{pkg.price?.toLocaleString()}
          <span className="text-sm font-normal text-white/50 ml-1">/person</span>
        </div>

        <div className="flex flex-col gap-2">
          <Button asChild className="bg-white text-rose-700 hover:bg-white/90 font-semibold shadow-lg w-fit">
            <Link to={`/packages/${pkg.id}`}>View & Book →</Link>
          </Button>
          {isLast && (
            <button
              onClick={onSeeAll}
              className="text-xs text-white/50 hover:text-white/90 transition-colors text-left underline underline-offset-2 w-fit"
            >
              See all packages ↓
            </button>
          )}
        </div>
      </div>

      {/* ── Slide counter dots at bottom centre ── */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`rounded-full transition-all duration-300 ${i === index ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/30'}`}
          />
        ))}
      </div>

      {/* ── Scroll arrow hint (right edge, first slide only) ── */}
      {index === 0 && (
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-1 pointer-events-none">
          <div className="text-white/30 animate-pulse text-xl">›</div>
          <p className="text-[9px] text-white/25 uppercase tracking-widest -rotate-90 mt-1">swipe</p>
        </div>
      )}
    </div>
  )
}

/* ─── Grid View ─── */
function GridView({ packages }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map(pkg => <PackageCard key={pkg.id} pkg={pkg} />)}
      </div>
    </div>
  )
}

/* ─── List View ─── */
function ListView({ packages }) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-3">
      {packages.map(pkg => (
        <Link key={pkg.id} to={`/packages/${pkg.id}`} className="block group">
          <Card className="overflow-hidden hover:shadow-md transition-shadow">
            <CardContent className="p-0">
              <div className="flex items-stretch gap-0">
                {/* Thumbnail */}
                <div className="relative w-32 sm:w-44 flex-shrink-0 bg-muted overflow-hidden">
                  {pkg.imageUrl ? (
                    <img
                      src={pkg.imageUrl}
                      alt={pkg.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={e => { e.target.style.display = 'none' }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-rose-400 to-rose-600 min-h-[96px]">
                      <MapPin className="h-8 w-8 text-white/60" />
                    </div>
                  )}
                </div>
                {/* Info */}
                <div className="flex-1 px-4 py-3 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-foreground leading-tight">{pkg.name}</h3>
                      <span className="text-primary font-bold text-sm whitespace-nowrap flex-shrink-0">₹{pkg.price?.toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-1">{pkg.description}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />{pkg.totalDays}D/{pkg.totalNights}N
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="h-3 w-3" />{pkg.capacity} max
                    </span>
                    {pkg.destinations?.slice(0, 3).map(d => (
                      <Badge key={d.id} variant="secondary" className="text-xs px-1.5 py-0">{d.destinationName}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}

/* ─── Shared Card ─── */
function PackageCard({ pkg }) {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200 group">
      <div className="relative h-52 overflow-hidden bg-muted">
        {pkg.imageUrl ? (
          <img
            src={pkg.imageUrl}
            alt={pkg.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={e => { e.target.style.display = 'none' }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-rose-400 to-rose-600">
            <MapPin className="h-16 w-16 text-white/60" />
          </div>
        )}
        <div className="absolute top-3 right-3 bg-background/90 backdrop-blur-sm rounded-full px-3 py-1 text-sm font-bold text-primary">
          ₹{pkg.price?.toLocaleString()}/person
        </div>
      </div>
      <CardContent className="p-5">
        <h3 className="text-lg font-bold text-foreground mb-1">{pkg.name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{pkg.description}</p>
        <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
          <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {pkg.totalDays}D/{pkg.totalNights}N</span>
          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" /> Up to {pkg.capacity}</span>
        </div>
        {pkg.destinations?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {pkg.destinations.slice(0, 3).map(d => (
              <Badge key={d.id} variant="secondary" className="text-xs">{d.destinationName}</Badge>
            ))}
          </div>
        )}
        <Button asChild className="w-full text-sm">
          <Link to={`/packages/${pkg.id}`}>View Details & Book</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
