import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { agent } from '../data/agent'
import { submitLead } from '../lib/leads'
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

const TYPING_MS = 3000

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

function TypingBubble({ name }: { name?: string }) {
  return (
    <div className="float-chat__bubble float-chat__bubble--bot float-chat__typing" aria-live="polite">
      {name ? <span className="float-chat__agent-label">{name} está escribiendo…</span> : null}
      <span className="float-chat__dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
    </div>
  )
}

export function HeroChat({ hideOnMobile = false }: { hideOnMobile?: boolean }) {
  const assigned = useMemo(() => pickAgent(), [])
  const questions = useMemo(
    () => buildQuestions(assigned.name, assigned.role),
    [assigned.name, assigned.role],
  )

  const routingSteps = useMemo(
    () => [
      'Buscando agentes disponibles…',
      'Revisando disponibilidad en Mérida…',
      '3 agentes en línea ahora',
      `Conectando con ${assigned.name}…`,
      `${assigned.name} aceptó la conversación`,
    ],
    [assigned.name],
  )

  const previewAgents = useMemo(() => {
    const others = AGENT_POOL.filter((a) => a.name !== assigned.name)
    const shuffled = [...others].sort(() => Math.random() - 0.5).slice(0, 4)
    return [...shuffled, assigned]
  }, [assigned])

  const [open, setOpen] = useState(false)
  const [phase, setPhase] = useState<Phase>('routing')
  const [routeStep, setRouteStep] = useState(0)
  const [started, setStarted] = useState(false)
  const [messages, setMessages] = useState<Msg[]>([])
  const [fieldIndex, setFieldIndex] = useState(0)
  const [answers, setAnswers] = useState({ name: '', email: '', phone: '' })
  const [draft, setDraft] = useState('')
  const [typing, setTyping] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const messagesRef = useRef<HTMLDivElement>(null)
  const typingTimer = useRef<number | null>(null)
  const handedOff = useRef(false)

  const firstName = assigned.name.split(' ')[0]

  useEffect(() => {
    const scroller = messagesRef.current
    if (!scroller) return
    scroller.scrollTop = scroller.scrollHeight
  }, [messages, routeStep, open, phase, typing])

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)')
    if (mobile.matches) return
    const t = window.setTimeout(() => {
      setOpen(true)
      setStarted(true)
    }, 1200)
    return () => window.clearTimeout(t)
  }, [])

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 767px)')
    if (!mobile.matches || !open) {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.width = ''
      document.body.style.top = ''
      return
    }

    const scrollY = window.scrollY
    document.documentElement.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    document.body.style.position = 'fixed'
    document.body.style.width = '100%'
    document.body.style.top = `-${scrollY}px`

    return () => {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
      document.body.style.position = ''
      document.body.style.width = ''
      document.body.style.top = ''
      window.scrollTo(0, scrollY)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const mobile = window.matchMedia('(max-width: 767px)')
    const panel = panelRef.current
    if (!mobile.matches || !panel) return

    const vv = window.visualViewport
    const sync = () => {
      const height = vv?.height ?? window.innerHeight
      const top = vv?.offsetTop ?? 0
      panel.style.height = `${Math.round(height)}px`
      panel.style.top = `${Math.round(top)}px`
      panel.style.bottom = 'auto'
      panel.style.maxHeight = `${Math.round(height)}px`
    }

    sync()
    vv?.addEventListener('resize', sync)
    vv?.addEventListener('scroll', sync)
    window.addEventListener('resize', sync)

    return () => {
      vv?.removeEventListener('resize', sync)
      vv?.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      panel.style.height = ''
      panel.style.top = ''
      panel.style.bottom = ''
      panel.style.maxHeight = ''
    }
  }, [open])

  useEffect(() => {
    return () => {
      if (typingTimer.current) window.clearTimeout(typingTimer.current)
    }
  }, [])

  function queueAgentMessage(text: string, after?: () => void) {
    setTyping(true)
    if (typingTimer.current) window.clearTimeout(typingTimer.current)
    typingTimer.current = window.setTimeout(() => {
      setTyping(false)
      setMessages((m) => [...m, { from: 'agent', text }])
      after?.()
    }, TYPING_MS)
  }

  useEffect(() => {
    if (!open || !started || phase !== 'routing') return
    if (routeStep >= routingSteps.length) {
      if (handedOff.current) return
      handedOff.current = true
      const t = window.setTimeout(() => {
        setPhase('chat')
        queueAgentMessage(questions[0].text)
      }, 600)
      return () => window.clearTimeout(t)
    }
    const delay = routeStep === 0 ? 900 : 1100
    const t = window.setTimeout(() => setRouteStep((s) => s + 1), delay)
    return () => window.clearTimeout(t)
  }, [open, started, phase, routeStep, routingSteps, questions])

  function openChat() {
    setOpen(true)
    setStarted(true)
  }

  function submitField(e: FormEvent) {
    e.preventDefault()
    if (typing || phase !== 'chat') return
    const value = draft.trim()
    if (!value) return

    const current = questions[fieldIndex]
    const nextAnswers = { ...answers, [current.field]: value }
    setAnswers(nextAnswers)
    setDraft('')
    setMessages((m) => [...m, { from: 'user', text: value }])

    if (fieldIndex < questions.length - 1) {
      const next = questions[fieldIndex + 1]
      setFieldIndex((i) => i + 1)
      queueAgentMessage(next.text)
      return
    }

    const sent = submitLead({
      nombre: nextAnswers.name,
      email: nextAnswers.email,
      telefono: nextAnswers.phone,
      origen: `Chat del sitio (atendido por ${assigned.name})`,
    })

    queueAgentMessage(
      `Excelente, ${nextAnswers.name}. Soy ${firstName} y quedo como tu contacto en Casillas. Revisaré tu perfil y te escribo a ${nextAnswers.email} o al ${nextAnswers.phone} con opciones en Mérida. ¡Gracias por confiar en nosotros!`,
      () => {
        setPhase('done')
        // If HubSpot didn't take it, fall back to handing the details off by email
        sent.catch(() => {
          const subject = encodeURIComponent(
            `Consulta de ${nextAnswers.name} — atendido por ${assigned.name}`,
          )
          const body = encodeURIComponent(
            `Agente: ${assigned.name} (${assigned.role})\nNombre: ${nextAnswers.name}\nEmail: ${nextAnswers.email}\nTeléfono: ${nextAnswers.phone}\n`,
          )
          window.location.href = `mailto:${agent.email}?subject=${subject}&body=${body}`
        })
      },
    )
  }

  const currentQ = questions[fieldIndex]

  return (
    <div className={`float-chat${open ? ' is-open' : ''}${hideOnMobile ? ' float-chat--hide-mobile' : ''}`}>
      {open ? (
        <>
          <button
            type="button"
            className="float-chat__backdrop"
            aria-label="Cerrar chat"
            onClick={() => setOpen(false)}
          />
          <div
            ref={panelRef}
            className="float-chat__panel"
            role="dialog"
            aria-modal="true"
            aria-label="Atención Casillas"
          >
          <div className="float-chat__head">
            <div className="float-chat__avatar float-chat__avatar--initials" aria-hidden>
              {phase === 'routing' ? <IconChat size={18} /> : assigned.initials}
            </div>
            <div className="float-chat__head-text">
              <strong>{phase === 'routing' ? 'Casillas Bienes Raíces' : assigned.name}</strong>
              <span>
                {phase === 'routing'
                  ? 'Buscando agente · Mérida'
                  : phase === 'done'
                    ? 'Seguimiento confirmado'
                    : typing
                      ? `${firstName} está escribiendo…`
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
              <div className="chat-search" aria-hidden="true">
                <div className="chat-search__radar">
                  <span />
                  <span />
                  <span />
                  <strong>
                    <IconChat size={22} />
                  </strong>
                </div>
                <div className="chat-search__avatars">
                  {previewAgents.map((a, i) => (
                    <div
                      key={a.initials}
                      className={`chat-search__avatar${i === previewAgents.length - 1 && routeStep >= 3 ? ' is-picked' : ''}${i < routeStep ? ' is-seen' : ''}`}
                      style={{ animationDelay: `${i * 0.12}s` }}
                    >
                      {a.initials}
                    </div>
                  ))}
                </div>
              </div>
              <p className="chat-search__status">
                <span className="chat-search__pulse" />
                Buscando un agente…
              </p>
            </div>
          ) : (
            <>
              <div className="float-chat__messages" ref={messagesRef}>
                {messages.map((msg, i) => (
                  <div
                    key={`${msg.from}-${i}`}
                    className={`float-chat__bubble float-chat__bubble--${msg.from === 'agent' ? 'bot' : 'user'}`}
                  >
                    {msg.from === 'agent' ? (
                      <span className="float-chat__agent-label">{firstName}</span>
                    ) : null}
                    {msg.text}
                  </div>
                ))}
                {typing ? <TypingBubble name={firstName} /> : null}
                <div ref={endRef} />
              </div>

              {phase === 'chat' ? (
                <form className="float-chat__composer" onSubmit={submitField}>
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={typing ? `${firstName} está escribiendo…` : currentQ.placeholder}
                    type={currentQ.type}
                    autoComplete={currentQ.field === 'name' ? 'name' : currentQ.field}
                    aria-label={currentQ.placeholder}
                    disabled={typing}
                    enterKeyHint="send"
                    required
                  />
                  <button type="submit" aria-label="Enviar" disabled={typing}>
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
        </>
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
