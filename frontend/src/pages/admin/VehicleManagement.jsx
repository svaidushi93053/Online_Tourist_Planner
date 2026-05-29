import { useEffect, useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X, Check, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

const empty = { vehicleType: '', vehicleNumber: '', capacity: '', mileage: '', chargePerKm: '', miscCharges: '', description: '' }

export default function VehicleManagement() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const loadVehicles = () => api.get('/vehicles').then(r => setVehicles(r.data.data || [])).finally(() => setLoading(false))
  useEffect(() => { loadVehicles() }, [])

  const openCreate = () => { setForm(empty); setEditing(null); setShowForm(true) }
  const openEdit = (v) => { setForm({ ...v }); setEditing(v.id); setShowForm(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/vehicles/${editing}`, form)
        toast.success('Vehicle updated')
      } else {
        await api.post('/vehicles', form)
        toast.success('Vehicle added')
      }
      setShowForm(false)
      loadVehicles()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this vehicle?')) return
    await api.delete(`/vehicles/${id}`)
    toast.success('Vehicle deleted')
    loadVehicles()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Vehicle Management</h1>
        <Button onClick={openCreate} className="flex items-center gap-2 text-sm">
          <Plus className="h-4 w-4" /> Add Vehicle
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground">{editing ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
              <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <form onSubmit={handleSave} className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: 'Vehicle Type', key: 'vehicleType', placeholder: 'Luxury Coach' },
                { label: 'Vehicle Number', key: 'vehicleNumber', placeholder: 'KT-BUS-001' },
                { label: 'Capacity (persons)', key: 'capacity', type: 'number', placeholder: '45' },
                { label: 'Mileage (km/l)', key: 'mileage', type: 'number', placeholder: '12.5' },
                { label: 'Charge per KM (₹)', key: 'chargePerKm', type: 'number', placeholder: '15' },
                { label: 'Misc Charges (₹)', key: 'miscCharges', type: 'number', placeholder: '500' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium text-foreground mb-1">{f.label}</label>
                  <Input type={f.type || 'text'} placeholder={f.placeholder}
                    value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
                </div>
              ))}
              <div className="col-span-2 md:col-span-3">
                <label className="block text-xs font-medium text-foreground mb-1">Description</label>
                <Input type="text" placeholder="AC Sleeper Coach with WiFi"
                  value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="col-span-2 md:col-span-3 flex gap-3">
                <Button type="submit" disabled={saving} className="flex items-center gap-2 text-sm">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {editing ? 'Update' : 'Create'} Vehicle
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="text-sm">Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              {['Type', 'Number', 'Capacity', 'Mileage', 'Charge/KM', 'Misc', 'Status', 'Actions'].map(h => (
                <TableHead key={h}>{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={8} className="py-10 text-center text-muted-foreground">Loading...</TableCell></TableRow>
            ) : vehicles.length === 0 ? (
              <TableRow><TableCell colSpan={8} className="py-10 text-center text-muted-foreground">No vehicles found. Add one above.</TableCell></TableRow>
            ) : vehicles.map(v => (
              <TableRow key={v.id}>
                <TableCell className="font-medium">{v.vehicleType}</TableCell>
                <TableCell className="text-muted-foreground">{v.vehicleNumber}</TableCell>
                <TableCell>{v.capacity}</TableCell>
                <TableCell>{v.mileage}</TableCell>
                <TableCell>₹{v.chargePerKm}</TableCell>
                <TableCell>₹{v.miscCharges}</TableCell>
                <TableCell>
                  <Badge className={v.available
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }>{v.available ? 'Available' : 'In Use'}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(v)} className="text-primary hover:text-primary/80"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(v.id)} className="text-destructive hover:text-destructive/80"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
