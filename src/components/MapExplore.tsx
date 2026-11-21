import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import type { AnnotationCalloutDelegate, Map, MarkerAnnotation } from '@apple/mapkit-loader'
import type { Listing } from '../data/types'
import { formatOperation, formatPrice } from '../data/listings'
import { getMapKitToken, loadMapKit } from '../lib/mapkit'
import { ListingCard } from './ListingCard'

interface MapExploreProps {
  listings: Listing[]
}

type ListingAnnotation = MarkerAnnotation & { data?: Listing }

function priceLabel(listing: Listing): string {
  const n = listing.price
  if (listing.operation === 'renta') {
    return `$${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}k`
  }
  if (n >= 1_000_000) {
    const m = n / 1_000_000
    return `$${m % 1 === 0 ? m.toFixed(0) : m.toFixed(2)}M`
  }
  return formatPrice(listing)
}

function buildCallout(listing: Listing) {
  const badge = listing.badge || `En ${formatOperation(listing.operation)}`
  const root = document.createElement('div')
  root.className = 'map-popup'

  root.innerHTML = `
    <a class="map-popup__media" href="/propiedades/${listing.slug}">
      <img src="${listing.images[0]}" alt="" />
    </a>
    <div class="map-popup__body">
      <div class="map-popup__top">
        <strong>${formatPrice(listing)}</strong>
        <span>${badge}</span>
      </div>
      <p class="map-popup__title"></p>
      <p class="map-popup__loc"></p>
      <p class="map-popup__specs">${listing.bedrooms} rec. · ${listing.bathrooms} baño${listing.bathrooms === 1 ? '' : 's'} · ${listing.area} m²</p>
      <a class="map-popup__cta" href="/propiedades/${listing.slug}">Ver detalle</a>
    </div>
  `

  const title = root.querySelector('.map-popup__title')
  const loc = root.querySelector('.map-popup__loc')
  if (title) title.textContent = listing.title
  if (loc) loc.textContent = `${listing.neighborhood}, ${listing.city}`
  return root
}

export function MapExplore({ listings }: MapExploreProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<Map | null>(null)
  const annotationsRef = useRef<MapStringAnnotation>(new globalThis.Map())
  const cardRefs = useRef<globalThis.Map<string, HTMLDivElement>>(new globalThis.Map())
  const [activeId, setActiveId] = useState<string | null>(null)
  const [mapError, setMapError] = useState<string | null>(null)
  const [mapReady, setMapReady] = useState(false)

  useEffect(() => {
    const token = getMapKitToken()
    if (!token) {
      setMapError('Falta el token de Apple Maps (VITE_MAPKIT_TOKEN).')
      return
    }
    if (!mapRef.current) return

    let cancelled = false

    loadMapKit(token)
      .then((mk) => {
        if (cancelled || !mapRef.current) return

        const map = new mk.Map(mapRef.current, {
          isZoomEnabled: true,
          isScrollEnabled: true,
          isRotationEnabled: false,
          showsMapTypeControl: false,
          showsCompass: mk.FeatureVisibility.Hidden,
          colorScheme: mk.ColorScheme.Dark,
        })

        mapInstance.current = map
        setMapReady(true)
        setMapError(null)
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setMapError(err.message || 'No se pudo cargar Apple Maps')
        }
      })

    return () => {
      cancelled = true
      mapInstance.current?.destroy()
      mapInstance.current = null
      annotationsRef.current.clear()
      setMapReady(false)
    }
  }, [])

  useEffect(() => {
    if (!mapReady || !mapInstance.current) return
    const map = mapInstance.current
    const token = getMapKitToken()
    if (!token) return

    let cancelled = false

    loadMapKit(token).then((mk) => {
      if (cancelled || !mapInstance.current) return

      const existing = Array.from(annotationsRef.current.values())
      if (existing.length) map.removeAnnotations(existing)
      annotationsRef.current.clear()

      const callout: AnnotationCalloutDelegate = {
        calloutElementForAnnotation: (annotation) => {
          const listing = (annotation as ListingAnnotation).data
          if (!listing) return document.createElement('div')
          return buildCallout(listing)
        },
        calloutAnchorOffsetForAnnotation: () => new DOMPoint(0, -8),
        calloutAppearanceAnimationForAnnotation: () =>
          '0.28s cubic-bezier(0.4, 0, 0, 1) 0s 1 normal both mapPopupIn',
      }

      const annotations = listings.map((listing) => {
        const coordinate = new mk.Coordinate(listing.lat, listing.lng)
        const annotation = new mk.MarkerAnnotation(coordinate, {
          title: priceLabel(listing),
          subtitle: listing.neighborhood,
          color: '#b8922a',
          glyphText: '•',
          callout,
        }) as ListingAnnotation
        annotation.data = listing
        annotation.addEventListener('select', () => setActiveId(listing.id))
        annotationsRef.current.set(listing.id, annotation)
        return annotation
      })

      if (annotations.length) {
        map.showItems(annotations, {
          animate: true,
          padding: new mk.Padding(56, 56, 56, 56),
        })
      }
    })

    return () => {
      cancelled = true
    }
  }, [listings, mapReady])

  useEffect(() => {
    annotationsRef.current.forEach((annotation, id) => {
      annotation.color = id === activeId ? '#222222' : '#b8922a'
      annotation.selected = id === activeId
    })
    if (activeId) {
      cardRefs.current.get(activeId)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
  }, [activeId])

  return (
    <section className="map-explore" aria-label="Propiedades en el mapa">
      <div className="map-explore__shell container">
        <div className="map-explore__list">
          <div className="map-explore__list-head">
            <h2>Propiedades cerca de ti</h2>
            <p>
              {listings.length} opciones en Mérida y alrededores — elige una para verla en el mapa.
            </p>
          </div>

          <div className="map-explore__cards">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className={`map-explore__card${listing.id === activeId ? ' is-active' : ''}`}
                ref={(el) => {
                  if (el) cardRefs.current.set(listing.id, el)
                  else cardRefs.current.delete(listing.id)
                }}
                onMouseEnter={() => setActiveId(listing.id)}
                onFocusCapture={() => setActiveId(listing.id)}
              >
                <ListingCard listing={listing} />
              </div>
            ))}
          </div>

          <div className="map-explore__list-foot">
            <Link to="/propiedades" className="btn btn--outline">
              Ver todas
            </Link>
          </div>
        </div>

        <div className="map-explore__map-wrap">
          <div ref={mapRef} className="map-explore__map" role="presentation" />
          {mapError ? (
            <div className="map-explore__fallback">
              <strong>Apple Maps</strong>
              <p>{mapError}</p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

type MapStringAnnotation = globalThis.Map<string, ListingAnnotation>
