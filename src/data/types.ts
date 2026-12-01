export type Operation = 'venta' | 'renta'
export type PropertyType = 'casa' | 'departamento'

export interface Listing {
  id: string
  easybrokerId: string
  slug: string
  title: string
  price: number
  currency: string
  operation: Operation
  type: PropertyType
  bedrooms: number
  bathrooms: number
  area: number
  parking?: number
  neighborhood: string
  city: string
  lat: number
  lng: number
  description: string
  images: string[]
  featured?: boolean
  badge?: string
  sourceUrl?: string
  amenities?: string[]
  maintenance?: string
  halfBathrooms?: number
}

export interface TeamMember {
  name: string
  /** 10-digit Mexican number, digits only */
  phone: string
  bio: string
}

export interface Agent {
  name: string
  company: string
  bio: string
  location: string
  address: string
  memberSince: number
  logo: string
  teamPhoto: string
  pincaliUrl: string
  profecoContract: string
  email: string
  team: TeamMember[]
}
