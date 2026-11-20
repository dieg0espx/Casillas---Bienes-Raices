import { testimonials } from '../data/content'
import { IconStar } from './Icons'

export function Testimonials() {
  return (
    <div className="testimonials">
      {testimonials.map((t) => (
        <article key={t.name} className="testimonial">
          <div className="testimonial__stars" aria-label={`${t.rating} de 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <IconStar
                key={i}
                size={16}
                className={i < t.rating ? 'is-on' : 'is-off'}
              />
            ))}
          </div>
          <p className="testimonial__quote">“{t.quote}”</p>
          <div className="testimonial__person">
            <div className="testimonial__avatar" aria-hidden>
              {t.name
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join('')}
            </div>
            <div>
              <strong>{t.name}</strong>
              <span>{t.role}</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}
