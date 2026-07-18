import { test } from 'vitest'
import assert from 'node:assert/strict'
import { createInitialFavoritesState, favoritesReducer } from '../src/context/favoritesState.js'
import {
  filterFavoriteDestinations,
  getFavoriteButtonState,
  getFavoritesViewState,
} from '../src/utils/favoritesViewState.js'

test('carga ids y limpia el estado al cambiar o cerrar sesión', () => {
  const loaded = favoritesReducer(createInitialFavoritesState(), { type: 'LOAD_SUCCESS', ids: [1, '2'] })
  assert.deepEqual([...loaded.favoriteIds], ['1', '2'])
  assert.equal(loaded.loading, false)

  const reset = favoritesReducer(loaded, { type: 'RESET' })
  assert.equal(reset.favoriteIds.size, 0)
  assert.equal(reset.pendingIds.size, 0)
  assert.equal(reset.notice, null)
})

test('mantiene una mutación pendiente hasta su confirmación', () => {
  const initial = createInitialFavoritesState()
  const pending = favoritesReducer(initial, { type: 'MUTATION_START', destinationId: 8 })
  assert.equal(pending.pendingIds.has('8'), true)
  assert.equal(initial.pendingIds.has('8'), false)

  const added = favoritesReducer(pending, { type: 'ADD_SUCCESS', destinationId: 8, notice: { type: 'success' } })
  assert.equal(added.favoriteIds.has('8'), true)
  assert.equal(added.pendingIds.has('8'), false)

  const removed = favoritesReducer(added, { type: 'REMOVE_SUCCESS', destinationId: 8 })
  assert.equal(removed.favoriteIds.has('8'), false)
  assert.equal(removed.pendingIds.has('8'), false)
})

test('un fallo conserva favoritos confirmados y habilita un reintento visual', () => {
  const initial = {
    ...createInitialFavoritesState(),
    favoriteIds: new Set(['3']),
    pendingIds: new Set(['3']),
  }
  const notice = { type: 'error', retryable: true }
  const failed = favoritesReducer(initial, { type: 'MUTATION_FAILURE', destinationId: 3, notice })

  assert.equal(failed.favoriteIds.has('3'), true)
  assert.equal(failed.pendingIds.has('3'), false)
  assert.equal(failed.notice, notice)
})

test('expone estados accesibles y bloquea el botón durante restauración o mutación', () => {
  const button = getFavoriteButtonState({
    destinationName: 'Millpu',
    isFavorite: true,
    pending: true,
    authLoading: false,
  })
  assert.equal(button.ariaPressed, true)
  assert.match(button.ariaLabel, /Quitar Millpu/)
  assert.equal(button.disabled, true)

  assert.equal(getFavoritesViewState({ authLoading: true }), 'auth-loading')
  assert.equal(getFavoritesViewState({ authLoading: false, user: null }), 'restricted')
  assert.equal(getFavoritesViewState({ authLoading: false, user: {}, favoritesLoading: true }), 'loading')
  assert.equal(getFavoritesViewState({ authLoading: false, user: {}, error: new Error('x') }), 'error')
  assert.equal(getFavoritesViewState({ authLoading: false, user: {}, favoriteCount: 0 }), 'empty')
  assert.equal(getFavoritesViewState({ authLoading: false, user: {}, favoriteCount: 2 }), 'ready')
})

test('filtra el catálogo sin alterar su orden', () => {
  const destinations = [{ id: 1 }, { id: 2 }, { id: 3 }]
  assert.deepEqual(filterFavoriteDestinations(destinations, new Set(['1', '3'])), [destinations[0], destinations[2]])
})

