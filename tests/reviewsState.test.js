import { test } from 'vitest'
import assert from 'node:assert/strict'
import {
  calculateReviewStats,
  createInitialReviewsState,
  isReviewScopeCurrent,
  reviewsReducer,
  sortReviews,
} from '../src/utils/reviewsState.js'

const first = { id: 'a', rating: 3, updated_at: '2026-07-14T10:00:00Z' }
const second = { id: 'b', rating: 5, updated_at: '2026-07-15T10:00:00Z' }

test('calcula promedio, total y estado sin calificaciones', () => {
  assert.deepEqual(calculateReviewStats([]), { averageRating: null, reviewCount: 0 })
  assert.deepEqual(calculateReviewStats([first, second]), { averageRating: 4, reviewCount: 2 })
  assert.deepEqual(calculateReviewStats([{ rating: 4 }, { rating: 5 }]), { averageRating: 4.5, reviewCount: 2 })
})

test('ordena por actualización descendente sin mutar la entrada', () => {
  const input = [first, second]
  assert.deepEqual(sortReviews(input).map(({ id }) => id), ['b', 'a'])
  assert.deepEqual(input.map(({ id }) => id), ['a', 'b'])
})

test('carga lista, métricas y reseña propia de forma atómica', () => {
  const state = reviewsReducer(createInitialReviewsState(), { type: 'LOAD_START' })
  const loaded = reviewsReducer(state, {
    type: 'LOAD_SUCCESS',
    reviews: [first, second],
    stats: { averageRating: 4, reviewCount: 2 },
    ownReview: second,
  })
  assert.equal(loaded.loading, false)
  assert.equal(loaded.ownReview.id, 'b')
  assert.deepEqual(loaded.reviews.map(({ id }) => id), ['b', 'a'])
})

test('creación y edición confirmadas actualizan lista y métricas sin duplicar', () => {
  const initial = { ...createInitialReviewsState(), reviews: [first], stats: calculateReviewStats([first]), submitting: true }
  const created = reviewsReducer(initial, { type: 'SUBMIT_SUCCESS', review: second, notice: { type: 'success' } })
  assert.deepEqual(created.stats, { averageRating: 4, reviewCount: 2 })
  assert.equal(created.ownReview.id, 'b')

  const editedReview = { ...second, rating: 4, updated_at: '2026-07-16T10:00:00Z' }
  const edited = reviewsReducer(created, { type: 'SUBMIT_SUCCESS', review: editedReview })
  assert.deepEqual(edited.stats, { averageRating: 3.5, reviewCount: 2 })
  assert.equal(edited.reviews.filter(({ id }) => id === 'b').length, 1)
})

test('eliminación confirmada recalcula y un fallo conserva contenido', () => {
  const populated = { ...createInitialReviewsState(), reviews: [first, second], ownReview: second, stats: calculateReviewStats([first, second]) }
  const pending = reviewsReducer(populated, { type: 'DELETE_START' })
  const failed = reviewsReducer(pending, { type: 'DELETE_FAILURE', notice: { type: 'error' } })
  assert.equal(failed.reviews.length, 2)
  assert.equal(failed.ownReview.id, 'b')

  const deleted = reviewsReducer(pending, { type: 'DELETE_SUCCESS', reviewId: 'b', notice: { type: 'success' } })
  assert.deepEqual(deleted.stats, { averageRating: 3, reviewCount: 1 })
  assert.equal(deleted.ownReview, null)
})

test('RESET limpia datos privados al cambiar sesión o destino', () => {
  const populated = { ...createInitialReviewsState(), reviews: [second], ownReview: second, notice: { type: 'success' } }
  assert.deepEqual(reviewsReducer(populated, { type: 'RESET' }), createInitialReviewsState())
})

test('ignora respuestas tardías si cambia solicitud, destino o usuario', () => {
  const expected = { requestId: 3, destinationId: 'millpu', userId: 'user-a' }
  assert.equal(isReviewScopeCurrent(expected, { ...expected }), true)
  assert.equal(isReviewScopeCurrent(expected, { ...expected, requestId: 4 }), false)
  assert.equal(isReviewScopeCurrent(expected, { ...expected, destinationId: 'wari' }), false)
  assert.equal(isReviewScopeCurrent(expected, { ...expected, userId: 'user-b' }), false)
})

