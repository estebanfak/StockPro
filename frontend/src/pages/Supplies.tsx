import { useEffect, useState } from 'react'
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, Timestamp, query, orderBy } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { Supply, SupplyType } from '../types'

const SUPPLY_TYPES: SupplyType[] = ['tela', 'hilo', 'boton', 'cierre', 'tinta', 'otro']

export default function Supplies() {
  const [supplies, setSupplies] = useState<Supply[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Supply | null>(null)
  const [form, setForm] = useState({
    name: '',
    type: 'tela' as SupplyType,
    unit: 'metro',
    currentStock: 0,
  })

  useEffect(() => {
    loadSupplies()
  }, [])

  const loadSupplies = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'supplies'), orderBy('name')))
      setSupplies(snap.docs.map(d => ({ id: d.id, ...d.data() } as Supply)))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const data = {
        name: form.name,
        type: form.type,
        unit: form.unit,
        currentStock: Number(form.currentStock),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      }

      if (editing) {
        await updateDoc(doc(db, 'supplies', editing.id), { ...data, updatedAt: Timestamp.now() })
      } else {
        await addDoc(collection(db, 'supplies'), data)
      }
      setShowForm(false)
      setEditing(null)
      setForm({ name: '', type: 'tela', unit: 'metro', currentStock: 0 })
      loadSupplies()
    } catch (err) {
      console.error(err)
    }
  }

  const handleEdit = (supply: Supply) => {
    setEditing(supply)
    setForm({
      name: supply.name,
      type: supply.type,
      unit: supply.unit,
      currentStock: supply.currentStock,
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Eliminar insumo?')) {
      await deleteDoc(doc(db, 'supplies', id))
      loadSupplies()
    }
  }

  const handleStockAdjust = async (id: string, adjust: number) => {
    const supply = supplies.find(s => s.id === id)
    if (!supply) return
    const newStock = supply.currentStock + adjust
    if (newStock < 0) return
    await updateDoc(doc(db, 'supplies', id), { currentStock: newStock, updatedAt: Timestamp.now() })
    loadSupplies()
  }

  if (loading) return <div>Cargando...</div>

  return (
    <div>
      <div className="header">
        <h2>Insumos</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : '+ Nuevo Insumo'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Nombre</label>
                <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as SupplyType })}>
                  {SUPPLY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Unidad</label>
                <input className="form-input" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} placeholder="metro, kilo, unidad..." required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Stock Inicial</label>
              <input type="number" className="form-input" value={form.currentStock} onChange={e => setForm({ ...form, currentStock: Number(e.target.value) })} min="0" />
            </div>
            <button type="submit" className="btn btn-primary">{editing ? 'Guardar Cambios' : 'Crear Insumo'}</button>
          </form>
        </div>
      )}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Stock</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {supplies.map(s => (
              <tr key={s.id}>
                <td>{s.name}</td>
                <td>{s.type}</td>
                <td>
                  {s.currentStock} {s.unit}
                </td>
                <td>
                  <button className="btn btn-primary" style={{ marginRight: '0.5rem' }} onClick={() => handleStockAdjust(s.id, 1)}>+1</button>
                  <button className="btn" style={{ marginRight: '0.5rem' }} onClick={() => handleStockAdjust(s.id, -1)}>-1</button>
                  <button className="btn" onClick={() => handleEdit(s)}>Editar</button>
                  <button className="btn btn-danger" style={{ marginLeft: '0.5rem' }} onClick={() => handleDelete(s.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {supplies.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No hay insumos</p>}
      </div>
    </div>
  )
}