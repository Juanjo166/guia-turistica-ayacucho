export function getFavoriteButtonState({ destinationName, isFavorite, pending, authLoading }) {
  const action = isFavorite ? 'Quitar' : 'Guardar'
  const pendingLabel = isFavorite ? 'Quitando…' : 'Guardando…'
  return {
    ariaPressed: isFavorite,
    ariaLabel: `${action} ${destinationName} ${isFavorite ? 'de' : 'en'} favoritos`,
    label: pending ? pendingLabel : (isFavorite ? 'Guardado' : 'Guardar'),
    disabled: Boolean(pending || authLoading),
  }
}

export function filterFavoriteDestinations(destinations, favoriteIds) {
  return destinations.filter(({ id }) => favoriteIds.has(String(id)))
}

export function getFavoritesViewState({ authLoading, user, favoritesLoading, destinationsLoading, error, favoriteCount }) {
  if (authLoading) return 'auth-loading'
  if (!user) return 'restricted'
  if (favoritesLoading || destinationsLoading) return 'loading'
  if (error) return 'error'
  if (!favoriteCount) return 'empty'
  return 'ready'
}
