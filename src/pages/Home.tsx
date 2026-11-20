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

      <section className="section section--soft">
        <div className="container">
          <FadeIn>
            <div className="chapter">
              <h2 className="t-heading">Todo lo que necesitas, con calma</h2>
              <p className="t-support">
                Te acompañamos desde la primera conversación hasta el cierre.
              </p>
            </div>
          </FadeIn>
          <FadeIn delay={80}>
            <div className="capability-grid">
              {capabilities.map((c) => {
                const Icon = c.icon
                return (
                  <div key={c.title} className="capability">
                    <div className="capability__icon" aria-hidden="true">
                      <Icon size={28} />
                    </div>
                    <div>
                      <h3>{c.title}</h3>
                      <p>{c.body}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="section section--dark">
        <div className="container">
          <div className="chapter">
            <h2 className="t-heading">Así te acompañamos</h2>
            <p className="t-support">Un proceso simple, humano y con seguimiento.</p>
          </div>
          <ol className="steps steps--dark">
            {processSteps.map((step, i) => (
              <li key={step.title} className="steps__item">
                <span className="steps__num">{i + 1}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="chapter">
            <h2 className="t-heading">Lo que dicen quienes ya confiaron</h2>
            <p className="t-support">Historias reales de compra, renta e inversión.</p>
          </div>
          <Testimonials />
        </div>
      </section>

      <section className="section section--dark">
        <div className="container trust-band trust-band--dark">
          <div>
            <p className="eyebrow">Respaldo</p>
            <h2 className="t-heading" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.4rem)' }}>
              Profesionalismo con contrato PROFECO
            </h2>
            <p>
              {agent.name} opera con intermediación registrada ({agent.profecoContract}). Tu
              patrimonio, en buenas manos.
            </p>
            <div className="trust-band__pills">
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
          </div>
          <img src={agent.logo} alt={agent.company} />
        </div>
      </section>

      <section className="section section--dark">
        <div className="container">
          <div className="chapter">
            <h2 className="t-heading">Tus preguntas, respondidas</h2>
          </div>
          <Faq />
        </div>
      </section>
    </>
  )
}
