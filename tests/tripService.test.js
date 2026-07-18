import { test } from 'vitest'
import assert from 'node:assert/strict'
import { createTripService, TRIP_ERROR_CODES, validateTripInput } from '../src/api/tripServiceCore.js'

function query(result) {
  const value = { select: () => value, insert: () => value, update: () => value, delete: () => value, eq: () => value, order: () => value, single: () => Promise.resolve(result), then: (resolve, reject) => Promise.resolve(result).then(resolve, reject) }
  return value
}
function client(result) { return { from: () => query(result), rpc: () => Promise.resolve(result) } }

test('valida nombres y duraciones de uno, dos o tres días', () => {
  assert.deepEqual(validateTripInput({ name: '  Ruta cultural ', days: '2' }), { name: 'Ruta cultural', days: 2 })
  for (const days of [1, 2, 3]) assert.equal(validateTripInput({ name: 'Viaje', days }).days, days)
  assert.throws(() => validateTripInput({ name: '', days: 1 }), (error) => error.code === TRIP_ERROR_CODES.INVALID_NAME)
  assert.throws(() => validateTripInput({ name: 'Viaje', days: 4 }), (error) => error.code === TRIP_ERROR_CODES.INVALID_DURATION)
})

test('crea, actualiza y elimina planes filtrados por usuario', async () => {
  const service = createTripService(client({ data: { id: 'plan-1', name: 'Viaje', days: 2 }, error: null }))
  assert.equal((await service.createPlan({ userId: 'user-1', name: 'Viaje', days: 2 })).id, 'plan-1')
  assert.equal((await service.updatePlan({ userId: 'user-1', planId: 'plan-1', name: 'Viaje', days: 2 })).days, 2)
  assert.deepEqual(await service.deletePlan({ userId: 'user-1', planId: 'plan-1' }), { planId: 'plan-1' })
})

test('usa RPC para agregar, quitar y reordenar elementos', async () => {
  const calls = []
  const mock = { from: () => query({ data: [], error: null }), rpc: (name, args) => { calls.push([name, args]); return Promise.resolve({ data: [], error: null }) } }
  const service = createTripService(mock)
  await service.addItem({ userId: 'u', planId: 'p', destinationId: 7, dayNumber: 2 })
  await service.removeItem({ userId: 'u', planId: 'p', itemId: 'i' })
  await service.reorderItems({ userId: 'u', planId: 'p', items: [{ id: 'i', day_number: 1, position: 0, ignored: true }] })
  assert.deepEqual(calls.map(([name]) => name), ['trip_plan_add_item', 'trip_plan_remove_item', 'trip_plan_reorder_items'])
  assert.deepEqual(calls[2][1].p_items, [{ id: 'i', day_number: 1, position: 0 }])
})

test('traduce duplicados, días fuera de rango, conflictos, red y ausencia de sesión', async () => {
  const cases = [[{ code: '23505' }, TRIP_ERROR_CODES.DUPLICATE], [{ message: 'TRIP_DAY_OUT_OF_RANGE' }, TRIP_ERROR_CODES.INVALID_DAY], [{ message: 'TRIP_DAYS_HAVE_ITEMS' }, TRIP_ERROR_CODES.HAS_ITEMS_OUT_OF_RANGE], [new TypeError('fetch failed'), TRIP_ERROR_CODES.NETWORK]]
  for (const [error, code] of cases) await assert.rejects(createTripService(client({ data: null, error })).listPlans('u'), (caught) => caught.code === code)
  await assert.rejects(createTripService(client({ data: [], error: null })).listPlans(null), (caught) => caught.code === TRIP_ERROR_CODES.AUTH_REQUIRED)
})

