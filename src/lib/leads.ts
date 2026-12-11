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

/** Sends a lead to HubSpot via /api/contact. Throws if it wasn't saved. */
export async function submitLead(lead: Lead) {
  const hutk = document.cookie.match(/(?:^|;\s*)hubspotutk=([^;]+)/)?.[1]
  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...lead,
      ...getAttribution(),
      pageUri: window.location.href,
      pageName: document.title,
      hutk,
    }),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)

  // Meta Pixel `Lead`: the landing-page ad sets optimize for this event
  const w = window as unknown as {
    dataLayer?: unknown[]
    fbq?: (...args: unknown[]) => void
  }
  w.fbq?.('track', 'Lead', { content_name: lead.propiedad || lead.origen })

  // For GTM: same moment as a custom event
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event: 'lead_submitted', lead_origen: lead.origen, lead_propiedad: lead.propiedad ?? '' })
}
