import { useState, type ChangeEvent, type FormEvent } from 'react'
import { listings } from '../data/listings'
import { agent } from '../data/agent'

interface ContactFormProps {
  defaultListingSlug?: string
  compact?: boolean
}

interface FormState {
  nombre: string
  email: string
  telefono: string
  mensaje: string
  propiedad: string
}

const initial: FormState = {
  nombre: '',
  email: '',
  telefono: '',
  mensaje: '',
  propiedad: '',
}

export function ContactForm({ defaultListingSlug = '', compact = false }: ContactFormProps) {
  const [form, setForm] = useState<FormState>({
    ...initial,
    propiedad: defaultListingSlug,
  })
  const [sent, setSent] = useState(false)

  const onChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const listing = listings.find((l) => l.slug === form.propiedad)
    const subject = encodeURIComponent(
      listing
        ? `Consulta: ${listing.title}`
        : `Consulta desde ${agent.company}`,
    )
    const body = encodeURIComponent(
      `Nombre: ${form.nombre}\nEmail: ${form.email}\nTeléfono: ${form.telefono}\nPropiedad: ${
        listing?.title ?? 'General'
      }\n\n${form.mensaje}`,
    )

    setSent(true)
    window.location.href = `mailto:${agent.email}?subject=${subject}&body=${body}`
  }

  if (sent) {
    return (
      <div className="form__success" role="status">
        Gracias, {form.nombre || 'por tu mensaje'}. Se abrirá tu correo para enviar la consulta a{' '}
        {agent.email}. También puedes escribirnos desde el perfil en Pincali.
      </div>
    )
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <label>
        Nombre
        <input
          name="nombre"
          type="text"
          required
          autoComplete="name"
          value={form.nombre}
          onChange={onChange}
          placeholder="Tu nombre"
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          value={form.email}
          onChange={onChange}
          placeholder="tu@email.com"
        />
      </label>
      <label>
        Teléfono
        <input
          name="telefono"
          type="tel"
          autoComplete="tel"
          value={form.telefono}
          onChange={onChange}
          placeholder="Opcional"
        />
      </label>
      {!compact ? (
        <label>
          Propiedad de interés
          <select name="propiedad" value={form.propiedad} onChange={onChange}>
            <option value="">Consulta general</option>
            {listings.map((l) => (
              <option key={l.id} value={l.slug}>
                {l.title}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <input type="hidden" name="propiedad" value={form.propiedad} />
      )}
      <label>
        Mensaje
        <textarea
          name="mensaje"
          required
          value={form.mensaje}
          onChange={onChange}
          placeholder="Cuéntanos qué buscas o cuándo te gustaría agendar una visita."
        />
      </label>
      <button type="submit" className="btn btn--gold btn--full">
        Enviar consulta
      </button>
      <p className="form__hint">
        Al enviar se abrirá tu cliente de correo. También puedes contactarnos vía{' '}
        <a href={agent.pincaliUrl} target="_blank" rel="noreferrer">
          Pincali
        </a>
        .
      </p>
    </form>
  )
}
