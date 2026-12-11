// Keeps the ad click's UTM parameters for the whole visit, so a lead sent from any page
// (or after the visitor navigates around the SPA) still carries them to HubSpot.

export const UTM_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
] as const

export type Attribution = Partial<Record<(typeof UTM_KEYS)[number] | 'landing_page', string>>

const STORAGE_KEY = 'casillas_attribution'
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000

/** Call once on page load. A new ad click (any UTM or fbclid in the URL) replaces the stored one. */
export function captureAttribution() {
  const params = new URLSearchParams(window.location.search)
  const found: Attribution = {}
  for (const key of UTM_KEYS) {
    const value = params.get(key)?.trim()
    if (value) found[key] = value.slice(0, 250)
  }
  if (!Object.keys(found).length) return

  found.landing_page = window.location.origin + window.location.pathname
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ at: Date.now(), data: found }))
  } catch {
    // Private mode / storage disabled: the lead just goes without UTMs
  }
}

export function getAttribution(): Attribution {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const { at, data } = JSON.parse(raw) as { at: number; data: Attribution }
    if (Date.now() - at > MAX_AGE_MS) {
      localStorage.removeItem(STORAGE_KEY)
      return {}
    }
    return data
  } catch {
    return {}
  }
}
