import { testimonials } from '../data/content'
import { IconStar } from './Icons'

export function Testimonials() {
  return (
    <div className="voices">
      {testimonials.map((t, i) => (
        <article key={t.name} className={`voice${i === 0 ? ' voice--lead' : ''}`}>
          <div className="voice__stars" aria-label={`${t.rating} de 5`}>
            {Array.from({ length: 5 }).map((_, star) => (
              <IconStar
                key={star}
                size={14}
                className={star < t.rating ? 'is-on' : 'is-off'}
              />
            ))}
          </div>
          <p className="voice__quote">
            <span className="voice__mark" aria-hidden="true">
              “
            </span>
            {t.quote}
          </p>
          <div className="voice__person">
            <div className="voice__avatar" aria-hidden>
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
