import { ContactForm } from '../components/ContactForm'
import { Faq } from '../components/Faq'
import {
  IconCalendar,
  IconChat,
  IconClock,
  IconMail,
  IconMapPin,
  IconPhone,
  IconShield,
} from '../components/Icons'
import { agent, formatPhone, whatsappHref } from '../data/agent'

interface Channel {
  icon: typeof IconMail
  title: string
  body: string
  href?: string
}

const channels: Channel[] = [
  ...agent.team.map((member) => ({
    icon: IconPhone,
    title: `WhatsApp · ${member.name}`,
    body: formatPhone(member),
    href: whatsappHref(member),
  })),
  {
    icon: IconMail,
    title: 'Correo',
    body: agent.email,
    href: `mailto:${agent.email}`,
  },
  {
    icon: IconMapPin,
    title: 'Dirección',
    body: agent.address,
  },
  {
    icon: IconChat,
    title: 'Inventario en línea',
    body: 'Perfil verificado en Pincali',
    href: agent.pincaliUrl,
  },
  {
    icon: IconShield,
    title: 'Respaldo',
    body: `Contrato PROFECO ${agent.profecoContract}`,
  },
]

export function Contacto() {
  return (
    <>
      <header className="page-header">
        <div className="container">
          <h1>Hablemos de tu próximo paso</h1>
          <p>
            Cuéntanos qué buscas — venta, renta o inversión — y te respondemos con opciones
            concretas en Mérida.
          </p>
        </div>
      </header>

      <section className="section section--tight">
        <div className="container contact-layout">
          <div>
            <div className="contact-cards">
              {channels.map((c) => {
                const Icon = c.icon
                const inner = (
                  <>
                    <span className="contact-cards__icon">
                      <Icon size={20} />
                    </span>
                    <span>
                      <strong>{c.title}</strong>
                      <span>{c.body}</span>
                    </span>
                  </>
                )
                return c.href ? (
                  <a
                    key={c.title}
                    className="contact-cards__item"
                    href={c.href}
                    target={c.href.startsWith('http') ? '_blank' : undefined}
                    rel={c.href.startsWith('http') ? 'noreferrer' : undefined}
                  >
                    {inner}
                  </a>
                ) : (
                  <div key={c.title} className="contact-cards__item">
                    {inner}
                  </div>
                )
              })}
            </div>

            <div className="contact-promise">
              <h2>Qué puedes esperar</h2>
              <ul>
                <li>
                  <IconClock size={18} /> Respuesta clara sobre disponibilidad
                </li>
                <li>
                  <IconCalendar size={18} /> Apoyo para agendar visitas
                </li>
                <li>
                  <IconShield size={18} /> Acompañamiento con proceso formal
                </li>
              </ul>
            </div>
          </div>

          <div className="detail__sidebar" style={{ position: 'static' }}>
            <h3>Envíanos un mensaje</h3>
            <p>Completa el formulario y te contactamos con siguientes pasos.</p>
            <ContactForm />
          </div>
        </div>
      </section>

      <section className="section--soft">
        <div className="container">
          <div className="chapter">
            <h2 className="t-heading">Preguntas frecuentes</h2>
          </div>
          <Faq limit={6} />
        </div>
      </section>
    </>
  )
}
