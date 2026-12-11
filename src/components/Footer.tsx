import { Link } from 'react-router-dom'
import { agent, formatPhone, telHref } from '../data/agent'

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <div className="footer__brand">
            <img src={agent.logo} alt={agent.company} />
          </div>
          <p style={{ maxWidth: '28rem', fontSize: '0.95rem' }}>
            Asesoría inmobiliaria en Mérida, Yucatán. Profesionalismo, confianza y atención
            personalizada.
          </p>
        </div>

        <div>
          <h4>Explorar</h4>
          <Link to="/propiedades">Propiedades</Link>
          <Link to="/nosotros">Nosotros</Link>
          <Link to="/contacto">Contacto</Link>
        </div>

        <div>
          <h4>Contacto</h4>
          <p style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>{agent.address}</p>
          {agent.team.map((member) => (
            <a key={member.phone} href={telHref(member)}>
              {member.name} · {formatPhone(member)}
            </a>
          ))}
          <a href={`mailto:${agent.email}`}>{agent.email}</a>
          <a href={agent.pincaliUrl} target="_blank" rel="noreferrer">
            Perfil en Pincali
          </a>
        </div>
      </div>

      <div className="container footer__bottom">
        <span>
          © {new Date().getFullYear()} {agent.company}
        </span>
        <span>
          Contrato PROFECO {agent.profecoContract} ·{' '}
          <Link to="/aviso-de-privacidad">Aviso de privacidad</Link>
        </span>
      </div>
    </footer>
  )
}
