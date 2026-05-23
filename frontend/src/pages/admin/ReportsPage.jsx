import { useEffect, useState } from 'react'
import api from '../../services/api'
import { Download, Filter } from 'lucide-react'

export default function ReportsPage() {
  const [bookings, setBookings] = useState([])
  const [filtered, setFiltered] = useState([])
  const [filter, setFilter] = useState({ status: '', from: '', to: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/bookings').then(r => {
      const data = r.data.data || []
      setBookings(data)
      setFiltered(data)
    }).finally(() => setLoading(false))
  }, [])

  const applyFilter = () => {
    let data = [...bookings]
    if (filter.status) data = data.filter(b => b.bookingStatus === filter.status)
    if (filter.from) data = data.filter(b => b.travelDate >= filter.from)
    if (filter.to) data = data.filter(b => b.travelDate <= filter.to)
    setFiltered(data)
  }

  const totalRevenue = filtered.filter(b => b.paymentStatus === 'PAID').reduce((s, b) => s + (b.totalAmount || 0), 0)
  const totalPersons = filtered.reduce((s, b) => s + (b.noOfPersons || 0), 0)

  const exportCsv = () => {
    const headers = 'ID,Customer,Email,Package,Travel Date,Persons,Amount,Status,Vehicle\n'
    const rows = filtered.map(b =>
      `${b.transactionId},${b.user?.name},${b.user?.email},${b.travelPackage?.name},${b.travelDate},${b.noOfPersons},${b.totalAmount},${b.bookingStatus},${b.vehicle?.vehicleNumber || 'TBD'}`
    ).join('\n')
    const blob = new Blob([headers + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'kt_bookings_report.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bookings Report</h1>
        <button onClick={exportCsv} className="btn-secondary flex items-center gap-2 text-sm">
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="card p-4 mb-6 flex flex-wrap gap-4 items-end">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
          <select className="input w-40 text-sm" value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}>
            <option value="">All</option>
            <option>CONFIRMED</option>
            <option>PENDING</option>
            <option>CANCELLED</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Travel From</label>
          <input type="date" className="input text-sm" value={filter.from} onChange={e => setFilter({ ...filter, from: e.target.value })} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Travel To</label>
          <input type="date" className="input text-sm" value={filter.to} onChange={e => setFilter({ ...filter, to: e.target.value })} />
        </div>
        <button onClick={applyFilter} className="btn-primary text-sm flex items-center gap-2">
          <Filter className="h-4 w-4" /> Apply
        </button>
        <button onClick={() => { setFilter({ status: '', from: '', to: '' }); setFiltered(bookings) }} className="btn-secondary text-sm">Clear</button>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-gray-900">{filtered.length}</p>
          <p className="text-xs text-gray-500">Total Bookings</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-green-700">₹{totalRevenue.toLocaleString()}</p>
          <p className="text-xs text-gray-500">Revenue (Paid)</p>
        </div>
        <div className="card p-4 text-center">
          <p className="text-2xl font-bold text-blue-700">{totalPersons}</p>
          <p className="text-xs text-gray-500">Total Persons</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Transaction ID','Customer','Package','Travel Date','Persons','Amount','Status','Vehicle','Payment'].map(h => (
                  <th key={h} className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={9} className="py-10 text-center text-gray-400">Loading...</td></tr>
              ) : filtered.map(b => (
                <tr key={b.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-xs text-gray-400 font-mono">{b.transactionId}</td>
                  <td className="px-3 py-2 font-medium whitespace-nowrap">{b.user?.name}</td>
                  <td className="px-3 py-2 text-gray-600 whitespace-nowrap">{b.travelPackage?.name}</td>
                  <td className="px-3 py-2 whitespace-nowrap">{b.travelDate}</td>
                  <td className="px-3 py-2 text-center">{b.noOfPersons}</td>
                  <td className="px-3 py-2 text-gray-700 whitespace-nowrap">₹{b.totalAmount?.toLocaleString()}</td>
                  <td className="px-3 py-2">
                    <span className={b.bookingStatus === 'CONFIRMED' ? 'badge-green' : b.bookingStatus === 'PENDING' ? 'badge-yellow' : 'badge-red'}>
                      {b.bookingStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-gray-500 text-xs">{b.vehicle?.vehicleNumber || '—'}</td>
                  <td className="px-3 py-2">
                    <span className={b.paymentStatus === 'PAID' ? 'badge-green' : b.paymentStatus === 'REFUNDED' ? 'badge-blue' : 'badge-yellow'}>
                      {b.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
