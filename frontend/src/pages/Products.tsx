import { useEffect, useState } from 'react'
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc, Timestamp } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { Product, ProductType } from '../types'

const PRODUCT_TYPES: ProductType[] = ['remera', 'buzo', 'campera', 'pantalon', 'gorra', 'impresion', 'poster', 'llavero', 'otro']

export default function Products() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState({
    name: '',
    type: 'remera' as ProductType,
    description: '',
    costPrice: 0,
    sellPrice: 0,
    colors: '',
    sizes: '',
  })

  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    try {
      const snap = await getDocs(collection(db, 'products'))
      setProducts(snap.docs.map(d => ({ id: d.id, ...d.data() })) as Product[])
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
        description: form.description,
        costPrice: Number(form.costPrice),
        sellPrice: Number(form.sellPrice),
        colors: form.colors.split(',').map(c => ({ id: c.trim(), name: c.trim() })),
        sizes: form.sizes.split(',').map(s => ({ id: s.trim(), name: s.trim() })),
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      }

      if (editing) {
        await updateDoc(doc(db, 'products', editing.id), { ...data, updatedAt: Timestamp.now() })
      } else {
        await addDoc(collection(db, 'products'), data)
      }
      setShowForm(false)
      setEditing(null)
      setForm({ name: '', type: 'remera', description: '', costPrice: 0, sellPrice: 0, colors: '', sizes: '' })
      loadProducts()
    } catch (err) {
      console.error(err)
    }
  }

  const handleEdit = (product: Product) => {
    setEditing(product)
    setForm({
      name: product.name,
      type: product.type,
      description: product.description || '',
      costPrice: product.costPrice,
      sellPrice: product.sellPrice,
      colors: product.colors.map(c => c.name).join(', '),
      sizes: product.sizes.map(s => s.name).join(', '),
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('¿Eliminar producto?')) {
      await deleteDoc(doc(db, 'products', id))
      loadProducts()
    }
  }

  if (loading) return <div>Cargando...</div>

  return (
    <div>
      <div className="header">
        <h2>Productos</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : '+ Nuevo Producto'}
        </button>
      </div>

      {showForm && (
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Nombre</label>
                <input className="form-input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-input" value={form.type} onChange={e => setForm({ ...form, type: e.target.value as ProductType })}>
                  {PRODUCT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Descripción</label>
              <input className="form-input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Precio Costo</label>
                <input type="number" className="form-input" value={form.costPrice} onChange={e => setForm({ ...form, costPrice: Number(e.target.value) })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Precio Venta</label>
                <input type="number" className="form-input" value={form.sellPrice} onChange={e => setForm({ ...form, sellPrice: Number(e.target.value) })} required />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Colores (separados por coma)</label>
                <input className="form-input" value={form.colors} onChange={e => setForm({ ...form, colors: e.target.value })} placeholder="Negro, Blanco, Rojo" required />
              </div>
              <div className="form-group">
                <label className="form-label">Talles (separados por coma)</label>
                <input className="form-input" value={form.sizes} onChange={e => setForm({ ...form, sizes: e.target.value })} placeholder="S, M, L, XL" required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary">{editing ? 'Guardar Cambios' : 'Crear Producto'}</button>
          </form>
        </div>
      )}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Precio Costo</th>
              <th>Precio Venta</th>
              <th>Colores</th>
              <th>Talles</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td>{p.name}</td>
                <td>{p.type}</td>
                <td>${p.costPrice}</td>
                <td>${p.sellPrice}</td>
                <td>{p.colors.map(c => c.name).join(', ')}</td>
                <td>{p.sizes.map(s => s.name).join(', ')}</td>
                <td>
                  <button className="btn" onClick={() => handleEdit(p)}>Editar</button>
                  <button className="btn btn-danger" style={{ marginLeft: '0.5rem' }} onClick={() => handleDelete(p.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>No hay productos</p>}
      </div>
    </div>
  )
}