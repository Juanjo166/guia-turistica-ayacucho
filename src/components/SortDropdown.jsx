export default function SortDropdown({ value, onChange }) {
  return (
    <div className="sort-control">
      <label htmlFor="destination-sort">Ordenar por</label>
      <select id="destination-sort" value={value} onChange={(event) => onChange(event.target.value)} aria-label="Ordenar destinos">
        <option value="rating">Más populares</option>
        <option value="name">Nombre (A - Z)</option>
        <option value="distance">Cercanía a Huamanga</option>
      </select>
    </div>
  )
}
