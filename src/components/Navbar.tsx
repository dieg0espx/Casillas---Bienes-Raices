import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { agent } from '../data/agent'
import { IconClose, IconMenu } from './Icons'
import { CDN } from '../lib/media'

const links = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/propiedades', label: 'Propiedades' },
  { to: '/nosotros', label: 'Nosotros' },
  { to: '/contacto', label: 'Contacto' },
]

export function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className={`nav-float${open ? ' is-open' : ''}`}>
      <div className="nav-float__bar">
        <Link to="/" className="nav-float__brand" aria-label={agent.company}>
          <img src={`${CDN}/logo-nav.png`} alt="Casillas Bienes Raíces" className="nav-float__logo" />
        </Link>

        <nav className="nav-float__links" aria-label="Principal">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-float__link${isActive ? ' is-active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Link to="/contacto" className="btn btn--primary nav-float__cta">
          Hablar con un agente
        </Link>

        <button
          type="button"
          className="nav-float__toggle"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <IconClose size={22} /> : <IconMenu size={22} />}
        </button>
      </div>

      {open ? (
        <div className="nav-float__mobile">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => (isActive ? 'is-active' : undefined)}
            >
              {link.label}
            </NavLink>
          ))}
          <Link to="/contacto" className="btn btn--primary">
            Hablar con un agente
          </Link>
        </div>
      ) : null}
    </header>
  )
}
