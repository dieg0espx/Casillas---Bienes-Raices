import { useState } from 'react'
import { faqItems } from '../data/content'

export function Faq({ limit }: { limit?: number }) {
  const [open, setOpen] = useState(0)
  const items = limit ? faqItems.slice(0, limit) : faqItems

  return (
    <div className="faq">
      {items.map((item, i) => (
        <div key={item.q} className={`faq__item${open === i ? ' is-open' : ''}`}>
          <button
            type="button"
            className="faq__trigger"
            aria-expanded={open === i}
            onClick={() => setOpen(open === i ? -1 : i)}
          >
            {item.q}
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path
                d="M4 6l4 4 4-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <div className="faq__panel">{item.a}</div>
        </div>
      ))}
    </div>
  )
}
