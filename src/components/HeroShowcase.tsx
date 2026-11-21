import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const LINES = [
  'Encuentra tu próximo\nhogar en Yucatán',
  'Invierte con criterio\nen Mérida',
  'Vive donde la plusvalía\ncrece contigo',
]

/** Interior shots from Casillas listings — houses & apartments */
const COL_A = [
  '/properties/EB-XK4042_113088652_EB-XK4042.webp',
  '/properties/EB-XK3338_113044688_EB-XK3338.webp',
  '/properties/EB-XI7306_112699247_EB-XI7306.webp',
  '/properties/EB-XI7475_112695180_EB-XI7475.webp',
  '/properties/EB-XH8090_112497350_EB-XH8090.webp',
  '/properties/EB-XI1545_112571330_EB-XI1545.webp',
  '/properties/EB-XK4042_113088657_EB-XK4042.webp',
  '/properties/EB-XK3338_113044689_EB-XK3338.webp',
]

const COL_B = [
  '/properties/EB-XK3338_113041918_EB-XK3338.webp',
  '/properties/EB-XI7306_112699252_EB-XI7306.webp',
  '/properties/EB-XI7475_112695182_EB-XI7475.webp',
  '/properties/EB-XH8090_112497352_EB-XH8090.webp',
  '/properties/EB-XI1545_112571332_EB-XI1545.webp',
  '/properties/EB-XK4042_113088658_EB-XK4042.webp',
  '/properties/EB-XK3338_113045239_EB-XK3338.webp',
  '/properties/EB-XI7475_112695185_EB-XI7475.webp',
]

const COL_C = [
  '/properties/EB-XI7306_112699254_EB-XI7306.webp',
  '/properties/EB-XH8090_112497354_EB-XH8090.webp',
  '/properties/EB-XI1545_112571334_EB-XI1545.webp',
  '/properties/EB-XK4042_113088661_EB-XK4042.webp',
  '/properties/EB-XI7475_112695177_EB-XI7475.webp',
  '/properties/EB-XK3338_113044690_EB-XK3338.webp',
  '/properties/EB-XH8090_112497356_EB-XH8090.webp',
  '/properties/EB-XI1545_112571339_EB-XI1545.webp',
]

function Reel({
  images,
  direction,
}: {
  images: string[]
  direction: 'up' | 'down'
}) {
  const loop = [...images, ...images]
  return (
    <div className={`hero-x__reel hero-x__reel--${direction}`}>
      <div className="hero-x__reel-track">
        {loop.map((src, i) => (
          <img key={`${src}-${i}`} src={src} alt="" loading={i < 4 ? 'eager' : 'lazy'} />
        ))}
      </div>
    </div>
  )
}

export function HeroShowcase() {
  const [lineIndex, setLineIndex] = useState(0)
  const [display, setDisplay] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mq.matches)
    const onChange = () => setReduceMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(LINES[0])
      return
    }

    const full = LINES[lineIndex] ?? LINES[0]
    const atFull = display === full
    const atEmpty = display.length === 0

    let delay = deleting ? 28 : 48
    if (!deleting && atFull) delay = 2200
    if (deleting && atEmpty) delay = 420

    const id = window.setTimeout(() => {
      if (!deleting && atFull) {
        setDeleting(true)
        return
      }
      if (deleting && atEmpty) {
        setDeleting(false)
        setLineIndex((i) => (i + 1) % LINES.length)
        return
      }
      const nextLen = display.length + (deleting ? -1 : 1)
      setDisplay(full.slice(0, nextLen))
    }, delay)

    return () => window.clearTimeout(id)
  }, [display, deleting, lineIndex, reduceMotion])

  const [first = '', second = ''] = display.split('\n')

  return (
    <section className="hero-x" aria-label="Inicio">
      <div className="hero-x__media" aria-hidden="true">
        <div className={`hero-x__scroll${reduceMotion ? ' is-static' : ''}`}>
          <Reel images={COL_A} direction="up" />
          <Reel images={COL_B} direction="down" />
          <Reel images={COL_C} direction="up" />
        </div>
        <div className="hero-x__veil" />
        <div className="hero-x__grain" />
      </div>

      <div className="hero-x__layout container">
        <div className="hero-x__content">
          <p className="hero-x__eyebrow">Inicio · Casillas Bienes Raíces · Mérida</p>
          <h1 className="hero-x__title" aria-label={LINES[0]}>
            <span className="hero-x__type">
              {first}
              {second || deleting || display.includes('\n') ? (
                <>
                  <br />
                  <span className="hero-x__title-soft">{second}</span>
                </>
              ) : null}
              {!reduceMotion ? <span className="hero-x__caret" aria-hidden="true" /> : null}
            </span>
          </h1>
          <p className="hero-x__lead">
            Residencias con carácter en Mérida. Habla con el equipo y te guiamos en minutos.
          </p>
          <div className="hero-x__actions">
            <Link to="/propiedades" className="btn btn--primary">
              Ver propiedades
            </Link>
            <Link to="/contacto" className="btn hero-x__ghost">
              Hablar con un agente
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
