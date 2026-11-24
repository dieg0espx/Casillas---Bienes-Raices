// Vercel Function: receives the website contact form and pushes it into HubSpot.
//   1. Submits to the HubSpot form (if HUBSPOT_PORTAL_ID + HUBSPOT_FORM_ID are set)
//   2. Creates/updates the contact by email and puts it in the "Hot Lead" lifecycle stage
//   3. Adds a note on the contact with the source (form/chat), property and message
//
// Env vars (Vercel → Project → Settings → Environment Variables):
//   HUBSPOT_ACCESS_TOKEN  Private app token (pat-...). Scopes: crm.objects.contacts.read,
//                         crm.objects.contacts.write
//   HUBSPOT_PORTAL_ID     Optional. Account ID, for the form submission
//   HUBSPOT_FORM_ID       Optional. Form GUID, for the form submission

const API = 'https://api.hubapi.com'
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

    return Response.json({ ok: true })
  } catch (err) {
    console.error(err)
    return Response.json({ error: 'No pudimos enviar tu consulta' }, { status: 502 })
  }
}
