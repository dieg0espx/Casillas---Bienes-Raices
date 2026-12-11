import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ContactForm } from '../components/ContactForm'
import { FadeIn } from '../components/FadeIn'
import { ImageGallery } from '../components/ImageGallery'
import {
  IconArea,
  IconBath,
  IconBed,
  IconBuilding,
  IconCalendar,
  IconCheck,
  IconFile,
  IconHome,
  IconKey,
  IconMapPin,
  IconParking,
  IconPhone,
  IconShield,
} from '../components/Icons'
import { whatsappHref } from '../data/agent'
import { agent, getListingBySlug } from '../data/listings'
import { CDN } from '../lib/media'

const SLUG = 'departamento-temozon-norte-1-recamara'
// The 2-bedroom unit this page advertises: leads and the listing link use it, so HubSpot
// records the right property (SLUG above only supplies the shared photos and parking).
const LEAD_SLUG = 'departamentos-en-venta-en-temozon-norte-entrga-inmediata'
const media = `${CDN}/properties`
const tour = `${CDN}/temozon-norte`
const BEDROOMS = 2
const BATHROOMS = 2
const AREA = 104
const PRICE = 3890000

const photos = [
  'EB-XK3338_113041919_EB-XK3338',
  'EB-XK3338_113041918_EB-XK3338',
  'EB-XK3338_113041921_EB-XK3338',
  'EB-XK3338_113045239_EB-XK3338',
  'EB-XK3338_113045240_EB-XK3338',
  'EB-XK3338_113044688_EB-XK3338',
  'EB-XK3338_113044963_EB-XK3338',
  'EB-XK3338_113044690_EB-XK3338',
  'EB-XK3338_113044689_EB-XK3338',
  'EB-XK3338_113041917_EB-XK3338',
].map((name) => `${media}/${name}.webp`)

const facts = [
  { label: 'Mantenimiento', value: '$3,500 MXN/mes' },
  { label: 'Entrega', value: 'Inmediata' },
  { label: 'Ubicación', value: 'Frente a Las Fincas' },
  { label: 'Cocina', value: 'Equipada' },
  { label: 'Estacionamiento', value: 'Techado' },
  { label: 'Amenidades', value: 'Alberca, gimnasio y elevador' },
]

const spaces = [
  {
    image: 'EB-XK3338_113041918_EB-XK3338',
    title: 'Recámara',
    body: 'Cancelaría de piso a techo hacia el balcón y clóset.',
  },
  {
    image: 'EB-XK3338_113041919_EB-XK3338',
    title: 'Cocina equipada',
    body: 'Barra abierta al área social, con vista hacia el balcón.',
  },
  {
    image: 'EB-XK3338_113041921_EB-XK3338',
    title: 'Sala-comedor',
    body: 'Sala y comedor en un solo espacio, con salida al balcón.',
  },
  {
    image: 'EB-XK3338_113044688_EB-XK3338',
    title: 'Amenidades',
    body: 'Gimnasio, alberca, roof garden, elevador y estacionamiento techado.',
  },
]

const included = [
  '2 recámaras',
  '2 baños completos',
  'Balcón',
  'Clóset',
  'Cocina equipada',
  'Bodega',
  'Estacionamiento techado',
  'Elevador',
  'Alberca, gimnasio y roof garden',
]

const payments = ['Recursos propios', 'Crédito bancario']

