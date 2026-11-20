import { useEffect, useState } from 'react'

interface ImageGalleryProps {
  images: string[]
  alt: string
}

export function ImageGallery({ images, alt }: ImageGalleryProps) {
  const [active, setActive] = useState<number | null>(null)
  const photos = images.length > 0 ? images : []

  useEffect(() => {
    if (active === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActive(null)
      if (e.key === 'ArrowRight') setActive((i) => (i === null ? 0 : (i + 1) % photos.length))
      if (e.key === 'ArrowLeft')
        setActive((i) => (i === null ? 0 : (i - 1 + photos.length) % photos.length))
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [active, photos.length])

  if (photos.length === 0) {
    return <div className="gallery__empty">Sin fotos disponibles</div>
  }

  const main = photos[0]
  const side = photos.slice(1, 5)

  return (
    <div className="gallery">
      <div className={`gallery__mosaic gallery__mosaic--${Math.min(side.length + 1, 5)}`}>
        <button
          type="button"
          className="gallery__tile gallery__tile--main"
          onClick={() => setActive(0)}
        >
          <img src={main} alt={`${alt} — foto 1`} />
        </button>
        {side.map((src, i) => (
          <button
            key={src}
            type="button"
            className="gallery__tile"
            onClick={() => setActive(i + 1)}
          >
            <img src={src} alt={`${alt} — foto ${i + 2}`} loading="lazy" />
          </button>
        ))}
        {photos.length > 5 ? (
          <button type="button" className="gallery__more" onClick={() => setActive(0)}>
            Mostrar las {photos.length} fotos
          </button>
        ) : null}
      </div>

      {active !== null ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Galería">
          <button type="button" className="lightbox__close" onClick={() => setActive(null)}>
            Cerrar
          </button>
          <button
            type="button"
            className="lightbox__nav lightbox__nav--prev"
            onClick={() => setActive((active - 1 + photos.length) % photos.length)}
            aria-label="Anterior"
          >
            ‹
          </button>
          <img src={photos[active]} alt={`${alt} — foto ${active + 1}`} />
          <button
            type="button"
            className="lightbox__nav lightbox__nav--next"
            onClick={() => setActive((active + 1) % photos.length)}
            aria-label="Siguiente"
          >
            ›
          </button>
          <p className="lightbox__count">
            {active + 1} / {photos.length}
          </p>
          <div className="lightbox__strip">
            {photos.map((src, i) => (
              <button
                key={src}
                type="button"
                className={i === active ? 'is-active' : undefined}
                onClick={() => setActive(i)}
              >
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}
