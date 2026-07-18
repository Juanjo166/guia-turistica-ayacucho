export function createInitialFavoritesState() {
  return {
    favoriteIds: new Set(),
    pendingIds: new Set(),
    loading: false,
    error: null,
    notice: null,
  }
}

function withoutPending(pendingIds, destinationId) {
  const nextPending = new Set(pendingIds)
  nextPending.delete(String(destinationId))
  return nextPending
}

export function favoritesReducer(state, action) {
  switch (action.type) {
    case 'RESET':
      return createInitialFavoritesState()
    case 'LOAD_START':
      return { ...state, loading: true, error: null }
    case 'LOAD_SUCCESS':
      return { ...state, favoriteIds: new Set(action.ids.map(String)), loading: false, error: null }
    case 'LOAD_FAILURE':
      return { ...state, loading: false, error: action.error }
    case 'MUTATION_START': {
      const pendingIds = new Set(state.pendingIds)
      pendingIds.add(String(action.destinationId))
      return { ...state, pendingIds, error: null }
    }
    case 'ADD_SUCCESS': {
      const favoriteIds = new Set(state.favoriteIds)
      favoriteIds.add(String(action.destinationId))
      return {
        ...state,
        favoriteIds,
        pendingIds: withoutPending(state.pendingIds, action.destinationId),
        error: null,
        notice: action.notice,
      }
    }
    case 'REMOVE_SUCCESS': {
      const favoriteIds = new Set(state.favoriteIds)
      favoriteIds.delete(String(action.destinationId))
      return {
        ...state,
        favoriteIds,
        pendingIds: withoutPending(state.pendingIds, action.destinationId),
        error: null,
        notice: action.notice,
      }
    }
    case 'MUTATION_FAILURE':
      return {
        ...state,
        pendingIds: withoutPending(state.pendingIds, action.destinationId),
        notice: action.notice,
      }
    case 'SET_NOTICE':
      return { ...state, notice: action.notice }
    case 'CLEAR_NOTICE':
      return { ...state, notice: null }
    default:
      return state
  }
}
