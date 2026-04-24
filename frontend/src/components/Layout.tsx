import { useState, useEffect } from 'react'
import { Outlet, NavLink } from 'react-router-dom'
import { signOut } from '../hooks/useAuth'
import { IconDashboard, IconShirt, IconPackages, IconArrowsDownUp, IconMoodSad, IconMenu2, IconX, IconLogout } from '@tabler/icons-react'

const navItems = [
  { to: '/', icon: IconDashboard, label: 'Dashboard' },
  { to: '/products', icon: IconShirt, label: 'Productos' },
  { to: '/inventory', icon: IconPackages, label: 'Inventario' },
  { to: '/movements', icon: IconArrowsDownUp, label: 'Movimientos' },
  { to: '/supplies', icon: IconMoodSad, label: 'Insumos' },
]

function applyTheme(dark: boolean) {
  document.documentElement.classList.toggle('dark', dark)
}

export default function Layout() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved === 'false' ? false : true
  })
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem('darkMode', String(darkMode))
    applyTheme(darkMode)
  }, [darkMode])

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setScreenSize('mobile')
        setMobileMenuOpen(false)
        setSidebarOpen(true)
      } else if (window.innerWidth < 1024) {
        setScreenSize('tablet')
        setMobileMenuOpen(false)
        setSidebarOpen(false)
      } else {
        setScreenSize('desktop')
        setMobileMenuOpen(false)
        setSidebarOpen(true)
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const isMobile = screenSize === 'mobile'
  const isTablet = screenSize === 'tablet'

  // desktop: siempre muestra labels cuando sidebarOpen, toggle siempre visible
  // tablet: muestra labels solo cuando sidebarOpen, toggle solo cuando sidebarOpen
  // mobile: muestra labels solo cuando mobileMenuOpen
  const showLabels = isMobile ? mobileMenuOpen : sidebarOpen
  const showThemeToggle = true
  const showCollapseBtn = !isMobile

  return (
    <div className="app">
      {isMobile && (
        <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <IconX size={24} /> : <IconMenu2 size={24} />}
        </button>
      )}

      <aside className={`sidebar ${isMobile ? (mobileMenuOpen ? 'mobile-open' : 'mobile-closed') : (sidebarOpen ? 'open' : 'closed')}`}>
        <div className={`sidebar-header ${isMobile && mobileMenuOpen && 'mobile-open-title'}`}>
          {showLabels && <h1>StockPro</h1>}

          {showThemeToggle && (
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="theme-toggle"
              title={darkMode ? 'Modo claro' : 'Modo oscuro'}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>
          )}
        </div>

        {showCollapseBtn && (
          <button
            className="collapse-btn"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? 'Colapsar' : 'Expandir'}
          >
            <IconMenu2 size={20} />
          </button>
        )}

        <nav>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              title={!showLabels ? item.label : undefined}
            >
              <item.icon size={20} />
              {showLabels && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={signOut}
          className="btn logout-btn"
          title={!showLabels ? 'Cerrar Sesión' : undefined}
        >
          <IconLogout size={20} />
          {showLabels && <span>Cerrar Sesión</span>}
        </button>
      </aside>

      <main className={`main ${isMobile ? 'mobile' : ''}`}>
        <Outlet />
      </main>
    </div>
  )
}