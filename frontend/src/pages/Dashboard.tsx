import { useEffect, useState } from 'react'
import { collection, getDocs, query, orderBy, limit } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { Movement, getDate } from '../types'

export default function Dashboard() {
  const [stats, setStats] = useState({ products: 0, supplies: 0, movements: 0 })
  const [recentMovements, setRecentMovements] = useState<Movement[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const productsSnap = await getDocs(collection(db, 'products'))
        const suppliesSnap = await getDocs(collection(db, 'supplies'))
        const movementsSnap = await getDocs(query(collection(db, 'movements'), orderBy('createdAt', 'desc'), limit(5)))

        setStats({
          products: productsSnap.size,
          supplies: suppliesSnap.size,
          movements: movementsSnap.size,
        })

        setRecentMovements(movementsSnap.docs.map(d => ({ id: d.id, ...d.data() })) as Movement[])
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  if (loading) return <div>Cargando...</div>

  return (
    <div>
      <div className="header">
        <h2>Dashboard</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Productos</p>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.products}</p>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Total Insumos</p>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.supplies}</p>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Movimientos</p>
          <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{stats.movements}</p>
        </div>
      </div>
      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Últimos Movimientos</h3>
        {recentMovements.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No hay movimientos registrados</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Tipo</th>
                <th>Cantidad</th>
                <th>Usuario</th>
              </tr>
            </thead>
            <tbody>
              {recentMovements.map(m => (
                <tr key={m.id}>
                  <td>{getDate(m.createdAt).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge ${m.type === 'entrada' ? 'badge-success' : 'badge-danger'}`}>
                      {m.type}
                    </span>
                  </td>
                  <td>{m.quantity}</td>
                  <td>{m.userName}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}