import { test } from 'vitest'
import assert from 'node:assert/strict'
import {
  AYACUCHO_MAP_CENTER,
  buildDirectionsUrl,
  hasValidCoordinates,
  normalizeDestinationCoordinates,
  parseCoordinate,
  splitDestinationsByCoordinates,
} from '../src/utils/mapCoordinates.js'
import { getMockDestinations } from '../src/data/mockDestinations.js'

test('define un centro inicial válido en Ayacucho', () => {
  assert.equal(AYACUCHO_MAP_CENTER.length, 2)
  assert.equal(hasValidCoordinates({ latitude: AYACUCHO_MAP_CENTER[0], longitude: AYACUCHO_MAP_CENTER[1] }), true)
})

test('normaliza números y strings dentro de rango', () => {
  assert.equal(parseCoordinate('-13.16', -90, 90), -13.16)
  assert.deepEqual(normalizeDestinationCoordinates({ id: 'a', latitude: '-13.16', longitude: '-74.22' }), {
    id: 'a', latitude: -13.16, longitude: -74.22,
  })
})

test('rechaza valores ausentes, no finitos y fuera de rango', () => {
  for (const value of [null, undefined, '', 'no-numero', Infinity, -91, 91]) assert.equal(parseCoordinate(value, -90, 90), null)
  assert.equal(hasValidCoordinates({ latitude: -13, longitude: 181 }), false)
  assert.deepEqual(normalizeDestinationCoordinates({ id: 'a', latitude: -13, longitude: null }), { id: 'a', latitude: null, longitude: null })
})

test('separa destinos representables y omitidos sin alterar el orden', () => {
  const destinations = [{ id: 'a', latitude: -13, longitude: -74 }, { id: 'b', latitude: null, longitude: null }]
  const result = splitDestinationsByCoordinates(destinations)
  assert.deepEqual(result.valid.map(({ id }) => id), ['a'])
  assert.deepEqual(result.omitted.map(({ id }) => id), ['b'])
})

test('los ocho destinos locales tienen pares de coordenadas válidos', () => {
  const destinations = getMockDestinations()
  assert.equal(destinations.length, 8)
  assert.equal(destinations.every(hasValidCoordinates), true)
})

test('genera una URL HTTPS de OpenStreetMap sin geolocalizar al usuario', () => {
  const url = new URL(buildDirectionsUrl({ latitude: -13.16, longitude: -74.22 }))
  assert.equal(url.origin, 'https://www.openstreetmap.org')
  assert.equal(url.pathname, '/directions')
  assert.equal(url.searchParams.get('engine'), 'fossgis_osrm_car')
  assert.equal(url.searchParams.get('route'), ';-13.16,-74.22')
  assert.equal(buildDirectionsUrl({ latitude: 'x', longitude: -74 }), null)
})

