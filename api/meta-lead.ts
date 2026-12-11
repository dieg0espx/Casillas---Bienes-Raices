// Vercel Function: Meta Lead Ads webhook → Telegram.
// Meta calls this URL every time someone submits one of the Page's instant forms (TZN / MDA).
// The lead itself reaches HubSpot through the HubSpot "Meta Ads" app; this only pings the
// Telegram group so the team can call right away.
//
//   GET  Meta's subscription handshake (hub.mode / hub.verify_token / hub.challenge)
//   POST The leadgen notification. Meta only sends ids (lead, form, ad), so:
//        - with META_PAGE_TOKEN set, the lead's answers (name, phone, email...) are fetched
//          from the Graph API and included in the message
//        - without it, the message says which form/ad got a lead and links to HubSpot
//
// Env vars (Vercel → Project → Settings → Environment Variables):
//   TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID   Same as api/contact.ts
//   HUBSPOT_PORTAL_ID                       Optional, for the "open in HubSpot" link
//   META_PAGE_TOKEN    Optional. Page access token of "AG Casillas bienes raíces" with
//                      leads_retrieval, to include the lead's answers in the message
//   META_APP_SECRET    Optional. App secret of the webhook app; when set, requests without a
//                      valid X-Hub-Signature-256 are rejected
//   META_WEBHOOK_VERIFY_TOKEN  Optional. Overrides the handshake string below

import { createHmac, timingSafeEqual } from 'node:crypto'

const META_GRAPH = 'https://graph.facebook.com/v23.0'
const PAGE_ID = '1391612454043679'
// Not a secret: only proves to Meta, once, that this URL belongs to whoever set up the webhook
const DEFAULT_VERIFY_TOKEN = 'agcasillas-leadgen-2026'

// Instant forms by id → label. Only two forms are live, so anything else is labelled MDA
// (with its id) unless META_PAGE_TOKEN is set, in which case the real form name is fetched.
const FORMS: Record<string, string> = {
  '1034812508964097': 'TZN · Temozón Norte (Formulario Visita)',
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

async function notifyTelegram(value: LeadgenValue, details?: LeadDetails) {
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId, HUBSPOT_PORTAL_ID: portalId } =
    process.env
  if (!token || !chatId) {
    console.error('Telegram not configured; Meta lead not announced', value.leadgen_id)
    return
  }
  const e = (v?: string) => escapeHtml(v?.trim() ?? '')

  const formLabel =
    (value.form_id && FORMS[value.form_id]) ||
    details?.formName ||
    `${FALLBACK_FORM} · form ${value.form_id ?? '?'}`
  const lines: string[] = [
    `🔥 <b>Nuevo Hot Lead · Formulario de Meta</b>${details?.isTest ? ' <i>(prueba)</i>' : ''}`,
    '',
  ]

  let waNumber = ''
  if (details) {
    const f = details.fields
    const name = pick(f, NAME_KEYS) || [pick(f, FIRST_KEYS), pick(f, LAST_KEYS)].filter(Boolean).join(' ')
    const email = pick(f, EMAIL_KEYS)
    const phone = pick(f, PHONE_KEYS)
    const digits = phone.replace(/\D/g, '')
    waNumber = digits.length === 10 ? `52${digits}` : digits
    lines.push(
      `👤 <b>${e(name) || 'Sin nombre'}</b>`,
      email ? `📧 ${e(email)}` : '',
      phone ? `📱 ${e(phone)}` : '',
      '',
      `🏠 ${e(formLabel)}`,
    )
    // Every other answer on the form (custom questions included)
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
      '',
      `🕒 ${e(meridaTime(details.createdTime ?? value.created_time))}`,
    )
  } else {
    lines.push(
      `🏠 ${e(formLabel)}`,
      value.ad_id ? `📣 Anuncio ${e(value.ad_id)}` : '',
      `🕒 ${e(meridaTime(value.created_time))}`,
      '',
      '<i>Nombre, teléfono y respuestas: en HubSpot en un par de minutos.</i>',
    )
  }

  const links: string[] = []
  if (waNumber) {
    links.push(`<a href="https://wa.me/${waNumber}">WhatsApp</a>`, `<a href="tel:+${waNumber}">Llamar</a>`)
  }
  if (portalId) {
    links.push(`<a href="https://app.hubspot.com/contacts/${portalId}/objects/0-1/views/all/list">Abrir HubSpot</a>`)
  }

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

  const pageToken = process.env.META_PAGE_TOKEN
  // Always answer 200: Meta retries (and eventually disables the webhook) on errors
  await Promise.all(
    leads.map(async (value) => {
      try {
        const details = pageToken ? await fetchLead(value.leadgen_id!, pageToken) : undefined
        await notifyTelegram(value, details)
      } catch (err) {
        console.error('Meta lead → Telegram failed', value.leadgen_id, err)
      }
    }),
  )
  return new Response('OK')
}
