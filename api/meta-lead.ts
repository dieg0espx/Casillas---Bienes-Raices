// Vercel Function: Meta Lead Ads webhook → HubSpot + Telegram.
// Meta calls this URL every time someone submits one of the Page's instant forms (TZN / MDA).
// Meta only sends ids, so the lead's details come from one of two places:
//   - META_PAGE_TOKEN set: straight from Meta (every answer, campaign, ad set, ad, platform).
//     The contact is created/updated in HubSpot (Hot Lead) with a note holding all of it.
//   - otherwise: the HubSpot "Meta Ads" app syncs the lead into HubSpot; we wait for that
//     contact (up to ~2 min) and use every filled-in property it has.
// Then the whole lead is posted to the Telegram group. Meta gets its 200 right away; the work
// continues in the background (waitUntil).
//
//   GET  Meta's subscription handshake (hub.mode / hub.verify_token / hub.challenge)
//   POST The leadgen notification
//
// Env vars (Vercel → Project → Settings → Environment Variables):
//   TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID   Same as api/contact.ts
//   HUBSPOT_ACCESS_TOKEN / HUBSPOT_PORTAL_ID Same as api/contact.ts
//   META_PAGE_TOKEN    Optional. Page access token of "AG Casillas bienes raíces" with
//                      leads_retrieval, to read the lead from Meta directly
//   META_APP_SECRET    Optional. App secret of the webhook app; when set, requests without a
//                      valid X-Hub-Signature-256 are rejected
//   META_WEBHOOK_VERIFY_TOKEN  Optional. Overrides the handshake string below

import { createHmac, timingSafeEqual } from 'node:crypto'
import { waitUntil } from '@vercel/functions'

const META_GRAPH = 'https://graph.facebook.com/v23.0'
const PAGE_ID = '1391612454043679'
// Not a secret: only proves to Meta, once, that this URL belongs to whoever set up the webhook
const DEFAULT_VERIFY_TOKEN = 'agcasillas-leadgen-2026'

// Instant forms by id → label. Any other form is labelled MDA (with its id) unless
// META_PAGE_TOKEN is set, in which case the real form name is fetched.
const FORMS: Record<string, string> = {
  '1034812508964097': 'TZN · Temozón Norte (Formulario Visita)',
  '2471506690048212': 'MDA · Montes de Amé (Formulario Visita v2)',
  // Funnel form made by MarketingAI (Cold / Warm / Hot campaigns)
  '1531798858852098': 'Embudo · Visita gratis (Dic 2026)',
}
const FALLBACK_FORM = 'MDA · Montes de Amé (Formulario Visita v2)'

interface LeadgenValue {
  leadgen_id?: string
  form_id?: string
  page_id?: string
  ad_id?: string
  adgroup_id?: string
  created_time?: number
}

interface LeadDetails {
  fields: Record<string, string>
  formName?: string
  adName?: string
  adsetName?: string
  campaignName?: string
  platform?: string
  isOrganic?: boolean
  createdTime?: string
  isTest?: boolean
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const verifyToken = process.env.META_WEBHOOK_VERIFY_TOKEN || DEFAULT_VERIFY_TOKEN
  if (params.get('hub.mode') === 'subscribe' && params.get('hub.verify_token') === verifyToken) {
    return new Response(params.get('hub.challenge') ?? '', { status: 200 })
  }
  return new Response('Forbidden', { status: 403 })
}

function validSignature(raw: string, header: string | null, secret: string) {
  if (!header?.startsWith('sha256=')) return false
  const expected = Buffer.from(createHmac('sha256', secret).update(raw).digest('hex'))
  const got = Buffer.from(header.slice(7))
  return expected.length === got.length && timingSafeEqual(expected, got)
}

async function fetchLead(leadId: string, token: string): Promise<LeadDetails | undefined> {
  const url = new URL(`${META_GRAPH}/${leadId}`)
  url.searchParams.set(
    'fields',
    'field_data,created_time,ad_name,adset_name,campaign_name,form_id,platform,is_organic',
  )
  url.searchParams.set('access_token', token)
  const res = await fetch(url)
  if (!res.ok) {
    console.error('Meta lead fetch failed', res.status, await res.text())
    return undefined
  }
  const data = (await res.json()) as {
    field_data?: { name: string; values?: string[] }[]
    created_time?: string
    ad_name?: string
    adset_name?: string
    campaign_name?: string
    form_id?: string
    platform?: string
    is_organic?: boolean
  }
  const fields: Record<string, string> = {}
  for (const f of data.field_data ?? []) fields[f.name] = (f.values ?? []).join(', ')

  let formName: string | undefined
  if (data.form_id) {
    const formRes = await fetch(
      `${META_GRAPH}/${data.form_id}?fields=name&access_token=${encodeURIComponent(token)}`,
    )
    if (formRes.ok) formName = ((await formRes.json()) as { name?: string }).name
  }
  return {
    fields,
    formName,
    adName: data.ad_name,
    adsetName: data.adset_name,
    campaignName: data.campaign_name,
    platform: data.platform,
    isOrganic: data.is_organic,
    createdTime: data.created_time,
    // Leads from the Lead Ads Testing Tool have no ad
    isTest: !data.ad_name && !data.campaign_name,
  }
}

