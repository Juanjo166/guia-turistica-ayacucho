export default function SearchBar({ value, onChange }) {
  return (
    <div className="search-control">
      <label className="sr-only" htmlFor="destination-search">Buscar destinos</label>
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input
        id="destination-search"
        aria-label="Buscar destinos por nombre, lugar o experiencia"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Busca por nombre, lugar o experiencia..."
        autoComplete="off"
      />
      {value && (
        <button
          className="clear-search"
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpiar búsqueda"
          id="clear-search-button"
        >
          ×
        </button>
      )}
    </div>
  )
}