export function TemozonNorte() {
  const listing = getListingBySlug(SLUG)

  useEffect(() => {
    const prev = document.title
    document.title = 'Departamento de 2 recámaras en Temozón Norte | Casillas Bienes Raíces'
    return () => {
      document.title = prev
    }
  }, [])

  if (!listing) return null

  const price = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(PRICE)

  return (
    <article className="lp">
      <header className="lp-hero">
        <div className="lp-hero__shade" />
        <div className="container lp-hero__grid">
          <div className="lp-hero__content">
            <p className="eyebrow">En venta · Temozón Norte, Mérida</p>
            <h1 className="t-display lp-hero__title">
              Departamento de 2 recámaras, listo para estrenar en el norte de Mérida
            </h1>
            <p className="lp-hero__lede">
              En Anura, frente a Las Fincas y a unos minutos de Plaza La Isla. {AREA} m², balcón y
              estacionamiento techado.
            </p>
            <div className="lp-hero__price">
              <strong>{price}</strong>
              <span>Entrega inmediata. Acepta crédito bancario</span>
            </div>
            <div className="cta-row">
              <a href="#agendar" className="btn btn--gold">
                <IconCalendar size={18} /> Agendar visita
              </a>
              <a href="#recorrido" className="btn btn--ghost lp-hero__ghost">
                Ver recorrido en video
              </a>
            </div>
          </div>
          <img
            className="lp-hero__media"
            src={`${media}/EB-XK3338_113041919_EB-XK3338.webp`}
            alt="Cocina con barra y sala del departamento en Temozón Norte"
            fetchPriority="high"
          />
        </div>
      </header>

      <section className="container lp-stats" aria-label="Datos principales">
        <div>
          <IconBed size={22} />
          <strong>{BEDROOMS}</strong>
          <span>Recámaras</span>
        </div>
        <div>
          <IconBath size={22} />
          <strong>{BATHROOMS}</strong>
          <span>Baños completos</span>
        </div>
        <div>
          <IconArea size={22} />
          <strong>{AREA}</strong>
          <span>m² construidos</span>
        </div>
        <div>
          <IconParking size={22} />
          <strong>{listing.parking}</strong>
          <span>{listing.parking === 1 ? 'Estac. techado' : 'Estac. techados'}</span>
        </div>
      </section>

      <section className="section lp-tour" id="recorrido">
        <div className="container lp-tour__grid">
          <FadeIn className="lp-tour__copy">
            <p className="eyebrow">Recorrido</p>
            <h2 className="t-heading">Recórrelo antes de visitarlo</h2>
            <p className="t-support">
              Fachada de Anura, patio, recámara, cocina con sala, roof garden y gimnasio, en Temozón
              Norte.
            </p>
            <ul className="lp-checks">
              {included.map((item) => (
                <li key={item}>
                  <IconCheck size={18} /> {item}
                </li>
              ))}
            </ul>
          </FadeIn>
          <FadeIn className="lp-tour__video" delay={120}>
            <video
              src={`${tour}/anura.mp4`}
              poster={`${tour}/recorrido-poster.jpg`}
              controls
              playsInline
              preload="metadata"
            >
              Tu navegador no puede reproducir este video.
            </video>
          </FadeIn>
        </div>
      </section>

      <section className="section section--tight" id="galeria">
        <div className="container">
          <div className="section__head section__head--row">
            <div>
              <p className="eyebrow">Galería</p>
              <h2>{photos.length} fotos reales del departamento</h2>
            </div>
            <p>Toca cualquier foto para verla completa.</p>
          </div>
          <ImageGallery images={photos} alt={listing.title} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="lp-section-head">
            <p className="eyebrow">Espacios</p>
            <h2 className="t-heading">Pensado para el día a día</h2>
          </div>
          <div className="lp-spaces">
            {spaces.map((space, i) => (
              <FadeIn key={space.title} className="lp-space" delay={(i % 2) * 100}>
                <img src={`${media}/${space.image}.webp`} alt={space.title} loading="lazy" />
                <div>
                  <h3>{space.title}</h3>
                  <p>{space.body}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container lp-details">
          <div>
            <p className="eyebrow">Ficha</p>
            <h2 className="lp-details__title">Lo que necesitas saber</h2>
            <dl className="lp-facts">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lp-pay">
            <IconKey size={22} />
            <h3>Formas de pago</h3>
            <ul>
              {payments.map((p) => (
                <li key={p}>
                  <IconCheck size={16} /> {p}
                </li>
              ))}
            </ul>
            <p>Te ayudamos a revisar tu precalificación y el trámite de crédito.</p>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container lp-location">
          <IconMapPin size={22} />
          <div>
            <h2>Temozón Norte, Mérida</h2>
            <p>
              Frente a Las Fincas y a unos minutos de Plaza La Isla. Te compartimos la ubicación exacta
              al agendar tu visita.
            </p>
          </div>
        </div>
      </section>

      <section className="section lp-cta" id="agendar">
        <div className="container lp-cta__grid">
          <div>
            <img
              src={agent.teamPhoto}
              alt="Abril y Guillermo, equipo de Casillas Bienes Raíces"
              className="lp-cta__team"
              loading="lazy"
            />
            <p className="eyebrow">Agenda tu visita</p>
            <h2 className="t-heading">Conócelo en persona</h2>
            <p className="t-support">
              Déjanos tus datos y te contactamos para coordinar un recorrido en el horario que te
              acomode.
            </p>
            <ul className="lp-promise">
              <li>
                <IconHome size={18} /> Recorrido sin compromiso con Abril y Guillermo
              </li>
              <li>
                <IconFile size={18} /> Te enviamos la ficha completa y documentación
              </li>
              <li>
                <IconShield size={18} /> Proceso con respaldo PROFECO
              </li>
              <li>
                <IconBuilding size={18} />{' '}
                <Link to={`/propiedades/${LEAD_SLUG}`}>Ver ficha en el sitio</Link>
              </li>
            </ul>
            <div className="lp-whatsapp">
              <p>¿Prefieres escribirnos directo?</p>
              <div className="cta-row">
                {agent.team.map((member) => (
                  <a
                    key={member.phone}
                    href={whatsappHref(
                      member,
                      `Hola ${member.name}, me interesa el departamento de 2 recámaras en Temozón Norte.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--ghost"
                  >
                    <IconPhone size={18} /> WhatsApp {member.name}
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="lp-cta__form">
            <div className="lp-cta__price">
              <span>Precio de venta</span>
              <strong>{price}</strong>
            </div>
            <ContactForm defaultListingSlug={LEAD_SLUG} compact />
          </div>
        </div>
      </section>

      <div className="lp-bar">
        <div>
          <strong>{price}</strong>
          <span>
            {BEDROOMS} rec · {BATHROOMS} baños · {AREA} m²
          </span>
        </div>
        <a href="#agendar" className="btn btn--gold">
          Agendar
        </a>
      </div>
    </article>
  )
}