// Field keys vary with the form's language ("full_name" vs "nombre_completo")
const norm = (k: string) =>
  k
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
const NAME_KEYS = ['full_name', 'nombre_completo', 'nombre']
const FIRST_KEYS = ['first_name', 'nombre_de_pila']
const LAST_KEYS = ['last_name', 'apellido', 'apellidos']
const EMAIL_KEYS = ['email', 'correo_electronico', 'correo']
const PHONE_KEYS = ['phone_number', 'phone', 'numero_de_telefono', 'telefono']
const KNOWN = new Set([...NAME_KEYS, ...FIRST_KEYS, ...LAST_KEYS, ...EMAIL_KEYS, ...PHONE_KEYS])

const pick = (fields: Record<string, string>, keys: string[]) => {
  for (const [k, v] of Object.entries(fields)) if (keys.includes(norm(k)) && v.trim()) return v.trim()
  return ''
}

const LABELS: Record<string, string> = {
  city: 'Ciudad',
  ciudad: 'Ciudad',
  state: 'Estado',
  estado: 'Estado',
  zip_code: 'C.P.',
  codigo_postal: 'C.P.',
  job_title: 'Puesto',
  company_name: 'Empresa',
  // MarketingAI's qualifying question ("¿Cuándo te gustaría comprar?") uses this key
  qualify: '¿Cuándo te gustaría comprar?',
}
// Custom questions come through with the question itself as the key
const labelOf = (k: string) => {
  const l = LABELS[norm(k)]
  if (l) return l
  const text = k.replace(/_/g, ' ').trim()
  return text.replace(/^([¿¡]?)(\p{L})/u, (_, p: string, c: string) => p + c.toUpperCase())
}

const PLATFORMS: Record<string, string> = { fb: 'Facebook', ig: 'Instagram', msg: 'Messenger', wa: 'WhatsApp' }

const meridaTime = (iso?: string | number) => {
  const d = iso === undefined ? new Date() : typeof iso === 'number' ? new Date(iso * 1000) : new Date(iso)
  return d.toLocaleString('es-MX', { timeZone: 'America/Merida', dateStyle: 'medium', timeStyle: 'short' })
}

// ── HubSpot ────────────────────────────────────────────────────────────────────────────

const HUBSPOT = 'https://api.hubapi.com'
const STAGE_LABEL = 'hot lead'

interface HubContact {
  id: string
  properties: Record<string, string | null>
}

async function hs<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${HUBSPOT}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.HUBSPOT_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })
  if (!res.ok) throw new Error(`HubSpot ${path}: ${res.status} ${await res.text()}`)
  return res.json() as Promise<T>
}

// Shown first, in this order, when present
const MAIN_PROPS: Record<string, string> = {
  firstname: 'Nombre',
  lastname: 'Apellido',
  email: 'Email',
  phone: 'Teléfono',
  mobilephone: 'Celular',
  city: 'Ciudad',
  state: 'Estado',
  country: 'País',
  zip: 'C.P.',
  company: 'Empresa',
  jobtitle: 'Puesto',
  message: 'Mensaje',
  recent_conversion_event_name: 'Formulario',
  first_conversion_event_name: 'Primer formulario',
  hs_analytics_source: 'Fuente',
  hs_analytics_source_data_1: 'Fuente (detalle 1)',
  hs_analytics_source_data_2: 'Fuente (detalle 2)',
  hs_latest_source: 'Última fuente',
  hs_latest_source_data_1: 'Última fuente (detalle 1)',
  hs_latest_source_data_2: 'Última fuente (detalle 2)',
  utm_source: 'utm_source',
  utm_medium: 'utm_medium',
  utm_campaign: 'utm_campaign',
  utm_term: 'utm_term',
  utm_content: 'utm_content',
  lifecyclestage: 'Etapa',
  hs_lead_status: 'Estado del lead',
  createdate: 'Creado',
}
// Already in the header of the message, or HubSpot bookkeeping
const SKIP_PROPS = new Set([
  'firstname', 'lastname', 'email', 'phone', 'mobilephone', 'createdate', 'lastmodifieddate',
  'hs_object_id', 'lifecyclestage', 'hs_lead_status',
])

