import { NavLink, Outlet } from 'react-router-dom'
import './Layout.css'

/** Logo «Pulso» — anillos concéntricos con punto ámbar (propuesta 2). */
function LogoPulso({ size = 28, className = '' }: { size?: number; className?: string }) {
  const r1 = size * 0.5    // radio exterior
  const r2 = size * 0.35   // anillo medio
  const r3 = size * 0.18   // anillo interior
  const dot = size * 0.08  // punto ámbar central
  const cx = size / 2
  const cy = size / 2
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      aria-hidden="true"
      focusable="false"
    >
      {/* Anillo exterior */}
      <circle cx={cx} cy={cy} r={r1 - 1.5} fill="none" stroke="#80c3b8" strokeWidth="1.5" opacity="0.45" />
      {/* Anillo medio */}
      <circle cx={cx} cy={cy} r={r2 - 1} fill="none" stroke="#80c3b8" strokeWidth="1.5" opacity="0.7" />
      {/* Anillo interior */}
      <circle cx={cx} cy={cy} r={r3} fill="none" stroke="#80c3b8" strokeWidth="1.5" />
      {/* Punto ámbar */}
      <circle cx={cx} cy={cy} r={dot} fill="#d4a832" />
    </svg>
  )
}

export default function Layout() {
  return (
    <div className="layout">
      <a className="layout__skip" href="#main-content">
        Saltar al contenido
      </a>
      <header className="layout__header">
        <NavLink
          to="/practica"
          className="layout__brand"
          aria-label="RhythmMentor — ir a Mi práctica"
        >
          <LogoPulso size={28} className="layout__logo-svg" />
          <span className="layout__name">
            <span className="layout__name-rhythm">Rhythm</span><span className="layout__name-mentor">Mentor</span>
          </span>
        </NavLink>
        <nav className="layout__nav" aria-label="Navegación principal">
          <NavLink to="/practica" className={({ isActive }) => isActive ? 'nav-link nav-link--active' : 'nav-link'}>
            Mi práctica
          </NavLink>
          <NavLink to="/sesiones" className={({ isActive }) => isActive ? 'nav-link nav-link--active' : 'nav-link'}>
            Mis sesiones
          </NavLink>
          <NavLink to="/progreso" className={({ isActive }) => isActive ? 'nav-link nav-link--active' : 'nav-link'}>
            Progreso
          </NavLink>
        </nav>
      </header>
      <main className="layout__main" id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
