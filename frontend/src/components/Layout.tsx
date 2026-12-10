import { NavLink, Outlet } from 'react-router-dom'
import './Layout.css'

export default function Layout() {
  return (
    <div className="layout">
      <a className="layout__skip" href="#main-content">
        Saltar al contenido
      </a>
      <header className="layout__header">
        <div className="layout__brand">
          <span className="layout__logo" aria-hidden="true">◎</span>
          <span className="layout__name">RhythmMentor</span>
        </div>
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
