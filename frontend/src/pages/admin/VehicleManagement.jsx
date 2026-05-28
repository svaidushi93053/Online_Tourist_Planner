import { useEffect, useState } from 'react'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X, Check, Loader2 } from 'lucide-react'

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
        <h1 className="text-2xl font-bold text-gray-900">Vehicle Management</h1>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="h-4 w-4" /> Add Vehicle
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">{editing ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
            <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-gray-400" /></button>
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
                <label className="block text-xs font-medium text-gray-700 mb-1">{f.label}</label>
                <input type={f.type || 'text'} className="input" placeholder={f.placeholder}
                  value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
              </div>
            ))}
            <div className="col-span-2 md:col-span-3">
              <label className="block text-xs font-medium text-gray-700 mb-1">Description</label>
              <input type="text" className="input" placeholder="AC Sleeper Coach with WiFi"
                value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div className="col-span-2 md:col-span-3 flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2 text-sm">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {editing ? 'Update' : 'Create'} Vehicle
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              {['Type','Number','Capacity','Mileage','Charge/KM','Misc','Status','Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={8} className="py-10 text-center text-gray-400">Loading...</td></tr>
            ) : vehicles.length === 0 ? (
              <tr><td colSpan={8} className="py-10 text-center text-gray-400">No vehicles found. Add one above.</td></tr>
            ) : vehicles.map(v => (
              <tr key={v.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{v.vehicleType}</td>
                <td className="px-4 py-3 text-gray-500">{v.vehicleNumber}</td>
                <td className="px-4 py-3">{v.capacity}</td>
                <td className="px-4 py-3">{v.mileage}</td>
                <td className="px-4 py-3">₹{v.chargePerKm}</td>
                <td className="px-4 py-3">₹{v.miscCharges}</td>
                <td className="px-4 py-3"><span className={v.available ? 'badge-green' : 'badge-red'}>{v.available ? 'Available' : 'In Use'}</span></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(v)} className="text-blue-600 hover:text-blue-800"><Pencil className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(v.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
