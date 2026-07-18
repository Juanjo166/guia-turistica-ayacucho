const categories = [
  { value: 'Todos', label: 'Todos', icon: '✦' },
  { value: 'Naturaleza & Aventura', label: 'Naturaleza & Aventura', icon: '🌿' },
  { value: 'Arqueología & Historia', label: 'Arqueología & Historia', icon: '🏛️' },
  { value: 'Arquitectura Colonial & Iglesias', label: 'Arquitectura Colonial & Iglesias', icon: '⛪' },
  { value: 'Cultura & Artesanía', label: 'Cultura & Artesanía', icon: '🎨' },
  { value: 'Gastronomía & Tradición', label: 'Gastronomía & Tradición', icon: '🍲' },
]

export default function CategoryFilter({ selectedCategory, onChange }) {
  return (
    <div className="category-filter" role="group" aria-label="Filtrar por categoría" id="category-filter">
      {categories.map((category) => (
        <button
          key={category.value}
          type="button"
          className={selectedCategory === category.value ? 'category-pill active' : 'category-pill'}
          onClick={() => onChange(category.value)}
          aria-pressed={selectedCategory === category.value}
          aria-label={`Filtrar por ${category.label}`}
          id={`category-${category.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '-')}`}
        >
          <span aria-hidden="true">{category.icon}</span> {category.label}
        </button>
      ))}
    </div>
  )
}
