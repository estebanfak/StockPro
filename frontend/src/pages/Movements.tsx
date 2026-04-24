import { useEffect, useState } from 'react'
import { collection, addDoc, getDocs, query, orderBy, Timestamp } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { Movement, MovementType, MovementReason, Product, Supply, getDate } from '../types'

const REASONS: Record<MovementType, MovementReason[]> = {
  entrada: ['compra', 'produccion', 'ajuste'],
  salida: ['venta', 'envio_produccion', 'perdida', 'ajuste'],
}

export default function Movements() {
  const [movements, setMovements] = useState<Movement[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [supplies, setSupplies] = useState<Supply[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [itemType, setItemType] = useState<'product' | 'supply'>('product')
  const [form, setForm] = useState({
    type: 'entrada' as MovementType,
    itemId: '',
    productColorId: '',
    productSizeId: '',
    quantity: 1,
    reason: 'compra' as MovementReason,
    notes: '',
  })
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const productsSnap = await getDocs(collection(db, 'products'))
      const suppliesSnap = await getDocs(collection(db, 'supplies'))
      const movementsSnap = await getDocs(query(collection(db, 'movements'), orderBy('createdAt', 'desc')))

      setProducts(productsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product)))
      setSupplies(suppliesSnap.docs.map(d => ({ id: d.id, ...d.data() } as Supply)))
      setMovements(movementsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Movement)))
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
        type: form.type,
        itemType,
        itemId: form.itemId,
        productColorId: itemType === 'product' ? form.productColorId : null,
        productSizeId: itemType === 'product' ? form.productSizeId : null,
        quantity: Number(form.quantity),
        reason: form.reason,
        notes: form.notes,
        userId: 'current-user',
        userName: 'Usuario',
        createdAt: Timestamp.now(),
      }
      await addDoc(collection(db, 'movements'), data)
      setShowForm(false)
      setForm({ type: 'entrada', itemId: '', productColorId: '', productSizeId: '', quantity: 1, reason: 'compra', notes: '' })
      loadData()
    } catch (err) {
      console.error(err)
    }
  }

  const getItemName = (m: Movement) => {
    if (m.itemType === 'product') {
      const p = products.find(p => p.id === m.itemId)
      return p?.name || m.itemId
    }
    const s = supplies.find(s => s.id === m.itemId)
    return s?.name || m.itemId
  }

  const filteredMovements = movements.filter(m => {
    if (!dateFrom && !dateTo) return true
    const mDate = getDate(m.createdAt)
    if (dateFrom && mDate < new Date(dateFrom)) return false
    if (dateTo && mDate > new Date(dateTo)) return false
    return true
  })

  const selectedItem = itemType === 'product' 
    ? products.find(p => p.id === form.itemId)
    : supplies.find(s => s.id === form.itemId)

  if (loading) return <div>Cargando...</div>

  return (
    <div>
      <div className="header">
        <h2>Movimientos</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : '+ Nuevo Movimiento'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as MovementType, reason: REASONS[e.target.value as MovementType][0] })}>
                  <option value="entrada">Entrada</option>
                  <option value="salida">Salida</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tipo de Item</label>
                <select className="form-input" value={itemType} onChange={e => { setItemType(e.target.value as 'product' | 'supply'); setForm({ ...form, itemId: '', productColorId: '', productSizeId: '' }) }}>
                  <option value="product">Producto</option>
                  <option value="supply">Insumo</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">{itemType === 'product' ? 'Producto' : 'Insumo'}</label>
                <select className="form-input" value={form.itemId} onChange={e => setForm({ ...form, itemId: e.target.value })} required>
                  <option value="">Seleccionar...</option>
                  {itemType === 'product' 
                    ? products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)
                    : supplies.map(s => <option key={s.id} value={s.id}>{s.name}</option>)
                  }
                </select>
              </div>
            </div>
            {itemType === 'product' && selectedItem && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <select className="form-input" value={form.productColorId} onChange={e => setForm({ ...form, productColorId: e.target.value })}>
                    <option value="">Seleccionar...</option>
                    {itemType === 'product' && 'colors' in selectedItem && (selectedItem as Product).colors?.map((c: { id: string; name: string }) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Talle</label>
                  <select className="form-input" value={form.productSizeId} onChange={e => setForm({ ...form, productSizeId: e.target.value })}>
                    <option value="">Seleccionar...</option>
                    {itemType === 'product' && 'sizes' in selectedItem && (selectedItem as Product).sizes?.map((s: { id: string; name: string }) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Cantidad</label>
                  <input type="number" className="form-input" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} min="1" required />
                </div>
              </div>
            )}
            {itemType === 'supply' && (
              <div className="form-group">
                <label className="form-label">Cantidad</label>
                <input type="number" className="form-input" value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} min="1" required />
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Motivo</label>
                <select className="form-input" value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value as MovementReason })}>
                  {REASONS[form.type].map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notas</label>
                <input className="form-input" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Registrar Movimiento</button>
          </form>
        </div>
      )}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div className="form-group">
            <label className="form-label">Desde</label>
            <input type="date" className="form-input" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Hasta</label>
            <input type="date" className="form-input" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          </div>
          {(dateFrom || dateTo) && (
            <button className="btn" onClick={() => { setDateFrom(''); setDateTo('') }}>Limpiar</button>
          )}
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Item</th>
              <th>Cantidad</th>
              <th>Motivo</th>
              <th>Usuario</th>
            </tr>
          </thead>
          <tbody>
            {filteredMovements.map(m => (
              <tr key={m.id}>
                <td>{getDate(m.createdAt).toLocaleDateString()}</td>
                <td>
                  <span className={`badge ${m.type === 'entrada' ? 'badge-success' : 'badge-danger'}`}>
                    {m.type}
                  </span>
                </td>
                <td>{getItemName(m)}</td>
                <td>{m.quantity}</td>
                <td>{m.reason}</td>
                <td>{m.userName}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredMovements.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No hay movimientos</p>}
      </div>
    </div>
  )
}