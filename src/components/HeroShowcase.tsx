import { Link } from 'react-router-dom'

export function HeroShowcase() {
  return (
    <section className="hero-x" aria-label="Inicio">
      <div className="hero-x__media" aria-hidden="true">
        <img src="/hero/villa-dusk.jpg" alt="" className="hero-x__slide is-active" />
        <div className="hero-x__veil" />
        <div className="hero-x__grain" />
      </div>

      <div className="hero-x__layout container">
        <div className="hero-x__content">
          <p className="hero-x__eyebrow">Inicio · Casillas Bienes Raíces · Mérida</p>
          <h1 className="hero-x__title">
            Encuentra tu próximo
            <span> hogar en Yucatán</span>
          </h1>
          <p className="hero-x__lead">
            Residencias con carácter en Mérida. Habla con el equipo y te guiamos en minutos.
          </p>
          <div className="hero-x__actions">
            <Link to="/propiedades" className="btn btn--primary">
              Ver propiedades
            </Link>
            <Link to="/contacto" className="btn hero-x__ghost">
              Hablar con un agente
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
