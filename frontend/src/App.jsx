import { useEffect, useMemo, useState } from 'react'
import './App.css'

const API_BASE = import.meta.env.VITE_API_BASE_URL || ''

function toCurrency(amount) {
  return new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount)
}

function buildQuery(filters) {
  const params = new URLSearchParams()

  if (filters.q) params.set('q', filters.q)
  if (filters.category) params.set('category', filters.category)
  if (filters.store) params.set('store', filters.store)
  if (filters.minPrice) params.set('minPrice', filters.minPrice)
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice)
  if (filters.available !== 'all') params.set('available', filters.available)

  return params.toString()
}

function App() {
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    store: '',
    minPrice: '',
    maxPrice: '',
    available: 'all',
  })

  const [items, setItems] = useState([])
  const [groups, setGroups] = useState([])
  const [meta, setMeta] = useState({ categories: [], stores: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const queryString = useMemo(() => buildQuery(filters), [filters])

  useEffect(() => {
    const loadMeta = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/garments`)
        if (!response.ok) throw new Error('No se pudo cargar el catalogo base')

        const data = await response.json()
        const categories = [...new Set(data.items.map((item) => item.category))].sort()
        const stores = [...new Set(data.items.map((item) => item.store))].sort()

        setMeta({ categories, stores })
      } catch {
        setError('No se pudo cargar el catalogo inicial. Revisa el backend.')
      }
    }

    loadMeta()
  }, [])

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        setError('')

        const suffix = queryString ? `?${queryString}` : ''
        const [itemsRes, groupsRes] = await Promise.all([
          fetch(`${API_BASE}/api/garments${suffix}`),
          fetch(`${API_BASE}/api/comparisons${suffix}`),
        ])

        if (!itemsRes.ok || !groupsRes.ok) {
          throw new Error('Error al consultar la API')
        }

        const [itemsData, groupsData] = await Promise.all([
          itemsRes.json(),
          groupsRes.json(),
        ])

        setItems(itemsData.items)
        setGroups(groupsData.groups)
      } catch {
        setError('No fue posible recuperar los datos de comparacion.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [queryString])

  const handleFilterChange = (event) => {
    const { name, value } = event.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  const clearFilters = () => {
    setFilters({
      q: '',
      category: '',
      store: '',
      minPrice: '',
      maxPrice: '',
      available: 'all',
    })
  }

  return (
    <div className="app-shell">
      <header className="hero">
        <p className="eyebrow">Comparador Multi-Tienda</p>
        <h1>Encuentra prendas similares y compra al mejor precio</h1>
        <p className="subtitle">
          Compara descripcion, precio y disponibilidad entre diferentes tiendas online en un solo panel.
        </p>
      </header>

      <section className="filters" aria-label="Filtros de busqueda">
        <div className="filters-grid">
          <label>
            Busqueda
            <input
              name="q"
              value={filters.q}
              onChange={handleFilterChange}
              placeholder="Ej: blazer beige, sneakers..."
            />
          </label>

          <label>
            Categoria
            <select name="category" value={filters.category} onChange={handleFilterChange}>
              <option value="">Todas</option>
              {meta.categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>

          <label>
            Tienda
            <select name="store" value={filters.store} onChange={handleFilterChange}>
              <option value="">Todas</option>
              {meta.stores.map((store) => (
                <option key={store} value={store}>
                  {store}
                </option>
              ))}
            </select>
          </label>

          <label>
            Precio minimo (€)
            <input
              name="minPrice"
              type="number"
              min="0"
              value={filters.minPrice}
              onChange={handleFilterChange}
              placeholder="0"
            />
          </label>

          <label>
            Precio maximo (€)
            <input
              name="maxPrice"
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              placeholder="200"
            />
          </label>

          <label>
            Disponibilidad
            <select name="available" value={filters.available} onChange={handleFilterChange}>
              <option value="all">Todas</option>
              <option value="true">Disponible</option>
              <option value="false">No disponible</option>
            </select>
          </label>
        </div>

        <div className="filters-actions">
          <button type="button" onClick={clearFilters}>
            Limpiar filtros
          </button>
          <span>{items.length} prendas encontradas</span>
        </div>
      </section>

      {error && <p className="message error">{error}</p>}
      {loading && <p className="message">Cargando datos...</p>}

      <section className="catalog" aria-label="Listado de prendas">
        {items.map((item) => (
          <article key={item.id} className="card">
            <img src={item.image} alt={item.name} />
            <div className="card-content">
              <p className="store-badge">{item.store}</p>
              <h3>{item.name}</h3>
              <p className="description">{item.description}</p>
              <div className="card-meta">
                <strong>{toCurrency(item.price)}</strong>
                <span className={item.availability ? 'in-stock' : 'out-stock'}>
                  {item.availability ? 'Disponible' : 'Sin stock'}
                </span>
              </div>
              <a href={item.url} target="_blank" rel="noreferrer">
                Ver en tienda
              </a>
            </div>
          </article>
        ))}
      </section>

      <section className="comparisons" aria-label="Comparaciones de prendas similares">
        <div className="section-title">
          <h2>Comparativas de prendas similares</h2>
          <p>
            Cada bloque agrupa productos equivalentes para detectar rapidamente la tienda mas barata.
          </p>
        </div>

        {!groups.length && !loading && (
          <p className="message">No hay grupos comparables con los filtros actuales.</p>
        )}

        {groups.map((group) => (
          <article key={group.key} className="comparison-card">
            <div className="comparison-head">
              <div>
                <p className="comparison-category">{group.category}</p>
                <h3>{group.title}</h3>
              </div>
              <p>
                Rango: {toCurrency(group.summary.priceRange.min)} -{' '}
                {toCurrency(group.summary.priceRange.max)}
              </p>
            </div>

            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Tienda</th>
                    <th>Precio</th>
                    <th>Disponibilidad</th>
                  </tr>
                </thead>
                <tbody>
                  {group.items.map((item) => (
                    <tr key={item.id}>
                      <td>{item.store}</td>
                      <td
                        className={
                          item.store === group.summary.cheapestStore ? 'cheapest' : undefined
                        }
                      >
                        {toCurrency(item.price)}
                      </td>
                      <td>{item.availability ? 'Disponible' : 'No disponible'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        ))}
      </section>
    </div>
  )
}

export default App
