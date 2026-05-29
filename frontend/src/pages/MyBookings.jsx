import { useEffect, useState } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'
import { Calendar, CheckCircle, Clock, XCircle, Bus, Loader2, Users, MapPin, IndianRupee } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { QRCodeSVG } from 'qrcode.react'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)

  const fetchBookings = () => {
    api.get('/bookings/my').then(r => setBookings(r.data.data || [])).finally(() => setLoading(false))
  }

  useEffect(() => { fetchBookings() }, [])

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return
    setCancelling(id)
    try {
      await api.put(`/bookings/${id}/cancel`)
      toast.success('Booking cancelled')
      fetchBookings()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed')
    } finally {
      setCancelling(null)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-6">My Bookings</h1>

      {loading ? (
        <div className="text-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
        </div>
      ) : bookings.length === 0 ? (
        <Card>
          <CardContent className="p-16 text-center">
            <Calendar className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No bookings yet. Start planning your trip!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {bookings.map(b => (
            <BoardingPass
              key={b.id}
              booking={b}
              onCancel={cancel}
              cancelling={cancelling}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function BoardingPass({ booking: b, onCancel, cancelling }) {
  const status = b.bookingStatus
  const canCancel = status !== 'CANCELLED' && new Date(b.travelDate) > new Date()

  const statusStyle = {
    CONFIRMED: { label: 'CONFIRMED', bar: 'bg-green-500', text: 'text-green-600 dark:text-green-400' },
    PENDING:   { label: 'PENDING',   bar: 'bg-yellow-400', text: 'text-yellow-600 dark:text-yellow-400' },
    CANCELLED: { label: 'CANCELLED', bar: 'bg-red-500',   text: 'text-red-500 dark:text-red-400' },
  }[status] || { label: status, bar: 'bg-muted', text: 'text-muted-foreground' }

  // QR payload — compact key info
  const qrData = JSON.stringify({
    id: b.transactionId,
    pkg: b.travelPackage?.name,
    date: b.travelDate,
    pax: b.noOfPersons,
    amt: `INR ${b.totalAmount}`,
    bus: b.vehicle?.vehicleNumber || 'TBD',
    status,
  })

  // Derive origin city from first destination, fallback to package name
  const origin = 'Home City'
  const destination = b.travelPackage?.destinations?.[0]?.destinationName
    || b.travelPackage?.name?.split(' ')[0]
    || 'Destination'

  return (
    <div className={`relative rounded-2xl overflow-hidden shadow-lg border border-border ${status === 'CANCELLED' ? 'opacity-70' : ''}`}>

      {/* Status colour bar at top */}
      <div className={`h-1.5 w-full ${statusStyle.bar}`} />

      <div className="flex flex-col md:flex-row bg-card">

        {/* ── LEFT: main ticket body ── */}
        <div className="flex-1 px-6 pt-5 pb-6">

          {/* Header row */}
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">WanderNest Travel Pass</p>
              <h2 className="text-xl font-extrabold text-foreground leading-tight">{b.travelPackage?.name}</h2>
            </div>
            <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
              status === 'CONFIRMED' ? 'border-green-400 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20' :
              status === 'PENDING'   ? 'border-yellow-400 text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20' :
              'border-red-400 text-red-500 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
            }`}>
              {statusStyle.label}
            </span>
          </div>

          {/* Route row — FROM · BUS ICON · TO */}
          <div className="flex items-center gap-3 mb-6">
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">From</p>
              <p className="text-lg font-extrabold text-foreground">{origin}</p>
            </div>

            <div className="flex-1 flex items-center gap-1 px-2">
              <div className="flex-1 border-t-2 border-dashed border-border" />
              <div className="bg-primary text-primary-foreground rounded-full p-2 shadow">
                <Bus className="h-4 w-4" />
              </div>
              <div className="flex-1 border-t-2 border-dashed border-border" />
            </div>

            <div className="text-center">
              <p className="text-[10px] uppercase tracking-widest text-muted-foreground">To</p>
              <p className="text-lg font-extrabold text-foreground">{destination}</p>
            </div>
          </div>

          {/* Info grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <InfoCell icon={<Calendar className="h-3.5 w-3.5" />} label="Travel Date" value={b.travelDate} />
            <InfoCell icon={<Users className="h-3.5 w-3.5" />} label="Passengers" value={`${b.noOfPersons} person${b.noOfPersons > 1 ? 's' : ''}`} />
            <InfoCell icon={<Bus className="h-3.5 w-3.5" />} label="Vehicle" value={b.vehicle ? `${b.vehicle.vehicleType}` : 'TBD'} />
            <InfoCell icon={<IndianRupee className="h-3.5 w-3.5" />} label="Total Fare" value={`₹${b.totalAmount?.toLocaleString()}`} highlight />
          </div>

          {b.vehicle?.vehicleNumber && (
            <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
              <MapPin className="h-3 w-3" /> Reg: {b.vehicle.vehicleNumber} · {b.vehicle.vehicleType}
            </p>
          )}
        </div>

        {/* ── Perforation ── */}
        <div className="hidden md:flex flex-col items-center justify-center relative w-0">
          {/* vertical dashed line */}
          <div className="absolute inset-y-0 w-px border-l-2 border-dashed border-border" />
          {/* top notch */}
          <div className="absolute -top-3 w-6 h-6 rounded-full bg-background border border-border z-10 -translate-x-1/2" />
          {/* bottom notch */}
          <div className="absolute -bottom-3 w-6 h-6 rounded-full bg-background border border-border z-10 -translate-x-1/2" />
        </div>

        {/* ── RIGHT: stub with QR ── */}
        <div className="md:w-44 flex flex-col items-center justify-between px-5 py-5 gap-4 bg-muted/30 border-t border-dashed border-border md:border-t-0 md:border-l">

          {/* QR code */}
          <div className="bg-white p-2 rounded-xl shadow-sm">
            <QRCodeSVG
              value={qrData}
              size={88}
              level="M"
              fgColor="#1a1a1a"
              bgColor="#ffffff"
              style={{ display: 'block' }}
            />
          </div>

          {/* Booking ID */}
          <div className="text-center">
            <p className="text-[9px] uppercase tracking-widest text-muted-foreground mb-0.5">Booking ID</p>
            <p className="text-[10px] font-mono font-bold text-foreground break-all">{b.transactionId}</p>
          </div>

          {/* Cancel button */}
          {canCancel && (
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onCancel(b.id)}
              disabled={cancelling === b.id}
              className="w-full text-xs flex items-center gap-1"
            >
              {cancelling === b.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />}
              Cancel
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

function InfoCell({ icon, label, value, highlight }) {
  return (
    <div>
      <div className="flex items-center gap-1 text-muted-foreground mb-0.5">
        {icon}
        <p className="text-[10px] uppercase tracking-wider">{label}</p>
      </div>
      <p className={`text-sm font-bold ${highlight ? 'text-primary' : 'text-foreground'}`}>{value}</p>
    </div>
  )
}
