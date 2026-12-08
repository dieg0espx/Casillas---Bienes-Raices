import { load, type MapKit } from '@apple/mapkit-loader'

let loading: Promise<MapKit> | null = null

const TOKEN_BY_HOST: Record<string, string | undefined> = {
  'agcasillasbienesraices.com': import.meta.env.VITE_MAPKIT_TOKEN,
  'www.agcasillasbienesraices.com': import.meta.env.VITE_MAPKIT_TOKEN_WWW,
}

export function getMapKitToken(): string {
  const host = typeof window === 'undefined' ? '' : window.location.hostname
  return (TOKEN_BY_HOST[host] ?? '').trim()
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
