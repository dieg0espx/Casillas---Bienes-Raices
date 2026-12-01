import { Link } from 'react-router-dom'
import { agent } from '../data/agent'

export function Nosotros() {
  return (
    <>
      <header className="page-header">
        <div className="container about-hero">
          <div>
            <h1>Conoce a Abril y Guillermo</h1>
            <div className="about-bios">
              {agent.team.map((member) => (
                <div key={member.name}>
                  <h2>{member.name}</h2>
                  <p>{member.bio}</p>
                </div>
              ))}
            </div>
          </div>
          <img
            src={agent.teamPhoto}
            alt="Abril y Guillermo, equipo de Casillas Bienes Raíces"
            className="about-hero__photo"
          />
        </div>
      </header>

      <section className="section section--tight">
        <div className="container">
          <div className="about-grid">
            <article>
              <h2>Asesoría cercana</h2>
              <p>
                Entendemos tu estilo de vida y presupuesto para proponerte opciones reales, no
                ruido.
              </p>
            </article>
            <article>
              <h2>Proceso claro</h2>
              <p>
                Visitas, documentación y negociación con transparencia. Contrato PROFECO{' '}
                {agent.profecoContract}.
              </p>
            </article>
            <article>
              <h2>Mérida, de cerca</h2>
              <p>
                Temozón Norte, Cholul, Montes de Amé, Conkal y Los Héroes: zonas que conocemos y
                recomendamos con criterio.
              </p>
            </article>
          </div>

          <div className="support-panel">
            <img src={agent.logo} alt="" className="support-panel__logo" />
            <div>
              <h2>{agent.name}</h2>
              <p>
                {agent.company} · {agent.address}
              </p>
            </div>
            <Link to="/contacto" className="btn btn--dark">
              Hablar ahora
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
