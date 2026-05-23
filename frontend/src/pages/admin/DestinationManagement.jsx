import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Trash2, Pencil, X, ArrowLeft, Loader2 } from 'lucide-react'

const empty = { destinationName: '', noOfDays: '', noOfNights: '', foodDetails: '', accommodationDetails: '', sightseeingDetails: '' }

export default function DestinationManagement() {
  const { id } = useParams()
  const [pkg, setPkg] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)

  const fetch = () => api.get(`/packages/${id}`).then(r => setPkg(r.data.data))
  useEffect(fetch, [id])

  const openCreate = () => { setForm(empty); setEditing(null); setShowForm(true) }
  const openEdit = (d) => { setForm({ ...d }); setEditing(d.id); setShowForm(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/packages/destinations/${editing}`, form)
        toast.success('Destination updated')
      } else {
        await api.post(`/packages/${id}/destinations`, form)
        toast.success('Destination added')
      }
      setShowForm(false)
      fetch()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (destId) => {
    if (!confirm('Delete this destination?')) return
    await api.delete(`/packages/destinations/${destId}`)
    toast.success('Destination deleted')
    fetch()
  }

  const fields = [
    { label: 'Destination Name', key: 'destinationName', col: 2 },
    { label: 'No. of Days', key: 'noOfDays', type: 'number', col: 1 },
    { label: 'No. of Nights', key: 'noOfNights', type: 'number', col: 1 },
    { label: 'Food Details', key: 'foodDetails', textarea: true, col: 2 },
    { label: 'Accommodation Details', key: 'accommodationDetails', textarea: true, col: 2 },
    { label: 'Sightseeing Details', key: 'sightseeingDetails', textarea: true, col: 2 },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/admin/packages" className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-4 text-sm">
        <ArrowLeft className="h-4 w-4" /> Back to Packages
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Destinations</h1>
          {pkg && <p className="text-gray-500 text-sm">{pkg.name}</p>}
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="h-4 w-4" /> Add Destination
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">{editing ? 'Edit Destination' : 'Add Destination'}</h2>
            <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-gray-400" /></button>
          </div>
          <form onSubmit={handleSave} className="grid grid-cols-2 gap-4">
            {fields.map(f => (
              <div key={f.key} className={f.col === 2 ? 'col-span-2' : ''}>
                <label className="block text-xs font-medium text-gray-700 mb-1">{f.label}</label>
                {f.textarea ? (
                  <textarea className="input" rows={2} value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
                ) : (
                  <input type={f.type || 'text'} className="input" value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required={f.key === 'destinationName'} />
                )}
              </div>
            ))}
            <div className="col-span-2 flex gap-3">
              <button type="submit" disabled={saving} className="btn-primary text-sm flex items-center gap-2">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {editing ? 'Update' : 'Add'} Destination
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {pkg?.destinations?.length === 0 && (
          <div className="card p-10 text-center text-gray-400">No destinations yet. Add one!</div>
        )}
        {pkg?.destinations?.map((d, i) => (
          <div key={d.id} className="card p-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <span className="bg-blue-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">{i + 1}</span>
                <h3 className="font-bold text-gray-900">{d.destinationName}</h3>
                <span className="text-xs text-gray-400">{d.noOfDays}D / {d.noOfNights}N</span>
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(d)} className="text-blue-600 hover:text-blue-800"><Pencil className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(d.id)} className="text-red-500 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-3 text-xs text-gray-600">
              {d.foodDetails && <div><p className="font-medium text-gray-700">Food</p><p>{d.foodDetails}</p></div>}
              {d.accommodationDetails && <div><p className="font-medium text-gray-700">Stay</p><p>{d.accommodationDetails}</p></div>}
              {d.sightseeingDetails && <div><p className="font-medium text-gray-700">Sightseeing</p><p>{d.sightseeingDetails}</p></div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
