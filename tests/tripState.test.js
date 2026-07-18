import { test } from 'vitest'
import assert from 'node:assert/strict'
import { hasItemsAfterDay, moveTripItem, normalizeTripItems } from '../src/utils/tripState.js'

const items = [
  { id: 'a', day_number: 1, position: 0 }, { id: 'b', day_number: 1, position: 1 }, { id: 'c', day_number: 2, position: 0 },
]

test('normaliza posiciones por día sin alterar el orden relativo', () => {
  const result = normalizeTripItems([{ id: 'b', day_number: 1, position: 9 }, { id: 'a', day_number: 1, position: 2 }], 1)
  assert.deepEqual(result.map(({ id, position }) => [id, position]), [['a', 0], ['b', 1]])
})

test('mueve dentro del día y entre días compactando ambas listas', () => {
  assert.deepEqual(moveTripItem(items, 2, 'b', 1, 0).map((item) => item.id), ['b', 'a', 'c'])
  const moved = moveTripItem(items, 2, 'a', 2, 1)
  assert.deepEqual(moved.map(({ id, day_number, position }) => [id, day_number, position]), [['b', 1, 0], ['c', 2, 0], ['a', 2, 1]])
})

test('detecta destinos incompatibles al reducir la duración', () => {
  assert.equal(hasItemsAfterDay(items, 1), true)
  assert.equal(hasItemsAfterDay(items, 2), false)
})

