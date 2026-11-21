import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { agent } from '../data/agent'
import { IconChat, IconClose, IconSend } from './Icons'

type Msg = { from: 'agent' | 'user'; text: string }
type Phase = 'routing' | 'chat' | 'done'

const AGENT_POOL = [
  { name: 'Valeria Mendoza', role: 'Asesora inmobiliaria', initials: 'VM' },
  { name: 'Diego Ramírez', role: 'Asesor inmobiliario', initials: 'DR' },
  { name: 'Camila Ortega', role: 'Asesora de ventas', initials: 'CO' },
  { name: 'Santiago López', role: 'Asesor patrimonial', initials: 'SL' },
  { name: 'Fernanda Ruiz', role: 'Asesora inmobiliaria', initials: 'FR' },
  { name: 'Mateo Hernández', role: 'Asesor de zona norte', initials: 'MH' },
  { name: 'Renata Castillo', role: 'Asesora de rentas', initials: 'RC' },
  { name: 'Emiliano Vargas', role: 'Asesor inmobiliario', initials: 'EV' },
  { name: 'Sofía Navarro', role: 'Asesora de inversiones', initials: 'SN' },
  { name: 'Andrés Peña', role: 'Asesor comercial', initials: 'AP' },
  { name: 'Lucia Jiménez', role: 'Asesora inmobiliaria', initials: 'LJ' },
  { name: 'Gabriel Torres', role: 'Asesor de campo', initials: 'GT' },
]

function pickAgent() {
  return AGENT_POOL[Math.floor(Math.random() * AGENT_POOL.length)] ?? AGENT_POOL[0]
}

function buildQuestions(agentName: string, agentRole: string) {
  return [
    {
      field: 'name' as const,
      text: `Buenas tardes, soy ${agentName}, ${agentRole} en Casillas Bienes Raíces. Me alegra atenderte. Para presentarte opciones con precisión, ¿me compartes tu nombre completo?`,
      placeholder: 'Tu nombre completo',
      type: 'text',
    },
    {
      field: 'email' as const,
      text: `Gracias. Con gusto te preparo una selección personalizada. ¿A qué correo te envío la información y fichas de propiedades?`,
      placeholder: 'correo@ejemplo.com',
      type: 'email',
    },
    {
      field: 'phone' as const,
      text: `Perfecto. Por último, ¿cuál es tu número de celular o WhatsApp para coordinar una llamada breve o una visita?`,
      placeholder: '999 123 4567',
      type: 'tel',
    },
  ]
}

