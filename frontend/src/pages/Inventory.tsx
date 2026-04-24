import { useEffect, useState } from 'react'
import { collection, getDocs, doc, updateDoc, addDoc, Timestamp, query, orderBy } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { Product, StockItem } from '../types'

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [stockItems, setStockItems] = useState<StockItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [quantity, setQuantity] = useState(0)
  const [adjustType, setAdjustType] = useState<'add' | 'set'>('add')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const productsSnap = await getDocs(collection(db, 'products'))
      const stockSnap = await getDocs(query(collection(db, 'stock'), orderBy('productId')))
      setProducts(productsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Product)))
      setStockItems(stockSnap.docs.map(d => ({ id: d.id, ...d.data() } as StockItem)))
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const getStock = (productId: string, colorId: string, sizeId: string) => {
    const item = stockItems.find(s => s.productId === productId && s.colorId === colorId && s.sizeId === sizeId)
    return item?.quantity || 0
  }

  const handleAdjustment = async () => {
    if (!selectedProduct || !selectedColor || !selectedSize) return
    try {
      const existing = stockItems.find(s => s.productId === selectedProduct && s.colorId === selectedColor && s.sizeId === selectedSize)
      const newQty = adjustType === 'add' ? (existing?.quantity || 0) + quantity : quantity

      if (existing) {
        await updateDoc(doc(db, 'stock', existing.id), { quantity: newQty, updatedAt: Timestamp.now() })
      } else {
        await addDoc(collection(db, 'stock'), {
          productId: selectedProduct,
          colorId: selectedColor,
          sizeId: selectedSize,
          quantity: newQty,
          updatedAt: Timestamp.now(),
        })
      }
      setQuantity(0)
      loadData()
    } catch (err) {
      console.error(err)
    }
  }

  const currentProduct = products.find(p => p.id === selectedProduct)

  if (loading) return <div>Cargando...</div>

  return (
    <div>
      <div className="header">
        <h2>Inventario</h2>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ marginBottom: '1rem' }}>Ajustar Stock</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Producto</label>
            <select className="form-input" value={selectedProduct} onChange={e => { setSelectedProduct(e.target.value); setSelectedColor(''); setSelectedSize('') }}>
              <option value="">Seleccionar...</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Color</label>
            <select className="form-input" value={selectedColor} onChange={e => setSelectedColor(e.target.value)} disabled={!currentProduct}>
              <option value="">Seleccionar...</option>
              {currentProduct?.colors.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Talle</label>
            <select className="form-input" value={selectedSize} onChange={e => setSelectedSize(e.target.value)} disabled={!currentProduct}>
              <option value="">Seleccionar...</option>
              {currentProduct?.sizes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Cantidad</label>
            <input type="number" className="form-input" value={quantity} onChange={e => setQuantity(Number(e.target.value))} min="0" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className={`btn ${adjustType === 'add' ? 'btn-primary' : ''}`} onClick={() => setAdjustType('add')}>Sumar</button>
          <button className={`btn ${adjustType === 'set' ? 'btn-primary' : ''}`} onClick={() => setAdjustType('set')}>Fijar</button>
          <button className="btn btn-primary" onClick={handleAdjustment} disabled={!selectedProduct || !selectedColor || !selectedSize}>Aplicar</button>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Color</th>
              <th>Talle</th>
              <th>Stock</th>
            </tr>
          </thead>
          <tbody>
            {products.flatMap(p => 
              p.colors.flatMap(c => 
                p.sizes.map(s => {
                  const qty = getStock(p.id, c.id, s.id)
                  return qty > 0 ? (
                    <tr key={`${p.id}-${c.id}-${s.id}`}>
                      <td>{p.name}</td>
                      <td>{c.name}</td>
                      <td>{s.name}</td>
                      <td>{qty}</td>
                    </tr>
                  ) : null
                })
              )
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}