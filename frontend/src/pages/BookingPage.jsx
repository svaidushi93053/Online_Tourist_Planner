import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../services/api'
import toast from 'react-hot-toast'
import { CreditCard, Calendar, Users, Loader2, CheckCircle, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function BookingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [pkg, setPkg] = useState(null)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    travelDate: '',
    noOfPersons: 1,
    cardNumber: '',
    cardExpiry: '',
    cardCvv: '',
    cardHolderName: ''
  })
  const [booked, setBooked] = useState(null)

  useEffect(() => {
    api.get(`/packages/${id}`).then(r => setPkg(r.data.data))
  }, [id])

  const total = pkg ? pkg.price * form.noOfPersons : 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await api.post('/bookings', { ...form, packageId: Number(id), noOfPersons: Number(form.noOfPersons) })
      setBooked(res.data.data)
      toast.success('Booking confirmed!')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  if (booked) return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="card p-10">
        <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
        <p className="text-gray-500 mb-6">Your adventure is scheduled. Check your email for details.</p>
        <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 text-sm mb-6">
          <p><span className="font-medium">Booking ID:</span> {booked.transactionId}</p>
          <p><span className="font-medium">Package:</span> {booked.travelPackage?.name}</p>
          <p><span className="font-medium">Travel Date:</span> {booked.travelDate}</p>
          <p><span className="font-medium">Persons:</span> {booked.noOfPersons}</p>
          <p><span className="font-medium">Total:</span> ₹{booked.totalAmount?.toLocaleString()}</p>
          {booked.vehicle && <p><span className="font-medium">Vehicle:</span> {booked.vehicle.vehicleType} ({booked.vehicle.vehicleNumber})</p>}
        </div>
        <div className="flex gap-3">
          <button onClick={() => navigate('/my-bookings')} className="btn-primary flex-1">My Bookings</button>
          <button onClick={() => navigate('/packages')} className="btn-secondary flex-1">More Packages</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <Link to={`/packages/${id}`} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6 text-sm">
        <ArrowLeft className="h-4 w-4" /> Back to Package
      </Link>

      <h1 className="text-2xl font-bold text-gray-900 mb-2">Book Your Trip</h1>
      {pkg && <p className="text-gray-500 mb-6">{pkg.name}</p>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Calendar className="h-4 w-4" /> Trip Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Travel Date</label>
              <input type="date" className="input" required
                min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                value={form.travelDate}
                onChange={e => setForm({ ...form, travelDate: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Number of Persons</label>
              <input type="number" className="input" min={1} max={pkg?.capacity || 50} required
                value={form.noOfPersons}
                onChange={e => setForm({ ...form, noOfPersons: e.target.value })} />
            </div>
          </div>
          {pkg && (
            <div className="mt-4 bg-blue-50 rounded-lg p-4 flex justify-between items-center">
              <span className="text-sm text-gray-600">₹{pkg.price?.toLocaleString()} × {form.noOfPersons} persons</span>
              <span className="text-xl font-bold text-blue-700">₹{total.toLocaleString()}</span>
            </div>
          )}
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><CreditCard className="h-4 w-4" /> Payment Details</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Card Holder Name</label>
              <input type="text" className="input" placeholder="John Doe" required
                value={form.cardHolderName}
                onChange={e => setForm({ ...form, cardHolderName: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
              <input type="text" className="input" placeholder="1234 5678 9012 3456" required
                maxLength={19}
                value={form.cardNumber}
                onChange={e => setForm({ ...form, cardNumber: e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim() })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Expiry (MM/YY)</label>
                <input type="text" className="input" placeholder="12/26" required maxLength={5}
                  value={form.cardExpiry}
                  onChange={e => setForm({ ...form, cardExpiry: e.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                <input type="password" className="input" placeholder="•••" required maxLength={4}
                  value={form.cardCvv}
                  onChange={e => setForm({ ...form, cardCvv: e.target.value })} />
              </div>
            </div>
          </div>
          <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
            🔒 This is a demo — no real payment is processed.
          </p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full py-4 text-lg flex items-center justify-center gap-2">
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <CreditCard className="h-5 w-5" />}
          {loading ? 'Processing...' : `Pay ₹${total.toLocaleString()} & Confirm`}
        </button>
      </form>
    </div>
  )
}