/** Custom properties of the portal (form answers mapped by the Meta sync land in these) */
async function customProps(): Promise<Record<string, string>> {
  try {
    const res = await hs<{ results: { name: string; label: string; hubspotDefined?: boolean; hidden?: boolean }[] }>(
      '/crm/v3/properties/contacts',
    )
    const out: Record<string, string> = {}
    for (const p of res.results) if (!p.hubspotDefined && !p.hidden) out[p.name] = p.label
    return out
  } catch (err) {
    console.error('HubSpot properties not readable', err)
    return {}
  }
}

async function readContact(id: string, labels: Record<string, string>): Promise<HubContact> {
  const res = await hs<{ results: HubContact[] }>('/crm/v3/objects/contacts/batch/read', {
    method: 'POST',
    body: JSON.stringify({ inputs: [{ id }], properties: Object.keys(labels) }),
  })
  return res.results[0] ?? { id, properties: {} }
}

async function hotLeadStage() {
  const pipeline = await hs<{ stages: { id: string; label: string }[] }>(
    '/crm/v3/pipelines/contacts/contacts-lifecycle-pipeline',
  )
  return pipeline.stages.find((st) => st.label.trim().toLowerCase() === STAGE_LABEL)?.id
}

async function findByEmail(email: string) {
  const res = await hs<{ results: HubContact[] }>('/crm/v3/objects/contacts/search', {
    method: 'POST',
    body: JSON.stringify({
      filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: email }] }],
      properties: ['lifecyclestage'],
      limit: 1,
    }),
  })
  return res.results[0]
}

