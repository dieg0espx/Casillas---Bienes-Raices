import { Link } from 'react-router-dom'
import { FadeIn } from '../components/FadeIn'
import { Faq } from '../components/Faq'
import { HeroShowcase } from '../components/HeroShowcase'
import { MapExplore } from '../components/MapExplore'
import { Testimonials } from '../components/Testimonials'
import {
  IconCalendar,
  IconFile,
  IconHome,
  IconKey,
  IconShield,
  IconTrend,
} from '../components/Icons'
import { agent } from '../data/agent'
import { processSteps } from '../data/content'
import { listings } from '../data/listings'

const capabilities = [
  {
    icon: IconHome,
    title: 'Encuentra tu hogar',
    body: 'Opciones claras en Temozón Norte, Cholul, Montes de Amé, Conkal y Los Héroes.',
  },
  {
    icon: IconKey,
    title: 'Agenda visitas',
    body: 'Coordinamos recorridos sin prisa, con la información que necesitas en cada paso.',
  },
  {
    icon: IconFile,
    title: 'Proceso transparente',
    body: 'Documentación, negociación y cierre con acompañamiento cercano y profesional.',
  },
  {
    icon: IconTrend,
    title: 'Invierte con criterio',
    body: 'Oportunidades con plusvalía, renta garantizada o entrega inmediata cuando aplica.',
  },
]

export function Home() {
  return (
    <>
      <HeroShowcase />

      <MapExplore listings={listings} />

      <section className="section section--capabilities">
        <div className="container">
          <FadeIn>
            <div className="chapter chapter--left">
              <p className="eyebrow">Servicio</p>
              <h2 className="t-heading">Todo lo que necesitas, con calma</h2>
              <p className="t-support">
                Te acompañamos desde la primera conversación hasta el cierre.
              </p>
            </div>
          </FadeIn>
          <FadeIn delay={80}>
            <div className="capability-grid">
              {capabilities.map((c, i) => {
                const Icon = c.icon
                return (
                  <article key={c.title} className="capability">
                    <div className="capability__meta">
                      <span className="capability__index">0{i + 1}</span>
                      <div className="capability__icon" aria-hidden="true">
                        <Icon size={22} />
                      </div>
                    </div>
                    <h3>{c.title}</h3>
                    <p>{c.body}</p>
                  </article>
                )
              })}
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="section section--dark section--process">
        <div className="container">
          <div className="chapter">
            <p className="eyebrow">Proceso</p>
            <h2 className="t-heading">Así te acompañamos</h2>
            <p className="t-support">Un proceso simple, humano y con seguimiento.</p>
          </div>
          <ol className="process-rail">
            {processSteps.map((step, i) => (
              <li key={step.title} className="process-rail__item">
                <div className="process-rail__marker">
                  <span className="process-rail__num">{i + 1}</span>
                  {i < processSteps.length - 1 ? (
                    <span className="process-rail__line" aria-hidden="true" />
                  ) : null}
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--voices">
        <div className="container">
          <div className="chapter">
            <p className="eyebrow">Testimonios</p>
            <h2 className="t-heading">Lo que dicen quienes ya confiaron</h2>
            <p className="t-support">Historias reales de compra, renta e inversión.</p>
          </div>
          <Testimonials />
        </div>
      </section>

      <section className="section section--dark section--trust">
        <div className="container">
          <div className="trust-panel">
            <div className="trust-panel__copy">
              <p className="eyebrow">Respaldo</p>
              <h2 className="t-heading">Profesionalismo con contrato PROFECO</h2>
              <p>
                {agent.name} opera con intermediación registrada ({agent.profecoContract}). Tu
                patrimonio, en buenas manos.
              </p>
              <div className="trust-panel__pills">
                <span>
                  <IconShield size={16} /> PROFECO {agent.profecoContract}
                </span>
                <span>
                  <IconCalendar size={16} /> Miembro desde {agent.memberSince}
                </span>
                <span>
                  <IconHome size={16} /> Mérida, Yucatán
                </span>
              </div>
              <Link to="/contacto" className="btn btn--primary trust-panel__cta">
                Hablar con un agente
              </Link>
            </div>
            <div className="trust-panel__team">
              <img
                src={agent.teamPhoto}
                alt="Abril y Guillermo, equipo de Casillas Bienes Raíces"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="section section--dark section--faq">
        <div className="container faq-layout">
          <div className="faq-layout__intro">
            <p className="eyebrow">FAQ</p>
            <h2 className="t-heading">Tus preguntas, respondidas</h2>
            <p className="t-support">
              Lo esencial sobre visitas, zonas, financiamiento y acompañamiento.
            </p>
          </div>
          <Faq />
        </div>
      </section>
    </>
  )
}
