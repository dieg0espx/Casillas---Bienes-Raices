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

  // For GTM: trigger the Meta Pixel `Lead` event on this custom event
  const w = window as unknown as { dataLayer?: unknown[] }
  w.dataLayer = w.dataLayer || []
  w.dataLayer.push({ event: 'lead_submitted', lead_origen: lead.origen, lead_propiedad: lead.propiedad ?? '' })
}
