// Vercel Function: receives the website contact form and pushes it into HubSpot.
//   1. Submits to the HubSpot form (if HUBSPOT_PORTAL_ID + HUBSPOT_FORM_ID are set)
//   2. Creates/updates the contact by email and puts it in the "Hot Lead" lifecycle stage
//   3. Adds a note on the contact with the source (form/chat), property, message and UTMs
//   3b. Writes the UTMs to custom contact properties (utm_source … utm_content, fbclid,
//       landing_page). Create them in HubSpot first; if they're missing this step is skipped
//       and logged, the lead is never lost over it.
//   4. Posts the lead to a Telegram group (if TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID are set)
//   5. Sends the Lead to Meta's Conversions API (if META_CAPI_TOKEN is set), with the same
//      event_id as the browser Pixel event so Meta deduplicates them
//
// Env vars (Vercel → Project → Settings → Environment Variables):
//   HUBSPOT_ACCESS_TOKEN  Private app token (pat-...). Scopes: crm.objects.contacts.read,
//                         crm.objects.contacts.write
//   HUBSPOT_PORTAL_ID     Optional. Account ID, for the form submission
//   HUBSPOT_FORM_ID       Optional. Form GUID, for the form submission
//   TELEGRAM_BOT_TOKEN    Optional. Bot token from @BotFather
//   TELEGRAM_CHAT_ID      Optional. Group chat id (negative number)
//   META_CAPI_TOKEN       Optional. Conversions API access token, generated in Events Manager
//                         → AG Casillas Pixel → Settings → Conversions API
//   META_PIXEL_ID         Optional. Defaults to the AG Casillas Pixel
//   META_TEST_EVENT_CODE  Optional. Events Manager → Test events code, only while testing

import { createHash } from 'node:crypto'

const API = 'https://api.hubapi.com'
const META_GRAPH = 'https://graph.facebook.com/v23.0'
const DEFAULT_PIXEL_ID = '1530542602519037'
const STAGE_LABEL = 'hot lead'

interface Payload {
  nombre?: string
  email?: string
  telefono?: string
  mensaje?: string
  propiedad?: string
  origen?: string
  pageUri?: string
  pageName?: string
  hutk?: string
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_term?: string
  utm_content?: string
  fbclid?: string
  landing_page?: string
  event_id?: string
  fbp?: string
  fbc?: string
}

const UTM_FIELDS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'landing_page',
] as const

function utmsOf(body: Payload) {
  const out: Record<string, string> = {}
  for (const key of UTM_FIELDS) {
    const value = body[key]
    if (typeof value === 'string' && value.trim()) out[key] = value.trim().slice(0, 250)
  }
  return out
}

interface Pipeline {
  stages: { id: string; label: string }[]
}

class HubSpotError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

async function hs<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.HUBSPOT_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })
  if (!res.ok) throw new HubSpotError(res.status, `${path}: ${res.status} ${await res.text()}`)
  return res.json() as Promise<T>
}

function splitName(full: string) {
  const parts = full.trim().split(/\s+/)
  return { firstname: parts[0] ?? '', lastname: parts.slice(1).join(' ') }
}

// "Hot Lead" is a renamed lifecycle stage, so look it up by label instead of hardcoding the id
async function findHotLeadStage(): Promise<string> {
  const pipeline = await hs<Pipeline>('/crm/v3/pipelines/contacts/contacts-lifecycle-pipeline')
  const stage = pipeline.stages.find((s) => s.label.trim().toLowerCase() === STAGE_LABEL)
  if (!stage) throw new Error('No lifecycle stage labeled "Hot Lead" found')
  return stage.id
}

async function findContact(email: string) {
  const res = await hs<{ results: { id: string; properties: { lifecyclestage: string | null } }[] }>(
    '/crm/v3/objects/contacts/search',
    {
      method: 'POST',
      body: JSON.stringify({
        filterGroups: [{ filters: [{ propertyName: 'email', operator: 'EQ', value: email }] }],
        properties: ['lifecyclestage'],
        limit: 1,
      }),
    },
  )
  return res.results[0]
}

