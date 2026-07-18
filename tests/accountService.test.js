import { test } from 'vitest'
import assert from 'node:assert/strict'
import { ACCOUNT_ERROR_CODES, createAccountService } from '../src/api/accountServiceCore.js'

function query(result, calls, table) {
  const value = {
    select: (columns, options) => { calls.push(['select', table, columns, options]); return value },
    update: (payload) => { calls.push(['update', table, payload]); return value },
    eq: (column, expected) => { calls.push(['eq', table, column, expected]); return value },
    order: () => value,
    limit: (amount) => { calls.push(['limit', table, amount]); return value },
    maybeSingle: () => Promise.resolve(result),
    then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  }
  return value
}

function createMock({ results = {}, storageResult = { data: { path: 'user-1/avatar.png' }, error: null } } = {}) {
  const calls = []
  const bucket = {
    upload: (path, file, options) => { calls.push(['upload', path, file.type, options]); return Promise.resolve(storageResult) },
    getPublicUrl: (path) => ({ data: { publicUrl: `https://project.supabase.co/storage/v1/object/public/avatars/${path}` } }),
    remove: (paths) => { calls.push(['remove', paths]); return Promise.resolve({ data: paths, error: null }) },
    download: (path) => { calls.push(['download', path]); return Promise.resolve({ data: { type: 'image/png', size: 90 }, error: null }) },
  }
  return {
    calls,
    client: {
      from: (table) => query(results[table] ?? { data: [], count: 0, error: null }, calls, table),
      storage: { from: (name) => { calls.push(['bucket', name]); return bucket } },
    },
  }
}

test('obtiene conteos exactos propios y reseñas recientes limitadas', async () => {
  const { client, calls } = createMock({ results: {
    favorites: { data: null, count: 3, error: null },
    reviews: { data: [{ id: 'r1' }], count: 2, error: null },
    trip_plans: { data: null, count: 1, error: null },
  } })
  const result = await createAccountService(client).fetchAccountSummary('user-1', 5)
  assert.deepEqual(result.counts, { favorites: 3, reviews: 2, trips: 1 })
  assert.deepEqual(result.recentReviews, [{ id: 'r1' }])
  assert.equal(calls.filter(([method, , , options]) => method === 'select' && options?.count === 'exact' && options?.head).length, 3)
  assert.equal(calls.filter(([method, , column, expected]) => method === 'eq' && column === 'user_id' && expected === 'user-1').length, 4)
  assert.ok(calls.some(([method, table, amount]) => method === 'limit' && table === 'reviews' && amount === 5))
})

test('actualiza solo nombre y URL del perfil filtrando por el usuario', async () => {
  const profile = { id: 'user-1', full_name: 'María Quispe', avatar_url: 'https://avatar', created_at: '2026-01-01' }
  const { client, calls } = createMock({ results: { profiles: { data: profile, error: null } } })
  assert.deepEqual(await createAccountService(client).updateOwnProfile('user-1', { fullName: '  María   Quispe ', avatarUrl: 'https://avatar' }), profile)
  assert.ok(calls.some(([method, table, payload]) => method === 'update' && table === 'profiles' && payload.full_name === 'María Quispe' && Object.keys(payload).length === 2))
  assert.ok(calls.some(([method, table, column, expected]) => method === 'eq' && table === 'profiles' && column === 'id' && expected === 'user-1'))
})

test('sube el avatar con upsert a una ruta estable propia y permite retirarlo', async () => {
  const { client, calls } = createMock()
  const service = createAccountService(client)
  const result = await service.uploadOwnAvatar('user-1', { type: 'image/png', size: 100 })
  assert.equal(result.path, 'user-1/avatar.png')
  assert.match(result.publicUrl, /avatars\/user-1\/avatar\.png\?v=\d+$/)
  assert.ok(calls.some(([method, path, , options]) => method === 'upload' && path === 'user-1/avatar.png' && options.upsert === true && options.contentType === 'image/png'))
  await service.removeOwnAvatar('user-1', result.path)
  await assert.rejects(service.removeOwnAvatar('user-1', 'user-2/avatar.png'), (error) => error.code === ACCOUNT_ERROR_CODES.FORBIDDEN)
})

test('respalda y restaura el objeto anterior para compensar un fallo parcial', async () => {
  const { client, calls } = createMock()
  const service = createAccountService(client)
  const url = 'https://project.supabase.co/storage/v1/object/public/avatars/user-1/avatar.png?v=old'
  const backup = await service.backupOwnAvatar('user-1', url)
  assert.equal(backup.path, 'user-1/avatar.png')
  await service.restoreOwnAvatar('user-1', backup)
  assert.ok(calls.some(([method, path]) => method === 'download' && path === 'user-1/avatar.png'))
  assert.ok(calls.some(([method, path, , options]) => method === 'upload' && path === 'user-1/avatar.png' && options.upsert))
  assert.equal(await service.backupOwnAvatar('user-1', 'https://example.com/avatar.png'), null)
})

test('traduce sesión, permisos, red, Storage y configuración ausente', async () => {
  const cases = [
    [{ status: 401 }, ACCOUNT_ERROR_CODES.SESSION_EXPIRED],
    [{ code: '42501' }, ACCOUNT_ERROR_CODES.FORBIDDEN],
    [new TypeError('fetch failed'), ACCOUNT_ERROR_CODES.NETWORK],
  ]
  for (const [error, code] of cases) {
    const { client } = createMock({ results: { favorites: { data: null, error } } })
    await assert.rejects(createAccountService(client).fetchAccountSummary('user-1'), (caught) => caught.code === code)
  }
  await assert.rejects(createAccountService(null, false).fetchAccountSummary('user-1'), (error) => error.code === ACCOUNT_ERROR_CODES.UNAVAILABLE)
  await assert.rejects(createAccountService(createMock().client).fetchAccountSummary(null), (error) => error.code === ACCOUNT_ERROR_CODES.AUTH_REQUIRED)
})

