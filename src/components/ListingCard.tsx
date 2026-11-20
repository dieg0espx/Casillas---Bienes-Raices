import { Link } from 'react-router-dom'
import type { Listing } from '../data/types'
import { formatOperation, formatPrice } from '../data/listings'
import { IconArea, IconBath, IconBed } from './Icons'

interface ListingCardProps {
  listing: Listing
}

export function ListingCard({ listing }: ListingCardProps) {
  return (
    <Link to={`/propiedades/${listing.slug}`} className="listing-card">
      <div className="listing-card__media">
        <img
          src={listing.images[0]}
          alt={listing.title}
          loading="lazy"
          width={800}
          height={600}
        />
        <span className="listing-card__badge">
          {listing.badge || `En ${formatOperation(listing.operation)}`}
        </span>
      </div>
      <div className="listing-card__body">
        <div className="listing-card__price">{formatPrice(listing)}</div>
        <h3 className="listing-card__title">{listing.title}</h3>
        <p className="listing-card__location">
          {listing.neighborhood}, {listing.city}
        </p>
        <div className="listing-card__specs">
          <span>
            <IconBed />
            {listing.bedrooms} rec.
          </span>
          <span>
            <IconBath />
            {listing.bathrooms} baño{listing.bathrooms === 1 ? '' : 's'}
          </span>
          <span>
            <IconArea />
            {listing.area} m²
          </span>
        </div>
      </div>
    </Link>
  )
}
