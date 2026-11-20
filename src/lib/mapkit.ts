declare global {
  interface Window {
    mapkit?: MapKitNamespace
    initMapKit?: (mapkit: MapKitNamespace) => void
  }
}

export type MapKitNamespace = {
  Map: new (
    container: string | HTMLElement,
    options?: Record<string, unknown>,
  ) => MapKitMap
  Coordinate: new (latitude: number, longitude: number) => MapKitCoordinate
  CoordinateSpan: new (latitudeDelta: number, longitudeDelta: number) => unknown
  CoordinateRegion: new (center: MapKitCoordinate, span: unknown) => unknown
  MarkerAnnotation: new (
    coordinate: MapKitCoordinate,
    options?: Record<string, unknown>,
  ) => MapKitAnnotation
  Padding: new (
    top?: number,
    right?: number,
    bottom?: number,
    left?: number,
  ) => unknown
  FeatureVisibility: { Hidden: string; Adaptive: string; Visible: string }
  loadedLibraries: string[]
}

export type MapKitCoordinate = { latitude: number; longitude: number }

export type MapKitAnnotation = {
  title?: string
  subtitle?: string
  color?: string
  glyphText?: string
  selected?: boolean
  data?: unknown
  addEventListener: (type: string, listener: (event: { target: MapKitAnnotation }) => void) => void
}

export type MapKitMap = {
  showItems: (items: MapKitAnnotation[], options?: Record<string, unknown>) => void
  removeAnnotations: (items: MapKitAnnotation[]) => void
  addAnnotation: (item: MapKitAnnotation) => void
  annotations: MapKitAnnotation[]
  selectedAnnotation: MapKitAnnotation | null
  destroy: () => void
  addEventListener: (type: string, listener: () => void) => void
}

let loading: Promise<MapKitNamespace> | null = null

export function getMapKitToken(): string {
  return (import.meta.env.VITE_MAPKIT_TOKEN as string | undefined)?.trim() || ''
}

export function loadMapKit(token: string): Promise<MapKitNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('MapKit requires a browser'))
  }
  if (window.mapkit?.Map) {
    return Promise.resolve(window.mapkit)
  }
  if (loading) return loading

  loading = new Promise((resolve, reject) => {
    window.initMapKit = (mapkit) => {
      delete window.initMapKit
      resolve(mapkit)
    }

    const script = document.createElement('script')
    script.src = 'https://cdn.apple-mapkit.com/mk/5.x.x/mapkit.js'
    script.async = true
    script.crossOrigin = 'anonymous'
    script.dataset.mapkit = 'true'
    script.dataset.libraries = 'map,annotations'
    script.dataset.callback = 'initMapKit'
    script.dataset.token = token
    script.onerror = () => {
      loading = null
      reject(new Error('No se pudo cargar Apple Maps'))
    }
    document.head.appendChild(script)
  })

  return loading
}
