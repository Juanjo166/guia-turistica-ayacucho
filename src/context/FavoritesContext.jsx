import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import { createFavorite, deleteFavorite, fetchFavoriteIds } from '../api/favoriteService.js'
import { FAVORITE_ERROR_CODES, FavoriteServiceError } from '../api/favoriteServiceCore.js'
import useAuth from '../hooks/useAuth.js'
import { favoriteSuccessMessage, translateFavoriteError } from '../utils/favoriteMessages.js'
import { FavoritesContext } from './favoritesContext.js'
import { createInitialFavoritesState, favoritesReducer } from './favoritesState.js'

export default function FavoritesProvider({ children }) {
  const { user, loading: authLoading } = useAuth()
  const [state, dispatch] = useReducer(favoritesReducer, undefined, createInitialFavoritesState)
  const activeUserIdRef = useRef(null)
  const loadRequestRef = useRef(0)
  const pendingRef = useRef(new Set())
  const lastFailedActionRef = useRef(null)

  const refreshFavorites = useCallback(async () => {
    if (authLoading || !user) return []
    const userId = user.id
    const requestId = ++loadRequestRef.current
    dispatch({ type: 'LOAD_START' })

    try {
      const ids = await fetchFavoriteIds(userId)
      if (requestId !== loadRequestRef.current || activeUserIdRef.current !== userId) return ids
      dispatch({ type: 'LOAD_SUCCESS', ids })
      return ids
    } catch (error) {
      if (requestId !== loadRequestRef.current || activeUserIdRef.current !== userId) return []
      dispatch({ type: 'LOAD_FAILURE', error })
      return []
    }
  }, [authLoading, user])

  useEffect(() => {
    loadRequestRef.current += 1
    activeUserIdRef.current = user?.id ?? null
    pendingRef.current.clear()
    lastFailedActionRef.current = null
    dispatch({ type: 'RESET' })

    if (!authLoading && user) refreshFavorites()

    return () => {
      loadRequestRef.current += 1
    }
  }, [authLoading, user, refreshFavorites])

  const mutateFavorite = useCallback(async (action, destination) => {
    if (authLoading || !user) throw new FavoriteServiceError(FAVORITE_ERROR_CODES.AUTH_REQUIRED)

    const destinationId = String(destination.id)
    const userId = user.id
    if (pendingRef.current.has(destinationId)) return { skipped: true }

    pendingRef.current.add(destinationId)
    dispatch({ type: 'MUTATION_START', destinationId })

    try {
      const result = action === 'remove'
        ? await deleteFavorite({ userId, destinationId: destination.id })
        : await createFavorite({ userId, destinationId: destination.id })

      if (activeUserIdRef.current !== userId) return { stale: true }
      lastFailedActionRef.current = null
      dispatch({
        type: action === 'remove' ? 'REMOVE_SUCCESS' : 'ADD_SUCCESS',
        destinationId,
        notice: { type: 'success', message: favoriteSuccessMessage(action, destination.name) },
      })
      return result
    } catch (error) {
      if (activeUserIdRef.current !== userId) return { stale: true }
      lastFailedActionRef.current = { action, destination }
      dispatch({
        type: 'MUTATION_FAILURE',
        destinationId,
        error,
        notice: { type: 'error', message: translateFavoriteError(error), retryable: true },
      })
      throw error
    } finally {
      pendingRef.current.delete(destinationId)
    }
  }, [authLoading, user])

  const addFavorite = useCallback((destination) => mutateFavorite('add', destination), [mutateFavorite])
  const removeFavorite = useCallback((destination) => mutateFavorite('remove', destination), [mutateFavorite])
  const toggleFavorite = useCallback((destination) => (
    state.favoriteIds.has(String(destination.id)) ? removeFavorite(destination) : addFavorite(destination)
  ), [state.favoriteIds, addFavorite, removeFavorite])

  const notifyAuthRequired = useCallback(() => {
    dispatch({
      type: 'SET_NOTICE',
      notice: { type: 'error', message: translateFavoriteError({ code: FAVORITE_ERROR_CODES.AUTH_REQUIRED }) },
    })
  }, [])

  const retryLastAction = useCallback(() => {
    const failedAction = lastFailedActionRef.current
    if (!failedAction) return Promise.resolve()
    return mutateFavorite(failedAction.action, failedAction.destination)
  }, [mutateFavorite])

  const clearNotice = useCallback(() => dispatch({ type: 'CLEAR_NOTICE' }), [])
  const isFavorite = useCallback((destinationId) => state.favoriteIds.has(String(destinationId)), [state.favoriteIds])

  const value = useMemo(() => ({
    ...state,
    isFavorite,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    refreshFavorites,
    retryLastAction,
    notifyAuthRequired,
    clearNotice,
  }), [state, isFavorite, addFavorite, removeFavorite, toggleFavorite, refreshFavorites, retryLastAction, notifyAuthRequired, clearNotice])

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}
