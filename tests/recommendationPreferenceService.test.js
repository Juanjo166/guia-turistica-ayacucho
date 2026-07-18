import { test } from 'vitest'
import assert from 'node:assert/strict'
import { RECOMMENDATION_PREFERENCE_ERROR_CODES, createRecommendationPreferenceService } from '../src/api/recommendationPreferenceServiceCore.js'

function query(result, calls) {
  const value = {
    select: (...args) => { calls.push(['select', ...args]); return value }, eq: (...args) => { calls.push(['eq', ...args]); return value },
    upsert: (...args) => { calls.push(['upsert', ...args]); return value }, delete: () => { calls.push(['delete']); return value },
    maybeSingle: () => Promise.resolve(result), then: (resolve, reject) => Promise.resolve(result).then(resolve, reject),
  }
  return value
}
function mock(result) { const calls = []; return { calls, client: { from: (table) => { calls.push(['from', table]); return query(result, calls) } } } }
const row = { tourism_type: 'culture', days: 2, budget: 'medium', activity_level: 'moderate', travel_party: 'family' }
const values = { tourismType: 'culture', days: 2, budget: 'medium', activityLevel: 'moderate', travelParty: 'family' }

test('lee preferencias propias y normaliza columnas', async () => {
  const { client, calls } = mock({ data: row, error: null })
  assert.deepEqual(await createRecommendationPreferenceService(client).fetchOwnPreferences('user-1'), values)
  assert.ok(calls.some(([method, column, expected]) => method === 'eq' && column === 'user_id' && expected === 'user-1'))
})

test('upsert guarda solo valores enumerados y filtra por usuario', async () => {
  const { client, calls } = mock({ data: row, error: null })
  assert.deepEqual(await createRecommendationPreferenceService(client).saveOwnPreferences('user-1', values), values)
  const payload = calls.find(([method]) => method === 'upsert')[1]
  assert.deepEqual(payload, { user_id: 'user-1', tourism_type: 'culture', days: 2, budget: 'medium', activity_level: 'moderate', travel_party: 'family' })
  assert.equal(Object.keys(payload).length, 6)
})

test('elimina solo la fila propia y rechaza sesión o valores inválidos', async () => {
  const { client, calls } = mock({ data: [{ user_id: 'user-1' }], error: null })
  assert.deepEqual(await createRecommendationPreferenceService(client).deleteOwnPreferences('user-1'), { userId: 'user-1' })
  assert.ok(calls.some(([method, column, expected]) => method === 'eq' && column === 'user_id' && expected === 'user-1'))
  await assert.rejects(createRecommendationPreferenceService(client).fetchOwnPreferences(null), (error) => error.code === RECOMMENDATION_PREFERENCE_ERROR_CODES.AUTH_REQUIRED)
  await assert.rejects(createRecommendationPreferenceService(client).saveOwnPreferences('user-1', { ...values, days: 4 }), (error) => error.code === RECOMMENDATION_PREFERENCE_ERROR_CODES.INVALID)
})

test('traduce RLS, sesión, red y configuración ausente', async () => {
  for (const [raw, code] of [[{ code: '42501' }, RECOMMENDATION_PREFERENCE_ERROR_CODES.FORBIDDEN], [{ status: 401 }, RECOMMENDATION_PREFERENCE_ERROR_CODES.SESSION_EXPIRED], [new TypeError('fetch failed'), RECOMMENDATION_PREFERENCE_ERROR_CODES.NETWORK]]) {
    const { client } = mock({ data: null, error: raw })
    await assert.rejects(createRecommendationPreferenceService(client).fetchOwnPreferences('user-1'), (error) => error.code === code)
  }
  await assert.rejects(createRecommendationPreferenceService(null, false).fetchOwnPreferences('user-1'), (error) => error.code === RECOMMENDATION_PREFERENCE_ERROR_CODES.UNAVAILABLE)
})

