import { useEffect, useState } from 'react'
import api from '../../services/api'
import { Download, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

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
    a.href = url; a.download = 'wandernest_bookings_report.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const bookingStatusCls = (s) => ({
    CONFIRMED: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    CANCELLED: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  }[s] || '')

  const paymentStatusCls = (s) => ({
    PAID: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    REFUNDED: 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400',
    PENDING: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  }[s] || '')

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Bookings Report</h1>
        <Button variant="outline" onClick={exportCsv} className="flex items-center gap-2 text-sm">
          <Download className="h-4 w-4" /> Export CSV
        </Button>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4 flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">Status</label>
            <select className="native-select w-40 text-sm" value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}>
              <option value="">All</option>
              <option>CONFIRMED</option>
              <option>PENDING</option>
              <option>CANCELLED</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">Travel From</label>
            <Input type="date" className="text-sm w-auto" value={filter.from} onChange={e => setFilter({ ...filter, from: e.target.value })} />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1">Travel To</label>
            <Input type="date" className="text-sm w-auto" value={filter.to} onChange={e => setFilter({ ...filter, to: e.target.value })} />
          </div>
          <Button onClick={applyFilter} className="text-sm flex items-center gap-2">
            <Filter className="h-4 w-4" /> Apply
          </Button>
          <Button variant="outline" onClick={() => { setFilter({ status: '', from: '', to: '' }); setFiltered(bookings) }} className="text-sm">Clear</Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{filtered.length}</p>
            <p className="text-xs text-muted-foreground">Total Bookings</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">₹{totalRevenue.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Revenue (Paid)</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-primary">{totalPersons}</p>
            <p className="text-xs text-muted-foreground">Total Persons</p>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {['Transaction ID','Customer','Package','Travel Date','Persons','Amount','Status','Vehicle','Payment'].map(h => (
                  <TableHead key={h} className="whitespace-nowrap">{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={9} className="py-10 text-center text-muted-foreground">Loading...</TableCell></TableRow>
              ) : filtered.map(b => (
                <TableRow key={b.id}>
                  <TableCell className="text-xs text-muted-foreground font-mono">{b.transactionId}</TableCell>
                  <TableCell className="font-medium whitespace-nowrap">{b.user?.name}</TableCell>
                  <TableCell className="text-muted-foreground whitespace-nowrap">{b.travelPackage?.name}</TableCell>
                  <TableCell className="whitespace-nowrap">{b.travelDate}</TableCell>
                  <TableCell className="text-center">{b.noOfPersons}</TableCell>
                  <TableCell className="whitespace-nowrap">₹{b.totalAmount?.toLocaleString()}</TableCell>
                  <TableCell><Badge className={bookingStatusCls(b.bookingStatus)}>{b.bookingStatus}</Badge></TableCell>
                  <TableCell className="text-muted-foreground text-xs">{b.vehicle?.vehicleNumber || '—'}</TableCell>
                  <TableCell><Badge className={paymentStatusCls(b.paymentStatus)}>{b.paymentStatus}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  )
}
