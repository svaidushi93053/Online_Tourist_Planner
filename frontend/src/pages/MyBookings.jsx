import { useEffect, useState } from 'react'
import api from '../services/api'
import toast from 'react-hot-toast'
import { Calendar, CheckCircle, Clock, XCircle, Bus, Loader2 } from 'lucide-react'

export default function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)

  const fetchBookings = () => {
    api.get('/bookings/my').then(r => setBookings(r.data.data || [])).finally(() => setLoading(false))
  }

  useEffect(fetchBookings, [])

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

  const statusConfig = {
    CONFIRMED: { icon: <CheckCircle className="h-4 w-4" />, cls: 'badge-green' },
    PENDING: { icon: <Clock className="h-4 w-4" />, cls: 'badge-yellow' },
    CANCELLED: { icon: <XCircle className="h-4 w-4" />, cls: 'badge-red' }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Bookings</h1>

      {loading ? (
        <div className="text-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto" /></div>
      ) : bookings.length === 0 ? (
        <div className="card p-16 text-center">
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No bookings yet. Start planning your trip!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map(b => {
            const sc = statusConfig[b.bookingStatus] || statusConfig.PENDING
            const canCancel = b.bookingStatus !== 'CANCELLED' && new Date(b.travelDate) > new Date()
            return (
              <div key={b.id} className="card p-5">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-gray-900">{b.travelPackage?.name}</h3>
                      <span className={`${sc.cls} flex items-center gap-1`}>{sc.icon}{b.bookingStatus}</span>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-gray-500 mt-2">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {b.travelDate}</span>
                      <span>{b.noOfPersons} person(s)</span>
                      <span className="font-semibold text-gray-700">₹{b.totalAmount?.toLocaleString()}</span>
                      <span className="text-gray-400">ID: {b.transactionId}</span>
                    </div>
                    {b.vehicle && (
                      <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                        <Bus className="h-3 w-3" /> {b.vehicle.vehicleType} — {b.vehicle.vehicleNumber}
                      </p>
                    )}
                  </div>
                  {canCancel && (
                    <button
                      onClick={() => cancel(b.id)}
                      disabled={cancelling === b.id}
                      className="btn-danger text-sm px-4 py-2 flex items-center gap-1 flex-shrink-0"
                    >
                      {cancelling === b.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <XCircle className="h-3 w-3" />}
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
