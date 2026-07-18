import DestinationCard from './DestinationCard.jsx'

function SkeletonCard({ index }) {
  return (
    <div className="destination-card skeleton-card" aria-hidden="true" key={index}>
      <div className="skeleton skeleton-image" />
      <div className="card-body">
        <div className="skeleton skeleton-line short" />
        <div className="skeleton skeleton-line title" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line" />
      </div>
    </div>
  )
}

export default function DestinationGrid({
  destinations,
  loading,
  onSelect,
  onToggleFavorite,
  favoriteIds = new Set(),
  pendingFavoriteIds = new Set(),
  favoriteAuthLoading = false,
  onAddToTrip,
}) {
  if (loading) {
    return (
      <div className="destination-grid" aria-label="Cargando destinos" aria-busy="true" id="destination-grid-loading">
        {Array.from({ length: 6 }, (_, index) => <SkeletonCard key={index} index={index} />)}
      </div>
    )
  }

  if (!destinations.length) {
    return (
      <div className="empty-state" role="status" id="empty-destinations">
        <span aria-hidden="true">⌕</span>
        <h3>No se encontraron destinos</h3>
        <p>Prueba con otra búsqueda o elige una categoría diferente.</p>
      </div>
    )
  }

  return (
    <div className="destination-grid" id="destination-grid" aria-live="polite">
      {destinations.map((destination, index) => (
        <DestinationCard
          key={destination.id}
          destination={destination}
          onSelect={onSelect}
          onToggleFavorite={onToggleFavorite}
          isFavorite={favoriteIds.has(String(destination.id))}
          isFavoritePending={pendingFavoriteIds.has(String(destination.id))}
          favoriteAuthLoading={favoriteAuthLoading}
          onAddToTrip={onAddToTrip}
          animationIndex={index}
        />
      ))}
    </div>
  )
}