async function submitForm(body: Payload, firstname: string, lastname: string) {
  const { HUBSPOT_PORTAL_ID: portalId, HUBSPOT_FORM_ID: formId } = process.env
  if (!portalId || !formId) return

  const fields = [
    { name: 'email', value: body.email },
    { name: 'firstname', value: firstname },
    { name: 'lastname', value: lastname },
    { name: 'phone', value: body.telefono },
    { name: 'message', value: body.mensaje },
  ].filter((f) => f.value)

  const res = await fetch(
    `https://api.hsforms.com/submissions/v3/integration/submit/${portalId}/${formId}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fields,
        context: { hutk: body.hutk || undefined, pageUri: body.pageUri, pageName: body.pageName },
      }),
    },
  )
  // Not fatal: the CRM records below are what feed the pipeline
  if (!res.ok) console.error('HubSpot form submission failed', res.status, await res.text())
}

const escapeHtml = (v: string) =>
  v.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

// contactId is undefined when HubSpot failed, so the lead still reaches the group
async function notifyTelegram(body: Payload, email: string, contactId?: string) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId, HUBSPOT_PORTAL_ID: portalId } =
    process.env
  if (!token || !chatId) return

  const phone = body.telefono?.trim()
  const digits = phone?.replace(/\D/g, '') ?? ''
  // Local 10-digit numbers are Mexican; prefix the country code for WhatsApp
  const waNumber = digits.length === 10 ? `52${digits}` : digits

  const lines = [
    '🔥 <b>Nuevo Hot Lead</b>',
    contactId ? '' : '⚠️ <i>No se guardó en HubSpot, captúralo manualmente</i>\n',
    `<b>${escapeHtml(body.nombre?.trim() ?? '')}</b>`,
    `📧 ${escapeHtml(email)}`,
    phone ? `📱 ${escapeHtml(phone)}` : '',
    `📍 ${escapeHtml(body.origen?.trim() || 'Sitio web')}`,
    body.propiedad?.trim() ? `🏠 ${escapeHtml(body.propiedad.trim())}` : '',
    body.utm_source || body.utm_campaign
      ? `📊 ${escapeHtml([body.utm_source, body.utm_campaign, body.utm_term, body.utm_content].filter(Boolean).join(' · '))}`
      : '',
    body.mensaje?.trim() ? `\n💬 ${escapeHtml(body.mensaje.trim())}` : '',
  ].filter(Boolean)

  const links = [
    portalId && contactId
      ? `<a href="https://app.hubspot.com/contacts/${portalId}/record/0-1/${contactId}">Abrir en HubSpot</a>`
      : '',
    waNumber ? `<a href="https://wa.me/${waNumber}">WhatsApp</a>` : '',
  ].filter(Boolean)
  if (links.length) lines.push('', links.join(' · '))

  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join('\n'),
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }),
  })
  if (!res.ok) throw new Error(`Telegram ${res.status} ${await res.text()}`)
}

const sha256 = (v: string) => createHash('sha256').update(v).digest('hex')

/** Meta wants phones with country code and digits only; local 10-digit numbers are Mexican */
function normalizePhone(phone?: string) {
  const digits = phone?.replace(/\D/g, '') ?? ''
  if (!digits) return undefined
  return digits.length === 10 ? `52${digits}` : digits
}

// Server-side copy of the browser Pixel `Lead` (Conversions API). Reaches Meta even when the
// visitor's browser blocks the Pixel; the shared event_id lets Meta drop the duplicate.
async function sendMetaLead(
  body: Payload,
  email: string,
  firstname: string,
  lastname: string,
  request: Request,
) {
  const token = process.env.META_CAPI_TOKEN
  if (!token) return
  const pixelId = process.env.META_PIXEL_ID || DEFAULT_PIXEL_ID

  // _fbc cookie if the Pixel set one, otherwise build it from the stored ad click id
  const fbc =
    body.fbc || (body.fbclid ? `fb.1.${Date.now()}.${body.fbclid.trim()}` : undefined)
  const phone = normalizePhone(body.telefono)
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()

  const userData: Record<string, unknown> = {
    em: [sha256(email)],
    client_user_agent: request.headers.get('user-agent') ?? undefined,
    client_ip_address: ip || undefined,
    fbp: body.fbp || undefined,
    fbc,
  }
  if (phone) userData.ph = [sha256(phone)]
  if (firstname) userData.fn = [sha256(firstname.trim().toLowerCase())]
  if (lastname) userData.ln = [sha256(lastname.trim().toLowerCase())]

  const event = {
    event_name: 'Lead',
    event_time: Math.floor(Date.now() / 1000),
    event_id: body.event_id || undefined,
    action_source: 'website',
    event_source_url: body.pageUri || undefined,
    user_data: userData,
    custom_data: { content_name: body.propiedad?.trim() || body.origen?.trim() || 'Sitio web' },
  }

  const res = await fetch(`${META_GRAPH}/${pixelId}/events?access_token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data: [event],
      ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}),
    }),
  })
  if (!res.ok) throw new Error(`Meta CAPI ${res.status} ${await res.text()}`)
}

