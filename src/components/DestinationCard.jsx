import SafeImage from './SafeImage.jsx'
import { getFavoriteButtonState } from '../utils/favoritesViewState.js'

export default function DestinationCard({
  destination,
  onSelect,
  onToggleFavorite,
  isFavorite = false,
  isFavoritePending = false,
  favoriteAuthLoading = false,
  onAddToTrip,
  animationIndex = 0,
}) {
  const favoriteButton = getFavoriteButtonState({
    destinationName: destination.name,
    isFavorite,
    pending: isFavoritePending,
    authLoading: favoriteAuthLoading,
  })

  return (
    <article
      className="destination-card fade-in-up"
      style={{ animationDelay: `${Math.min(animationIndex * 70, 350)}ms` }}
      id={`destination-card-${destination.slug}`}
    >
      <div className="card-image-wrap">
        <SafeImage
          src={destination.image_url}
          alt={destination.image_alt ?? `Vista representativa de ${destination.name}`}
          width="1200"
          height="800"
        />
        <span className="category-badge glass-panel">{destination.category}</span>
        {destination.is_featured && <span className="featured-badge">Imprescindible</span>}
        <button
          className={`favorite-toggle glass-panel${isFavorite ? ' active' : ''}`}
          type="button"
          aria-pressed={favoriteButton.ariaPressed}
          aria-label={favoriteButton.ariaLabel}
          disabled={favoriteButton.disabled}
          onClick={(event) => {
            event.stopPropagation()
            onToggleFavorite(destination, event.currentTarget)
          }}
          id={`favorite-${destination.slug}`}
        >
          <span aria-hidden="true">{isFavorite ? '♥' : '♡'}</span>
          <span>{favoriteButton.label}</span>
        </button>
      </div>
      <div className="card-body">
        <div className="card-meta">
          <span>📍 {destination.location}</span>
          <span aria-label={`${destination.rating} de 5 estrellas`}>★ {destination.rating}</span>
          <span className="review-count">({destination.reviews_count})</span>
        </div>
        <h3>{destination.name}</h3>
        <p>{destination.short_description}</p>
        <div className="card-actions">
        <button
          className="card-action"
          type="button"
          onClick={(event) => onSelect(destination, event.currentTarget)}
          aria-label={`Ver detalles de ${destination.name}`}
          id={`details-${destination.slug}`}
        >
          Ver detalles <span aria-hidden="true">→</span>
        </button>
        {onAddToTrip && <button className="trip-card-action" type="button" onClick={(event) => { event.stopPropagation(); onAddToTrip(destination, event.currentTarget) }} aria-label={`Agregar ${destination.name} a un viaje`}>+ Viaje</button>}
        </div>
      </div>
    </article>
  )
}
