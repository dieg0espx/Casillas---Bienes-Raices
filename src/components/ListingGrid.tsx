import type { Listing } from '../data/types'
import { ListingCard } from './ListingCard'

interface ListingGridProps {
  listings: Listing[]
}

export function ListingGrid({ listings }: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <div className="empty-state">
        <p>No hay propiedades con estos filtros por ahora.</p>
      </div>
    )
  }

  return (
    <div className="listing-grid">
      {listings.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  )
}