/** Meta answers → HubSpot contact (Hot Lead) + a note with everything. Returns the contact id. */
async function saveToHubSpot(value: LeadgenValue, d: LeadDetails, formLabel: string) {
  const f = d.fields
  const email = pick(f, EMAIL_KEYS).toLowerCase()
  if (!email) return undefined
  const full = pick(f, NAME_KEYS)
  const parts = full.split(/\s+/)
  const firstname = pick(f, FIRST_KEYS) || parts[0] || ''
  const lastname = pick(f, LAST_KEYS) || parts.slice(1).join(' ')
  const phone = pick(f, PHONE_KEYS)

  const properties: Record<string, string> = { email }
  if (firstname) properties.firstname = firstname
  if (lastname) properties.lastname = lastname
  if (phone) properties.phone = phone

  // The HubSpot Meta app may create the same contact at the same moment: retry once on conflict
  let contactId: string | undefined
  for (let attempt = 0; attempt < 2 && !contactId; attempt++) {
    const existing = await findByEmail(email)
    if (!existing?.properties.lifecyclestage) {
      const stage = await hotLeadStage().catch(() => undefined)
      if (stage) properties.lifecyclestage = stage
    }
    try {
      contactId = existing
        ? (await hs<{ id: string }>(`/crm/v3/objects/contacts/${existing.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ properties }),
          })).id
        : (await hs<{ id: string }>('/crm/v3/objects/contacts', {
            method: 'POST',
            body: JSON.stringify({ properties }),
          })).id
    } catch (err) {
      if (attempt === 1 || !String(err).includes('409')) throw err
    }
  }
  if (!contactId) return undefined

  const platform = d.platform ? PLATFORMS[d.platform] ?? d.platform : ''
  const noteLines = [
    `Lead de formulario de Meta${d.isTest ? ' (prueba)' : ''}`,
    `Formulario: ${formLabel}`,
    '',
    ...Object.entries(f).map(([k, v]) => `${labelOf(k)}: ${v}`),
    '',
    `${d.isOrganic ? 'Orgánico' : 'Anuncio'}${platform ? ` en ${platform}` : ''}`,
    d.campaignName ? `Campaña: ${d.campaignName}` : '',
    d.adsetName ? `Conjunto: ${d.adsetName}` : '',
    d.adName ? `Anuncio: ${d.adName}` : '',
    `Fecha: ${meridaTime(d.createdTime ?? value.created_time)}`,
    value.leadgen_id ? `Lead ID (Meta): ${value.leadgen_id}` : '',
  ].filter((l, i, a) => l !== '' || (i > 0 && a[i - 1] !== ''))

  await hs('/crm/v3/objects/notes', {
    method: 'POST',
    body: JSON.stringify({
      properties: { hs_timestamp: new Date().toISOString(), hs_note_body: noteLines.join('\n') },
      associations: [
        { to: { id: contactId }, types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 202 }] },
      ],
    }),
  }).catch((err) => console.error('HubSpot note not saved', err))

  // Same ad fields the website leads carry, so both kinds of lead read the same in HubSpot
  const utms: Record<string, string> = {
    utm_source: d.platform === 'ig' ? 'instagram' : 'facebook',
    utm_medium: d.isOrganic ? 'organic_lead_form' : 'paid_lead_form',
  }
  if (d.campaignName) utms.utm_campaign = d.campaignName.slice(0, 250)
  if (d.adsetName) utms.utm_term = d.adsetName.slice(0, 250)
  if (d.adName) utms.utm_content = d.adName.slice(0, 250)
  await hs(`/crm/v3/objects/contacts/${contactId}`, {
    method: 'PATCH',
    body: JSON.stringify({ properties: utms }),
  }).catch((err) => console.error('UTM properties not saved', err))

  return contactId
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Without META_PAGE_TOKEN: wait for the HubSpot Meta app to sync this lead in */
async function waitForSyncedContact(value: LeadgenValue): Promise<string | undefined> {
  const since = ((value.created_time ?? Math.floor(Date.now() / 1000)) - 120) * 1000
  const body = JSON.stringify({
    filterGroups: [
      { filters: [{ propertyName: 'recent_conversion_date', operator: 'GTE', value: String(since) }] },
      {
        filters: [
          { propertyName: 'createdate', operator: 'GTE', value: String(since) },
          { propertyName: 'hs_analytics_source', operator: 'EQ', value: 'PAID_SOCIAL' },
        ],
      },
    ],
    sorts: [{ propertyName: 'createdate', direction: 'DESCENDING' }],
    properties: ['email'],
    limit: 1,
  })
  for (let i = 0; i < 11; i++) {
    await sleep(i === 0 ? 5_000 : 10_000)
    try {
      const res = await hs<{ results: HubContact[] }>('/crm/v3/objects/contacts/search', { method: 'POST', body })
      if (res.results[0]) return res.results[0].id
    } catch (err) {
      console.error('HubSpot search failed', err)
    }
  }
  return undefined
}

// ── Telegram ───────────────────────────────────────────────────────────────────────────

async function notifyTelegram(
  value: LeadgenValue,
  details: LeadDetails | undefined,
  contact: HubContact | undefined,
  labels: Record<string, string>,
) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId, HUBSPOT_PORTAL_ID: portalId } =
    process.env
  if (!token || !chatId) {
    console.error('Telegram not configured; Meta lead not announced', value.leadgen_id)
    return
  }
  const e = (v?: string | null) => escapeHtml(v?.trim() ?? '')
  const cp = contact?.properties ?? {}

  const formLabel =
    (value.form_id && FORMS[value.form_id]) ||
    details?.formName ||
    cp.recent_conversion_event_name ||
    `${FALLBACK_FORM} · form ${value.form_id ?? '?'}`

  const f = details?.fields ?? {}
  const name =
    pick(f, NAME_KEYS) ||
    [pick(f, FIRST_KEYS), pick(f, LAST_KEYS)].filter(Boolean).join(' ') ||
    [cp.firstname, cp.lastname].filter(Boolean).join(' ')
  const email = pick(f, EMAIL_KEYS) || cp.email || ''
  const phone = pick(f, PHONE_KEYS) || cp.phone || cp.mobilephone || ''
  const digits = phone.replace(/\D/g, '')
  const waNumber = digits.length === 10 ? `52${digits}` : digits

  const lines: string[] = [
    `🔥 <b>Nuevo Hot Lead · Formulario de Meta</b>${details?.isTest ? ' <i>(prueba)</i>' : ''}`,
    '',
    `👤 <b>${e(name) || 'Sin nombre'}</b>`,
    email ? `📧 ${e(email)}` : '',
    phone ? `📱 ${e(phone)}` : '',
    '',
    `🏠 ${e(formLabel)}`,
  ]

  if (details) {
    for (const [k, v] of Object.entries(f)) {
      if (KNOWN.has(norm(k)) || !v.trim()) continue
      lines.push(`❓ ${e(labelOf(k))}\n   → <b>${e(v)}</b>`)
    }
    lines.push(
      '',
      `📣 ${details.isOrganic ? 'Orgánico' : 'Anuncio'}${details.platform ? ` en ${e(PLATFORMS[details.platform] ?? details.platform)}` : ''}`,
      details.campaignName ? `• Campaña: ${e(details.campaignName)}` : '',
      details.adsetName ? `• Conjunto: ${e(details.adsetName)}` : '',
      details.adName ? `• Anuncio: ${e(details.adName)}` : '',
    )
  } else if (contact) {
    // Everything else HubSpot has on the contact: standard fields, then custom ones
    // (that's where the Meta app puts mapped form answers)
    const shown = new Set<string>()
    const extra: string[] = []
    for (const [k, label] of Object.entries(MAIN_PROPS)) {
      if (SKIP_PROPS.has(k) || !cp[k]?.trim()) continue
      shown.add(k)
      extra.push(`• ${e(label)}: ${e(cp[k])}`)
    }
    for (const [k, label] of Object.entries(labels)) {
      if (shown.has(k) || SKIP_PROPS.has(k) || MAIN_PROPS[k] || !cp[k]?.trim()) continue
      extra.push(`❓ ${e(label)}\n   → <b>${e(cp[k])}</b>`)
    }
    if (extra.length) lines.push('', ...extra)
    if (value.ad_id) lines.push(`• ID del anuncio: ${e(value.ad_id)}`)
  } else {
    if (value.ad_id) lines.push(`📣 Anuncio ${e(value.ad_id)}`)
    lines.push('', '<i>No se pudieron leer los datos todavía: revisa HubSpot → Anuncios → Leads.</i>')
  }

  lines.push('', `🕒 ${e(meridaTime(details?.createdTime ?? value.created_time))}`)

  const links: string[] = []
  if (portalId) {
    links.push(
      contact
        ? `<a href="https://app.hubspot.com/contacts/${portalId}/record/0-1/${contact.id}">Abrir en HubSpot</a>`
        : `<a href="https://app.hubspot.com/contacts/${portalId}/objects/0-1/views/all/list">Abrir HubSpot</a>`,
    )
  }
  if (waNumber) links.push(`<a href="https://wa.me/${waNumber}">WhatsApp</a>`, `<a href="tel:+${waNumber}">Llamar</a>`)
  if (email) links.push(`<a href="mailto:${email}">Email</a>`)

  const text = lines
    .filter((l, i, a) => l !== '' || (i > 0 && a[i - 1] !== ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: links.length ? `${text}\n\n${links.join(' · ')}` : text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  })
  if (!res.ok) throw new Error(`Telegram ${res.status} ${await res.text()}`)
}

// ── Webhook ────────────────────────────────────────────────────────────────────────────

async function processLead(value: LeadgenValue) {
  const pageToken = process.env.META_PAGE_TOKEN
  const details = pageToken ? await fetchLead(value.leadgen_id!, pageToken) : undefined
  const formLabel =
    (value.form_id && FORMS[value.form_id]) || details?.formName || `${FALLBACK_FORM} · form ${value.form_id ?? '?'}`

  let contact: HubContact | undefined
  let labels: Record<string, string> = {}
  if (process.env.HUBSPOT_ACCESS_TOKEN) {
    try {
      const contactId = details
        ? await saveToHubSpot(value, details, formLabel)
        : await waitForSyncedContact(value)
      if (contactId) {
        labels = { ...MAIN_PROPS, ...(await customProps()) }
        contact = await readContact(contactId, labels)
      }
    } catch (err) {
      console.error('Meta lead → HubSpot failed', value.leadgen_id, err)
    }
  }
  await notifyTelegram(value, details, contact, labels)
}

export async function POST(request: Request) {
  const raw = await request.text()

  const secret = process.env.META_APP_SECRET
  if (secret && !validSignature(raw, request.headers.get('x-hub-signature-256'), secret)) {
    return new Response('Invalid signature', { status: 401 })
  }

  let body: { object?: string; entry?: { id?: string; changes?: { field?: string; value?: LeadgenValue }[] }[] }
  try {
    body = JSON.parse(raw)
  } catch {
    return new Response('Bad request', { status: 400 })
  }
  if (body.object !== 'page') return new Response('OK')

  const leads: LeadgenValue[] = []
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value
      if (change.field !== 'leadgen' || !value?.leadgen_id) continue
      if ((value.page_id ?? entry.id) !== PAGE_ID) continue
      leads.push(value)
    }
  }

  // Answer Meta right away (it retries slow webhooks); finish HubSpot + Telegram in the background
  waitUntil(
    Promise.all(
      leads.map((value) =>
        processLead(value).catch((err) => console.error('Meta lead processing failed', value.leadgen_id, err)),
      ),
    ),
  )
  return new Response('OK')
}
