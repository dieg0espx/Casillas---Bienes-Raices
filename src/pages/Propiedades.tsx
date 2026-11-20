import { useMemo, useState } from 'react'
import { FadeIn } from '../components/FadeIn'
import { ListingGrid } from '../components/ListingGrid'
import { listings } from '../data/listings'
import type { Operation, PropertyType } from '../data/types'

type Filter = 'todos' | Operation | PropertyType

const filters: { id: Filter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'venta', label: 'Venta' },
  { id: 'renta', label: 'Renta' },
  { id: 'casa', label: 'Casa' },
  { id: 'departamento', label: 'Departamento' },
]

export function Propiedades() {
  const [filter, setFilter] = useState<Filter>('todos')

  const filtered = useMemo(() => {
    if (filter === 'todos') return listings
    if (filter === 'venta' || filter === 'renta') {
      return listings.filter((l) => l.operation === filter)
    }
    return listings.filter((l) => l.type === filter)
  }, [filter])

  return (
    <>
      <header className="page-header">
        <div className="container">
          <h1>Propiedades en Mérida</h1>
          <p>Explora casas y departamentos. Filtra por operación o tipo.</p>
        </div>
      </header>

      <section className="section section--tight" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="filters" role="tablist" aria-label="Filtrar propiedades">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                className={`filter-chip${filter === f.id ? ' is-active' : ''}`}
                onClick={() => setFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="t-caption" style={{ marginBottom: '1.25rem' }}>
            {filtered.length} inmueble{filtered.length === 1 ? '' : 's'}
          </p>

          <FadeIn>
            <ListingGrid listings={filtered} />
          </FadeIn>
        </div>
      </section>
    </>
  )
}
