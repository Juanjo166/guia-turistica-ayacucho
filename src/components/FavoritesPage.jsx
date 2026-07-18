import useFavorites from '../hooks/useFavorites.js'
import { filterFavoriteDestinations } from '../utils/favoritesViewState.js'
import DestinationGrid from './DestinationGrid.jsx'
import RequireAuth from './auth/RequireAuth.jsx'

function FavoritesContent({ destinations, destinationsLoading, onSelect, onToggleFavorite, favoriteAuthLoading, onAddToTrip }) {
  const { favoriteIds, pendingIds, loading, error, refreshFavorites } = useFavorites()
  const favoriteDestinations = filterFavoriteDestinations(destinations, favoriteIds)

  if (loading || destinationsLoading) {
    return (
      <section className="favorites-panel" aria-labelledby="favorites-title">
        <p className="eyebrow">Tu selección personal</p>
        <h1 id="favorites-title">Mis favoritos</h1>
        <DestinationGrid destinations={[]} loading onSelect={onSelect} onToggleFavorite={onToggleFavorite} />
      </section>
    )
  }

  if (error) {
    return (
      <section className="favorites-state" role="alert" aria-labelledby="favorites-error-title">
        <span aria-hidden="true">!</span>
        <h1 id="favorites-error-title">No pudimos cargar tus favoritos</h1>
        <p>Revisa tu conexión e inténtalo nuevamente.</p>
        <button className="primary-button" type="button" onClick={() => void refreshFavorites()}>Reintentar</button>
        <a href="/#destinos">Volver al catálogo</a>
      </section>
    )
  }

  if (!favoriteIds.size) {
    return (
      <section className="favorites-state" aria-labelledby="favorites-empty-title" id="empty-favorites">
        <span aria-hidden="true">♡</span>
        <p className="eyebrow">Tu selección personal</p>
        <h1 id="favorites-empty-title">Aún no guardaste destinos</h1>
        <p>Explora el catálogo y usa el botón Guardar para preparar tu próxima visita.</p>
        <a className="primary-button" href="/#destinos">Explorar destinos</a>
      </section>
    )
  }

  if (!favoriteDestinations.length) {
    return (
      <section className="favorites-state" role="alert" aria-labelledby="favorites-missing-title">
        <span aria-hidden="true">!</span>
        <h1 id="favorites-missing-title">Tus destinos no están disponibles</h1>
        <p>No pudimos relacionar la selección guardada con el catálogo actual.</p>
        <a className="primary-button" href="/#destinos">Volver al catálogo</a>
      </section>
    )
  }

  return (
    <section className="favorites-panel" aria-labelledby="favorites-title">
      <div className="favorites-heading">
        <div>
          <p className="eyebrow">Tu selección personal</p>
          <h1 id="favorites-title">Mis favoritos</h1>
          <p>Destinos que guardaste para volver a encontrarlos fácilmente.</p>
        </div>
        <span className="result-count" role="status">{favoriteDestinations.length} guardados</span>
      </div>
      <DestinationGrid
        destinations={favoriteDestinations}
        loading={false}
        onSelect={onSelect}
        onToggleFavorite={onToggleFavorite}
        favoriteIds={favoriteIds}
        pendingFavoriteIds={pendingIds}
        favoriteAuthLoading={favoriteAuthLoading}
        onAddToTrip={onAddToTrip}
      />
    </section>
  )
}

export default function FavoritesPage(props) {
  return (
    <main className="favorites-page" id="favorites-private-route">
      <div className="container">
        <RequireAuth onRequestLogin={props.onRequestLogin}>
          <FavoritesContent {...props} />
        </RequireAuth>
      </div>
    </main>
  )
}
