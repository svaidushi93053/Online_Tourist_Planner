import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import toast from 'react-hot-toast'
import { Plus, Pencil, Trash2, X, MapPin, ToggleLeft, ToggleRight, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const emptyPkg = { name: '', description: '', capacity: '', totalDays: '', totalNights: '', price: '', imageUrl: '', status: 'ACTIVE' }

export default function PackageManagement() {
  const [packages, setPackages] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyPkg)
  const [saving, setSaving] = useState(false)

  const loadPackages = () => api.get('/packages/all').then(r => setPackages(r.data.data || []))
  useEffect(() => { loadPackages() }, [])

  const openCreate = () => { setForm(emptyPkg); setEditing(null); setShowForm(true) }
  const openEdit = (p) => { setForm({ ...p, destinations: undefined }); setEditing(p.id); setShowForm(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editing) {
        await api.put(`/packages/${editing}`, form)
        toast.success('Package updated')
      } else {
        await api.post('/packages', form)
        toast.success('Package created')
      }
      setShowForm(false)
      loadPackages()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this package and all its destinations?')) return
    await api.delete(`/packages/${id}`)
    toast.success('Package deleted')
    loadPackages()
  }

  const toggleStatus = async (pkg) => {
    await api.put(`/packages/${pkg.id}`, { ...pkg, status: pkg.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE', destinations: undefined })
    toast.success('Status updated')
    loadPackages()
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-foreground">Package Management</h1>
        <Button onClick={openCreate} className="flex items-center gap-2 text-sm">
          <Plus className="h-4 w-4" /> Add Package
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-foreground">{editing ? 'Edit Package' : 'New Package'}</h2>
              <button onClick={() => setShowForm(false)}><X className="h-4 w-4 text-muted-foreground" /></button>
            </div>
            <form onSubmit={handleSave} className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="col-span-2 md:col-span-3">
                <label className="block text-xs font-medium text-foreground mb-1">Package Name</label>
                <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Goa Beach Paradise" />
              </div>
              <div className="col-span-2 md:col-span-3">
                <label className="block text-xs font-medium text-foreground mb-1">Description</label>
                <Textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Package description..." />
              </div>
              {[
                { label: 'Capacity', key: 'capacity', type: 'number', ph: '30' },
                { label: 'Total Days', key: 'totalDays', type: 'number', ph: '5' },
                { label: 'Total Nights', key: 'totalNights', type: 'number', ph: '4' },
                { label: 'Price per Person (₹)', key: 'price', type: 'number', ph: '8500' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs font-medium text-foreground mb-1">{f.label}</label>
                  <Input type={f.type} placeholder={f.ph} value={form[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-foreground mb-1">Status</label>
                <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ACTIVE">Active</SelectItem>
                    <SelectItem value="INACTIVE">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 md:col-span-3">
                <label className="block text-xs font-medium text-foreground mb-1">Image URL (optional)</label>
                <Input type="url" value={form.imageUrl || ''} onChange={e => setForm({ ...form, imageUrl: e.target.value })} placeholder="https://..." />
              </div>
              <div className="col-span-2 md:col-span-3 flex gap-3">
                <Button type="submit" disabled={saving} className="text-sm flex items-center gap-2">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {editing ? 'Update' : 'Create'} Package
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)} className="text-sm">Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {packages.map(pkg => (
          <Card key={pkg.id} className="p-5">
            <div className="flex items-start justify-between mb-2">
              <h3 className="font-bold text-foreground flex-1">{pkg.name}</h3>
              <button onClick={() => toggleStatus(pkg)} className={pkg.status === 'ACTIVE' ? 'text-green-500' : 'text-muted-foreground'}>
                {pkg.status === 'ACTIVE' ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{pkg.description}</p>
            <div className="flex gap-2 text-xs text-muted-foreground mb-4">
              <span>{pkg.totalDays}D/{pkg.totalNights}N</span>
              <span>•</span>
              <span>₹{pkg.price?.toLocaleString()}/person</span>
              <span>•</span>
              <span>{pkg.destinations?.length || 0} destinations</span>
            </div>
            <Badge className={pkg.status === 'ACTIVE'
              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            }>{pkg.status}</Badge>
            <div className="flex gap-2 mt-4">
              <Button asChild variant="outline" className="text-xs flex-1 gap-1">
                <Link to={`/admin/packages/${pkg.id}/destinations`}>
                  <MapPin className="h-3 w-3" /> Destinations
                </Link>
              </Button>
              <button onClick={() => openEdit(pkg)} className="text-primary hover:text-primary/80 p-2"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => handleDelete(pkg.id)} className="text-destructive hover:text-destructive/80 p-2"><Trash2 className="h-4 w-4" /></button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
