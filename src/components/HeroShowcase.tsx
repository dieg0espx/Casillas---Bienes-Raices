import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CDN } from '../lib/media'

const LINES = [
  'Encuentra tu próximo\nhogar en Yucatán',
  'Invierte con criterio\nen Mérida',
  'Vive donde la plusvalía\ncrece contigo',
]

const INTERIORS = [
  `${CDN}/hero/interior-01.jpg`,
  `${CDN}/hero/interior-02.jpg`,
  `${CDN}/hero/interior-03.jpg`,
  `${CDN}/hero/interior-04.jpg`,
  `${CDN}/hero/interior-05.jpg`,
  `${CDN}/hero/interior-06.jpg`,
  `${CDN}/hero/interior-07.jpg`,
  `${CDN}/hero/interior-08.jpg`,
]

const SLIDE_MS = 2800

export function HeroShowcase() {
  const [lineIndex, setLineIndex] = useState(0)
  const [display, setDisplay] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [slide, setSlide] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mq.matches)
    const onChange = () => setReduceMotion(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlide((i) => (i + 1) % INTERIORS.length)
    }, SLIDE_MS)
    return () => window.clearInterval(id)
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
        {INTERIORS.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            className={`hero-x__slide${i === slide ? ' is-active' : ''}`}
            loading={i === 0 ? 'eager' : 'lazy'}
          />
        ))}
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
