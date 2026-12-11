import { getAttribution } from './attribution'

export interface Lead {
  nombre: string
  email: string
  telefono?: string
  mensaje?: string
  propiedad?: string
  /** Where on the site the lead came from, shown on the HubSpot note */
  origen: string
}

const cookie = (name: string) =>
  document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))?.[1]

const newEventId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`

/** Sends a lead to HubSpot via /api/contact. Throws if it wasn't saved. */
export async function submitLead(lead: Lead) {
  // Same id on the browser Pixel event and the server (Conversions API) event,
  // so Meta counts the lead once
  const eventId = newEventId()

  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...lead,
      ...getAttribution(),
      pageUri: window.location.href,
      pageName: document.title,
      referrer: document.referrer || undefined,
      idioma: navigator.language,
      hutk: cookie('hubspotutk'),
      event_id: eventId,
      fbp: cookie('_fbp'),
      fbc: cookie('_fbc'),
    }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)

  // Meta Pixel `Lead`: the landing-page ad sets optimize for this event
  const w = window as unknown as {
    dataLayer?: unknown[]
    fbq?: (...args: unknown[]) => void
  }
  w.fbq?.('track', 'Lead', { content_name: lead.propiedad || lead.origen }, { eventID: eventId })

  // For GTM: same moment as a custom event
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event: 'lead_submitted', lead_origen: lead.origen, lead_propiedad: lead.propiedad ?? '' })
}
