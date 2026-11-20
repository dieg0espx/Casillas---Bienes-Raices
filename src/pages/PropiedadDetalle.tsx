import { Link, useParams } from 'react-router-dom'
import { ContactForm } from '../components/ContactForm'
import { ImageGallery } from '../components/ImageGallery'
import {
  IconArea,
  IconBath,
  IconBed,
  IconBuilding,
  IconCamera,
  IconCheck,
  IconClock,
  IconHome,
  IconMapPin,
  IconParking,
  IconShield,
} from '../components/Icons'
import {
  formatOperation,
  formatPrice,
  formatType,
  getListingBySlug,
  listings,
} from '../data/listings'
import { ListingCard } from '../components/ListingCard'

function amenityIcon(name: string) {
  const n = name.toLowerCase()
  if (n.includes('estacion') || n.includes('garaje')) return IconParking
  if (n.includes('alberca') || n.includes('piscina') || n.includes('baño')) return IconBath
  if (n.includes('seguridad') || n.includes('vigilancia') || n.includes('portero'))
    return IconShield
  if (n.includes('roof') || n.includes('jardín') || n.includes('terraza') || n.includes('balcón'))
    return IconHome
  if (n.includes('elevador') || n.includes('edificio') || n.includes('privado'))
    return IconBuilding
  return IconCheck
}

export function PropiedadDetalle() {
  const { slug } = useParams()
  const listing = slug ? getListingBySlug(slug) : undefined

  if (!listing) {
    return (
      <div className="page-header">
        <div className="container empty-state">
          <h1>Propiedad no encontrada</h1>
          <p style={{ marginBottom: '1.5rem' }}>
            Es posible que el enlace haya cambiado o la propiedad ya no esté disponible.
          </p>
          <Link to="/propiedades" className="btn btn--gold">
            Volver a propiedades
          </Link>
        </div>
      </div>
    )
  }

  const related = listings.filter((l) => l.id !== listing.id).slice(0, 3)

  return (
    <article className="detail">
      <div className="container detail-top">
        <Link to="/propiedades" className="detail-back">
          ← Volver a propiedades
        </Link>
        <div className="detail-top__head">
          <div>
            <p className="detail__meta">
              <span className="detail__pill">{formatOperation(listing.operation)}</span>
              <span className="detail__pill">{formatType(listing.type)}</span>
              {listing.badge ? <span className="detail__pill detail__pill--gold">{listing.badge}</span> : null}
            </p>
            <h1 className="detail__title">{listing.title}</h1>
            <p className="detail__loc">
              <IconMapPin size={16} /> {listing.neighborhood}, {listing.city}
            </p>
          </div>
          <div className="detail-top__price">
            <strong>{formatPrice(listing)}</strong>
            <span>{listing.images.length} fotos</span>
          </div>
        </div>
      </div>

      <div className="container">
        <ImageGallery images={listing.images} alt={listing.title} />
      </div>

      <div className="container detail__layout">
        <div>
          <div className="detail-stats">
            <div>
              <IconBed size={22} />
              <strong>{listing.bedrooms}</strong>
              <span>Recámaras</span>
            </div>
            <div>
              <IconBath size={22} />
              <strong>{listing.bathrooms}</strong>
              <span>Baños</span>
            </div>
            <div>
              <IconArea size={22} />
              <strong>{listing.area}</strong>
              <span>m²</span>
            </div>
            <div>
              <IconParking size={22} />
              <strong>{listing.parking ?? '—'}</strong>
              <span>Estac.</span>
            </div>
            <div>
              <IconCamera size={22} />
              <strong>{listing.images.length}</strong>
              <span>Fotos</span>
            </div>
            <div>
              <IconClock size={22} />
              <strong>{listing.operation === 'renta' ? 'Renta' : 'Venta'}</strong>
              <span>Operación</span>
            </div>
          </div>

          <section className="detail-block">
            <h2>Descripción</h2>
            <div className="detail__desc">{listing.description}</div>
          </section>

          {listing.maintenance ? (
            <section className="detail-block detail-inline">
              <IconBuilding size={18} />
              <p>
                <strong>Mantenimiento:</strong> {listing.maintenance}
              </p>
            </section>
          ) : null}

          {listing.amenities && listing.amenities.length > 0 ? (
            <section className="detail-block">
              <h2>Amenidades y características</h2>
              <ul className="amenity-grid">
                {listing.amenities.map((item) => {
                  const Icon = amenityIcon(item)
                  return (
                    <li key={item}>
                      <Icon size={18} />
                      <span>{item}</span>
                    </li>
                  )
                })}
              </ul>
            </section>
          ) : null}

          <section className="detail-block detail-highlights">
            <h2>Por qué agendar esta visita</h2>
            <ul>
              <li>
                <IconCheck size={18} /> Ubicación en {listing.neighborhood}
              </li>
              <li>
                <IconCheck size={18} /> Ficha con {listing.images.length} fotografías reales
              </li>
              <li>
                <IconCheck size={18} /> Acompañamiento personalizado con Abril
              </li>
              <li>
                <IconShield size={18} /> Proceso con respaldo PROFECO
              </li>
            </ul>
          </section>
        </div>

        <aside className="detail__sidebar">
          <h3>Solicitar información</h3>
          <p>Te respondemos con detalles, disponibilidad y opciones de visita.</p>
          <ContactForm defaultListingSlug={listing.slug} compact />
          <div className="detail-sidebar__note">
            <IconMapPin size={16} />
            <span>
              {listing.neighborhood}, {listing.city}
            </span>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="section section--tight">
          <div className="container">
            <div className="section__head">
              <h2>También te puede interesar</h2>
              <p>Otras propiedades del inventario actual.</p>
            </div>
            <div className="listing-grid">
              {related.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </article>
  )
}
