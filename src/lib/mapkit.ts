import { load, type MapKit } from '@apple/mapkit-loader'

let loading: Promise<MapKit> | null = null

export function getMapKitToken(): string {
  return (import.meta.env.VITE_MAPKIT_TOKEN as string | undefined)?.trim() || ''
}

export async function loadMapKit(token: string): Promise<MapKit> {
  if (typeof window === 'undefined') {
    throw new Error('MapKit requires a browser')
  }

  if (window.mapkit?.Map) {
    return window.mapkit
  }

  if (loading) return loading

  loading = load({
    token,
    language: 'es-MX',
    libraries: ['map', 'annotations'],
  })
    .then((mk) => {
      if (!mk?.Map) {
        throw new Error('Apple Maps no inicializó correctamente')
      }
      return mk
    })
    .catch((err: unknown) => {
      loading = null
      throw err instanceof Error ? err : new Error('No se pudo cargar Apple Maps')
    })

  return loading
}

export type { MapKit }
