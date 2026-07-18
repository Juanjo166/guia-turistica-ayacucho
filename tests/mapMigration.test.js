import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const sql = readFileSync(new URL('../supabase/migrations/202607150004_add_destination_coordinates.sql', import.meta.url), 'utf8')

test('añade coordenadas WGS84 y valida rangos y pares completos', () => {
  assert.match(sql, /add column latitude double precision/)
  assert.match(sql, /add column longitude double precision/)
  assert.match(sql, /latitude between -90 and 90/)
  assert.match(sql, /longitude between -180 and 180/)
  assert.match(sql, /\(latitude is null\) = \(longitude is null\)/)
  assert.match(sql, /alter column latitude set not null/)
  assert.match(sql, /alter column longitude set not null/)
})

test('georreferencia exactamente los ocho destinos iniciales mediante IDs estables', () => {
  for (const id of ['millpu', 'quinua', 'wari', 'vilcashuaman', 'catedral', 'boza-solis', 'santo-domingo', 'acuchimay']) {
    assert.match(sql, new RegExp(`\\('${id}', -?\\d`))
  }
  assert.equal((sql.match(/::double precision, -?\d/g) ?? []).length, 8)
})

test('preserva las políticas y privilegios públicos existentes', () => {
  assert.doesNotMatch(sql, /create policy|drop policy|revoke|grant/i)
  assert.match(sql, /comment on column public\.destinations\.latitude/)
  assert.match(sql, /comment on column public\.destinations\.longitude/)
})

