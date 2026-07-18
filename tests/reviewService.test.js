import { test } from 'vitest'
import assert from 'node:assert/strict'
import {
  REVIEW_ERROR_CODES,
  ReviewServiceError,
  createReviewService,
} from '../src/api/reviewServiceCore.js'

function queryResult(result, calls = []) {
  const query = {}
  for (const method of ['select', 'insert', 'update', 'delete', 'eq', 'order']) {
    query[method] = (...args) => {
      calls.push([method, ...args])
      return query
    }
  }
  query.maybeSingle = () => Promise.resolve(result)
  query.then = (resolve, reject) => Promise.resolve(result).then(resolve, reject)
  return query
}

function clientReturning(result, calls = []) {
  return {
    from: (table) => {
      calls.push(['from', table])
      return queryResult(result, calls)
    },
  }
}

const review = {
  id: 'review-1',
  user_id: 'user-1',
  destination_id: 'millpu',
  rating: 5,
  comment: 'Excelente visita.',
  created_at: '2026-07-15T10:00:00Z',
  updated_at: '2026-07-15T10:00:00Z',
}

test('lista únicamente las reseñas públicas del destino en orden', async () => {
  const calls = []
  const service = createReviewService(clientReturning({ data: [review], error: null }, calls))
  assert.deepEqual(await service.fetchReviews('millpu'), [review])
  assert.deepEqual(calls.filter(([method]) => method === 'eq')[0], ['eq', 'destination_id', 'millpu'])
  assert.equal(calls.filter(([method]) => method === 'order').length, 2)
})

test('normaliza las métricas y representa destinos sin reseñas', async () => {
  const populated = createReviewService(clientReturning({ data: { average_rating: '4.5', reviews_count: 2 }, error: null }))
  assert.deepEqual(await populated.fetchReviewStats('millpu'), { averageRating: 4.5, reviewCount: 2 })

  const empty = createReviewService(clientReturning({ data: { average_rating: null, reviews_count: 0 }, error: null }))
  assert.deepEqual(await empty.fetchReviewStats('wari'), { averageRating: null, reviewCount: 0 })
})

test('consulta la reseña propia con usuario y destino', async () => {
  const calls = []
  const service = createReviewService(clientReturning({ data: review, error: null }, calls))
  assert.deepEqual(await service.fetchOwnReview({ userId: 'user-1', destinationId: 'millpu' }), review)
  assert.deepEqual(calls.filter(([method]) => method === 'eq'), [
    ['eq', 'user_id', 'user-1'],
    ['eq', 'destination_id', 'millpu'],
  ])
})

test('crea, edita y elimina filtrando siempre por propiedad', async () => {
  const createCalls = []
  const createService = createReviewService(clientReturning({ data: review, error: null }, createCalls))
  assert.deepEqual(await createService.createReview({ userId: 'user-1', destinationId: 'millpu', rating: 5, comment: '  Excelente visita.  ' }), review)
  assert.deepEqual(createCalls.find(([method]) => method === 'insert')[1], {
    user_id: 'user-1', destination_id: 'millpu', rating: 5, comment: 'Excelente visita.',
  })

  const updateCalls = []
  const updateService = createReviewService(clientReturning({ data: { ...review, rating: 4 }, error: null }, updateCalls))
  await updateService.updateReview({ reviewId: 'review-1', userId: 'user-1', rating: 4, comment: 'Actualizada' })
  assert.deepEqual(updateCalls.filter(([method]) => method === 'eq'), [['eq', 'id', 'review-1'], ['eq', 'user_id', 'user-1']])

  const deleteCalls = []
  const deleteService = createReviewService(clientReturning({ data: { id: 'review-1' }, error: null }, deleteCalls))
  assert.deepEqual(await deleteService.deleteReview({ reviewId: 'review-1', userId: 'user-1' }), { id: 'review-1' })
  assert.deepEqual(deleteCalls.filter(([method]) => method === 'eq'), [['eq', 'id', 'review-1'], ['eq', 'user_id', 'user-1']])
})

test('rechaza mutaciones sin sesión o con datos inválidos antes de consultar', async () => {
  const service = createReviewService(clientReturning({ data: review, error: null }))
  await assert.rejects(
    service.createReview({ userId: null, destinationId: 'millpu', rating: 5, comment: 'Bien' }),
    (error) => error.code === REVIEW_ERROR_CODES.AUTH_REQUIRED,
  )
  await assert.rejects(
    service.createReview({ userId: 'user-1', destinationId: 'millpu', rating: 7, comment: '' }),
    (error) => error.code === REVIEW_ERROR_CODES.INVALID,
  )
})

test('traduce duplicado, FK, RLS, sesión, red y configuración', async () => {
  const cases = [
    [{ code: '23505' }, REVIEW_ERROR_CODES.DUPLICATE],
    [{ code: '23503' }, REVIEW_ERROR_CODES.DESTINATION_NOT_FOUND],
    [{ code: '42501' }, REVIEW_ERROR_CODES.FORBIDDEN],
    [{ status: 401 }, REVIEW_ERROR_CODES.SESSION_EXPIRED],
    [new TypeError('fetch failed'), REVIEW_ERROR_CODES.NETWORK],
  ]
  for (const [rawError, expectedCode] of cases) {
    const service = createReviewService(clientReturning({ data: null, error: rawError }))
    await assert.rejects(
      service.fetchReviews('millpu'),
      (error) => error instanceof ReviewServiceError && error.code === expectedCode,
    )
  }

  await assert.rejects(
    createReviewService(null, false).fetchReviews('millpu'),
    (error) => error.code === REVIEW_ERROR_CODES.UNAVAILABLE,
  )
})