export function HeroChat() {
  const assigned = useMemo(() => pickAgent(), [])
  const questions = useMemo(
    () => buildQuestions(assigned.name, assigned.role),
    [assigned.name, assigned.role],
  )

  const routingSteps = useMemo(
    () => [
      'Buscando un agente disponible…',
      'Agentes en línea: 3',
      'Coordinación: asignando especialista a esta consulta',
      `${assigned.name} aceptó la conversación`,
    ],
    [assigned.name],
  )

  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState<Phase>('routing')
  const [routeStep, setRouteStep] = useState(0)
  const [started, setStarted] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])
  const [fieldIndex, setFieldIndex] = useState(0)
  const [answers, setAnswers] = useState({ name: '', email: '', phone: '' })
  const [draft, setDraft] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, routeStep, open, phase])

  useEffect(() => {
    const t = window.setTimeout(() => {
      setOpen(true)
      setStarted(true)
    }, 1200)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    if (!open || !started || phase !== 'routing') return
    if (routeStep >= routingSteps.length) {
      const t = window.setTimeout(() => {
        setPhase('chat')
        setMessages([
          {
            from: 'agent',
            text: questions[0].text,
          },
        ])
      }, 500)
      return () => window.clearTimeout(t)
    }
    const delay = routeStep === 0 ? 800 : 1200
    const t = window.setTimeout(() => setRouteStep((s) => s + 1), delay)
    return () => window.clearTimeout(t)
  }, [open, started, phase, routeStep, routingSteps, questions])

  function openChat() {
    setOpen(true)
    setStarted(true)
  }

  function submitField(e: FormEvent) {
    e.preventDefault()
    const value = draft.trim()
    if (!value) return

    const current = questions[fieldIndex]
    const nextAnswers = { ...answers, [current.field]: value }
    setAnswers(nextAnswers)
    setDraft('')

    const userMsg: Msg = { from: 'user', text: value }
    const firstName = assigned.name.split(' ')[0]

    if (fieldIndex < questions.length - 1) {
      const next = questions[fieldIndex + 1]
      setMessages((m) => [...m, userMsg, { from: 'agent', text: next.text }])
      setFieldIndex((i) => i + 1)
      return
    }

    setMessages((m) => [
      ...m,
      userMsg,
      {
        from: 'agent',
        text: `Excelente, ${nextAnswers.name}. Soy ${firstName} y quedo como tu contacto en Casillas. Revisaré tu perfil y te escribo a ${nextAnswers.email} o al ${nextAnswers.phone} con opciones en Mérida. ¡Gracias por confiar en nosotros!`,
      },
    ])
    setPhase('done')

    const subject = encodeURIComponent(
      `Consulta de ${nextAnswers.name} — atendido por ${assigned.name}`,
    )
    const body = encodeURIComponent(
      `Agente: ${assigned.name} (${assigned.role})\nNombre: ${nextAnswers.name}\nEmail: ${nextAnswers.email}\nTeléfono: ${nextAnswers.phone}\n`,
    )
    window.setTimeout(() => {
      window.location.href = `mailto:${agent.email}?subject=${subject}&body=${body}`
    }, 700)
  }

  const currentQ = questions[fieldIndex]

  return (
    <div className={`float-chat${open ? ' is-open' : ''}`}>
      {open ? (
        <div className="float-chat__panel" role="region" aria-label="Atención Casillas">
          <div className="float-chat__head">
            <div className="float-chat__avatar float-chat__avatar--initials" aria-hidden>
              {phase === 'routing' ? <IconChat size={18} /> : assigned.initials}
            </div>
            <div className="float-chat__head-text">
              <strong>{phase === 'routing' ? 'Casillas Bienes Raíces' : assigned.name}</strong>
              <span>
                {phase === 'routing'
                  ? 'Mesa de atención · Mérida'
                  : phase === 'done'
                    ? 'Seguimiento confirmado'
                    : `${assigned.role} · en línea`}
              </span>
            </div>
            <button
              type="button"
              className="float-chat__close"
              aria-label="Cerrar chat"
              onClick={() => setOpen(false)}
            >
              <IconClose size={18} />
            </button>
          </div>

          {phase === 'routing' ? (
            <div className="float-chat__routing" aria-live="polite">
              <div className="chat-chart" aria-hidden="true">
                {Array.from({ length: 7 }).map((_, i) => (
                  <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />
                ))}
              </div>
              <ul className="float-chat__route-log">
                {routingSteps.slice(0, routeStep).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              <div className="float-chat__messages">
                {messages.map((msg, i) => (
                  <div
                    key={`${msg.from}-${i}`}
                    className={`float-chat__bubble float-chat__bubble--${msg.from === 'agent' ? 'bot' : 'user'}`}
                  >
                    {msg.from === 'agent' ? (
                      <span className="float-chat__agent-label">{assigned.name.split(' ')[0]}</span>
                    ) : null}
                    {msg.text}
                  </div>
                ))}
                <div ref={endRef} />
              </div>

              {phase === 'chat' ? (
                <form className="float-chat__composer" onSubmit={submitField}>
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={currentQ.placeholder}
                    type={currentQ.type}
                    autoComplete={currentQ.field === 'name' ? 'name' : currentQ.field}
                    aria-label={currentQ.placeholder}
                    required
                  />
                  <button type="submit" aria-label="Enviar">
                    <IconSend size={18} />
                  </button>
                </form>
              ) : null}

              {phase === 'done' ? (
                <p className="float-chat__done">
                  {assigned.name} quedó a cargo de tu caso · {agent.email}
                </p>
              ) : null}
            </>
          )}
        </div>
      ) : null}

      <button
        type="button"
        className="float-chat__launcher"
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-expanded={open}
        aria-label={open ? 'Cerrar chat' : 'Hablar con un agente'}
      >
        {open ? <IconClose size={24} /> : <IconChat size={26} className="float-chat__bubble-icon" />}
      </button>
    </div>
  )
}