export async function POST(request: Request) {
  if (!process.env.HUBSPOT_ACCESS_TOKEN) {
    return Response.json({ error: 'HubSpot no está configurado' }, { status: 500 })
  }

  let body: Payload
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Solicitud inválida' }, { status: 400 })
  }

  const email = body.email?.trim().toLowerCase()
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !body.nombre?.trim()) {
    return Response.json({ error: 'Nombre y email son obligatorios' }, { status: 400 })
  }

  const { firstname, lastname } = splitName(body.nombre)

  try {
    await submitForm({ ...body, email }, firstname, lastname)

    const properties: Record<string, string> = { email, firstname, lastname }
    if (body.telefono) properties.phone = body.telefono

    // Lifecycle stages can't move backwards, so only set Hot Lead on new or unstaged contacts
    const existing = await findContact(email)
    if (!existing?.properties.lifecyclestage) properties.lifecyclestage = await findHotLeadStage()

    const contactId = existing
      ? (
          await hs<{ id: string }>(`/crm/v3/objects/contacts/${existing.id}`, {
            method: 'PATCH',
            body: JSON.stringify({ properties }),
          })
        ).id
      : (
          await hs<{ id: string }>('/crm/v3/objects/contacts', {
            method: 'POST',
            body: JSON.stringify({ properties }),
          })
        ).id

    const lines = [
      body.origen?.trim() || 'Sitio web',
      body.propiedad?.trim() ? `Propiedad: ${body.propiedad.trim()}` : '',
      body.mensaje?.trim() ? `\n${body.mensaje.trim()}` : '',
    ].filter(Boolean)
    const utms = utmsOf(body)
    if (Object.keys(utms).length) {
      lines.push('', ...Object.entries(utms).map(([k, v]) => `${k}: ${v}`))
    }

    await hs('/crm/v3/objects/notes', {
      method: 'POST',
      body: JSON.stringify({
        properties: {
          hs_timestamp: new Date().toISOString(),
          hs_note_body: lines.join('\n'),
        },
        // 202 = note → contact
        associations: [
          {
            to: { id: contactId },
            types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 202 }],
          },
        ],
      }),
    })

    // Separate call so a missing custom property can't block the lead itself
    if (Object.keys(utms).length) {
      await hs(`/crm/v3/objects/contacts/${contactId}`, {
        method: 'PATCH',
        body: JSON.stringify({ properties: utms }),
      }).catch((err) => console.error('UTM properties not saved', err))
    }

    // Not fatal: the lead is already saved in HubSpot
    await Promise.all([
      notifyTelegram(body, email, contactId).catch((err) =>
        console.error('Telegram notification failed', err),
      ),
      sendMetaLead(body, email, firstname, lastname, request).catch((err) =>
        console.error('Meta Conversions API failed', err),
      ),
    ])

    return Response.json({ ok: true })
  } catch (err) {
    console.error(err)
    await notifyTelegram(body, email).catch((tgErr) =>
      console.error('Telegram notification failed', tgErr),
    )
    return Response.json({ error: 'No pudimos enviar tu consulta' }, { status: 502 })
  }
}
