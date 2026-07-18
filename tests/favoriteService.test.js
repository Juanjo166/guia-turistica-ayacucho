import { test } from 'vitest'
import assert from 'node:assert/strict'
import {
  FAVORITE_ERROR_CODES,
  FavoriteServiceError,
  createFavoriteService,
} from '../src/api/favoriteServiceCore.js'

function queryResult(result) {
  const query = {
    select: () => query,
    insert: () => query,
    delete: () => query,
    eq: () => query,
    order: () => query,
    maybeSingle: () => Promise.resolve(result),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  }
  return query
}

function clientReturning(result) {
  return { from: () => queryResult(result) }
}

test('consulta y normaliza los ids favoritos', async () => {
  const service = createFavoriteService(clientReturning({
    data: [{ destination_id: 7 }, { destination_id: '9' }],
    error: null,
  }))

  assert.deepEqual(await service.fetchFavoriteIds('user-1'), ['7', '9'])
})

test('crea y elimina favoritos con ids normalizados', async () => {
  const service = createFavoriteService(clientReturning({ data: { destination_id: 12 }, error: null }))

  assert.deepEqual(await service.createFavorite({ userId: 'user-1', destinationId: 12 }), {
    destinationId: '12',
    alreadyExisted: false,
  })
  assert.deepEqual(await service.deleteFavorite({ userId: 'user-1', destinationId: 12 }), {
    destinationId: '12',
  })
})

test('trata el conflicto de duplicado como alta idempotente', async () => {
  const service = createFavoriteService(clientReturning({ data: null, error: { code: '23505' } }))

  assert.deepEqual(await service.createFavorite({ userId: 'user-1', destinationId: 4 }), {
    destinationId: '4',
    alreadyExisted: true,
  })
})

test('traduce errores de sesión, referencia, red y configuración', async () => {
  const cases = [
    [{ status: 401 }, FAVORITE_ERROR_CODES.SESSION_EXPIRED],
    [{ code: '23503' }, FAVORITE_ERROR_CODES.DESTINATION_NOT_FOUND],
    [new TypeError('fetch failed'), FAVORITE_ERROR_CODES.NETWORK],
  ]

  for (const [error, expectedCode] of cases) {
    const service = createFavoriteService(clientReturning({ data: null, error }))
    await assert.rejects(
      service.fetchFavoriteIds('user-1'),
      (caught) => caught instanceof FavoriteServiceError && caught.code === expectedCode,
    )
  }

  const unavailable = createFavoriteService(null, false)
  await assert.rejects(
    unavailable.fetchFavoriteIds('user-1'),
    (caught) => caught.code === FAVORITE_ERROR_CODES.UNAVAILABLE,
  )
})

test('bloquea operaciones sin una identidad válida', async () => {
  const service = createFavoriteService(clientReturning({ data: [], error: null }))

  await assert.rejects(
    service.fetchFavoriteIds(null),
    (caught) => caught.code === FAVORITE_ERROR_CODES.AUTH_REQUIRED,
  )
})

