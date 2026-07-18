import { test } from 'vitest'
import assert from 'node:assert/strict'
import { mockDestinations } from '../src/data/mockDestinations.js'
import { RECOMMENDATION_LIMIT, RECOMMENDATION_RULES, RECOMMENDATION_WEIGHTS } from '../src/data/recommendationRules.js'
import { recommendWithLocalRules, reconcileRecommendations } from '../src/utils/recommendationEngine.js'

const nature = { tourismType: 'nature', days: 2, budget: 'medium', activityLevel: 'high', travelParty: 'couple' }

test('usa los pesos especificados y el tipo de turismo tiene mayor peso individual', () => {
  assert.deepEqual(RECOMMENDATION_WEIGHTS, { tourismType: 40, budget: 20, activityLevel: 20, travelParty: 15, days: 5 })
  assert.ok(RECOMMENDATION_WEIGHTS.tourismType > Math.max(RECOMMENDATION_WEIGHTS.budget, RECOMMENDATION_WEIGHTS.activityLevel, RECOMMENDATION_WEIGHTS.travelParty, RECOMMENDATION_WEIGHTS.days))
})

test('genera resultados deterministas, limitados y sin mutar entradas', () => {
  const preferences = structuredClone(nature)
  const catalog = structuredClone(mockDestinations)
  const before = structuredClone(catalog)
  const first = recommendWithLocalRules(preferences, catalog)
  const second = recommendWithLocalRules(preferences, catalog)
  assert.deepEqual(first, second)
  assert.equal(first.length, RECOMMENDATION_LIMIT)
  assert.equal(first[0].destinationId, 'millpu')
  assert.deepEqual(catalog, before)
  assert.deepEqual(preferences, nature)
  for (let index = 1; index < first.length; index += 1) assert.ok(first[index - 1].score >= first[index].score)
})

test('cada explicación corresponde a factores coincidentes y se limita a tres', () => {
  const results = recommendWithLocalRules(nature, mockDestinations)
  for (const result of results) {
    assert.ok(result.reasons.length >= 1 && result.reasons.length <= 3)
    assert.ok(result.matchedFactors.length >= 1)
  }
  assert.match(results[0].reasons.join(' '), /naturaleza|ritmo activo|pareja/i)
})

test('explica de forma honesta una alternativa sin coincidencias', () => {
  const preferences = { tourismType: 'architecture', days: 1, budget: 'low', activityLevel: 'low', travelParty: 'family' }
  const result = recommendWithLocalRules(preferences, [{ id: 'millpu' }])[0]
  assert.deepEqual(result.matchedFactors, ['fallback'])
  assert.match(result.reasons[0], /alternativa cercana/i)
})

test('todos los descriptores usan ids únicos presentes en el catálogo', () => {
  const ids = RECOMMENDATION_RULES.map(({ destinationId }) => destinationId)
  const catalogIds = new Set(mockDestinations.map(({ id }) => String(id)))
  assert.equal(new Set(ids).size, ids.length)
  assert.deepEqual(ids.filter((id) => !catalogIds.has(id)), [])
  for (const rule of RECOMMENDATION_RULES) assert.deepEqual(Object.keys(rule).sort(), ['activityLevels', 'budgetLevels', 'destinationId', 'priority', 'suitableDays', 'tourismTypes', 'travelParties'].sort())
})

test('reconcilia catálogo y descarta duplicados, ids ajenos y motivos inválidos', () => {
  const validCandidate = { destinationId: 'millpu', score: 90, reasons: ['Coincide', 'Coincide'], matchedFactors: ['tourismType', 'inventado'] }
  const result = reconcileRecommendations({ provider: 'remote-test', recommendations: [validCandidate, validCandidate, { destinationId: 'no-existe', score: 100, reasons: ['X'] }, { destinationId: 'wari', score: Number.NaN, reasons: ['X'] }, { destinationId: 'quinua', score: 20, reasons: [] }] }, mockDestinations)
  assert.equal(result.provider, 'remote-test')
  assert.equal(result.recommendations.length, 1)
  assert.equal(result.recommendations[0].destination.name, 'Aguas Turquesas de Millpu')
  assert.deepEqual(result.recommendations[0].reasons, ['Coincide'])
  assert.deepEqual(result.recommendations[0].matchedFactors, ['tourismType'])
})

