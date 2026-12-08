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
import { agent, formatPrice, getListingBySlug } from '../data/listings'
import { CDN } from '../lib/media'

const SLUG = 'departamento-equipado-montes-de-ame'
const media = `${CDN}/montes-de-ame`

const photos = [
  'sala-cocina',
  'recamara-principal',
  'cocina-barra',
  'sala-terraza',
  'vestidor',
  'cocina',
  'recamara-secundaria',
  'bano-principal',
  'bano-regadera',
  'bano-lavabo',
  'bano-secundario',
  'pasillo',
].map((name) => `${media}/${name}.webp`)

const facts = [
  { label: 'Nivel', value: 'Primer piso' },
  { label: 'Construido', value: '2021' },
  { label: 'Orientación', value: 'Norte, exterior' },
  { label: 'Mantenimiento', value: '$700 MXN/mes' },
  { label: 'Mascotas', value: 'Se aceptan' },
  { label: 'Servicios', value: 'Agua JAPAY e internet' },
]

const spaces = [
  {
    image: 'recamara-principal',
    title: 'Recámara principal',
    body: 'Espacio para cama king size y escritorio, clóset vestidor, baño completo propio y aire acondicionado.',
  },
  {
    image: 'cocina-barra',
    title: 'Cocina equipada',
    body: 'Barra y contrabarra de granito San Gabriel, parrilla eléctrica y carpintería superior e inferior con buen almacenamiento.',
  },
  {
    image: 'sala-terraza',
    title: 'Sala-comedor y terraza',
    body: 'Techos altos, puertas de piso a techo que abren a la terraza y aire acondicionado en el área social.',
  },
  {
    image: 'recamara-secundaria',
    title: 'Recámara secundaria',
    body: 'Clóset amplio, aire acondicionado y espacio para cama queen size y escritorio. Ideal para visitas, home office o hijos.',
  },
]

const included = [
  '2 recámaras con aire acondicionado',
  '2 baños completos',
  'Clóset vestidor en recámara principal',
  'Terraza con puertas de piso a techo',
  'Cocina con granito San Gabriel',
  'Área de servicio con conexión para lavadora y lavavajillas',
  'Clóset de servicio',
  'Estacionamiento techado y asignado',
]

const payments = ['Recursos propios', 'Crédito bancario', 'INFONAVIT', 'FOVISSSTE']

export function MontesDeAme() {
  const listing = getListingBySlug(SLUG)

  useEffect(() => {
    const prev = document.title
    document.title = 'Departamento equipado en Montes de Amé | Casillas Bienes Raíces'
    return () => {
      document.title = prev
    }
  }, [])

  if (!listing) return null

  const price = formatPrice(listing)

  return (
    <article className="lp">
      <header className="lp-hero">
        <div className="lp-hero__shade" />
        <div className="container lp-hero__grid">
          <div className="lp-hero__content">
            <p className="eyebrow">En venta · Montes de Amé, Mérida</p>
            <h1 className="t-display lp-hero__title">
              Departamento equipado, listo para vivir en el norte de Mérida
            </h1>
            <p className="lp-hero__lede">
              Primer nivel con terraza, techos altos y estacionamiento techado. Mantenimiento de solo
              $700 al mes.
            </p>
            <div className="lp-hero__price">
              <strong>{price}</strong>
              <span>Acepta crédito bancario, INFONAVIT y FOVISSSTE</span>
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
            src={`${media}/cocina-barra.webp`}
            alt="Cocina con barra de granito y sala del departamento en Montes de Amé"
            fetchPriority="high"
          />
        </div>
      </header>

      <section className="container lp-stats" aria-label="Datos principales">
        <div>
          <IconBed size={22} />
          <strong>{listing.bedrooms}</strong>
          <span>Recámaras</span>
        </div>
        <div>
          <IconBath size={22} />
          <strong>{listing.bathrooms}</strong>
          <span>Baños completos</span>
        </div>
        <div>
          <IconArea size={22} />
          <strong>{listing.area}</strong>
          <span>m² construidos</span>
        </div>
        <div>
          <IconParking size={22} />
          <strong>{listing.parking}</strong>
          <span>Estac. techado</span>
        </div>
      </section>

      <section className="section lp-tour" id="recorrido">
        <div className="container lp-tour__grid">
          <FadeIn className="lp-tour__copy">
            <p className="eyebrow">Recorrido</p>
            <h2 className="t-heading">Recórrelo antes de visitarlo</h2>
            <p className="t-support">
              Un video real, sin filtros, de cada espacio: sala-comedor, cocina, las dos recámaras,
              los baños y la terraza.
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
              src={`${media}/lumea.mp4`}
              poster={`${media}/recorrido-poster.jpg`}
              controls
              playsInline
              preload="metadata"
            >
              Tu navegador no puede reproducir este video.
            </video>
          </FadeIn>
        </div>
      </section>

      <section className="section section--tight">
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
            <h2>Montes de Amé, Mérida</h2>
            <p>
              Zona residencial consolidada al norte de la ciudad, C.P. 97115. Te compartimos la
              ubicación exacta al agendar tu visita.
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
                <Link to={`/propiedades/${SLUG}`}>Ver ficha en el sitio</Link>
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
                      `Hola ${member.name}, me interesa el departamento en Montes de Amé.`,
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
            <ContactForm defaultListingSlug={SLUG} compact />
          </div>
        </div>
      </section>

      <div className="lp-bar">
        <div>
          <strong>{price}</strong>
          <span>2 rec · 2 baños · {listing.area} m²</span>
        </div>
        <a href="#agendar" className="btn btn--gold">
          Agendar
        </a>
      </div>
    </article>
  )
}
