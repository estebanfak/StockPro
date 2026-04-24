import { useState, useEffect } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { signOut } from '../hooks/useAuth'

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark)
}

export default function Layout() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved === 'false' ? false : true
  })

  useEffect(() => {
    localStorage.setItem('darkMode', String(darkMode))
    applyTheme(darkMode)
  }, [darkMode])

  useEffect(() => {
    applyTheme(darkMode)
  }, [])

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1>StockPro</h1>
          <button 
            onClick={() => setDarkMode(!darkMode)} 
            className="theme-toggle"
            title={darkMode ? 'Modo claro' : 'Modo oscuro'}
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
        <nav>
          <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
            Dashboard
          </NavLink>
          <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Productos
          </NavLink>
          <NavLink to="/inventory" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Inventario
          </NavLink>
          <NavLink to="/movements" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Movimientos
          </NavLink>
          <NavLink to="/supplies" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            Insumos
          </NavLink>
        </nav>
        <button onClick={signOut} className="btn" style={{ width: '100%', marginTop: 'auto' }}>
          Cerrar Sesión
        </button>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  )
}