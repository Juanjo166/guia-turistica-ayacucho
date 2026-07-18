import { test } from 'vitest'
import assert from 'node:assert/strict'
import { mockDestinations } from '../src/data/mockDestinations.js'
import { createLocalRecommendationProvider, createRecommendationProvider, withRecommendationTimeout } from '../src/api/recommendationProvider.js'

const preferences = { tourismType: 'history', days: 1, budget: 'low', activityLevel: 'moderate', travelParty: 'group' }

test('el adaptador local cumple el contrato sin APIs externas', async () => {
  const provider = createLocalRecommendationProvider()
  const result = await provider.recommend({ preferences, destinations: mockDestinations, signal: new AbortController().signal })
  assert.equal(result.provider, 'local-rules')
  assert.ok(result.recommendations.length > 0)
  assert.doesNotMatch(createLocalRecommendationProvider.toString(), /fetch\s*\(/)
})

test('rechaza una solicitud cancelada y proveedor no configurado', async () => {
  const controller = new AbortController(); controller.abort()
  await assert.rejects(createLocalRecommendationProvider().recommend({ preferences, destinations: mockDestinations, signal: controller.signal }), (error) => error.code === 'RECOMMENDATION_ABORTED')
  await assert.rejects(createRecommendationProvider('remote-not-configured').recommend({}), (error) => error.code === 'RECOMMENDATION_PROVIDER_UNAVAILABLE')
})

test('aplica timeout incluso si un proveedor futuro no atiende la señal', async () => {
  const provider = withRecommendationTimeout({ name: 'slow', recommend: () => new Promise(() => {}) }, 5)
  await assert.rejects(provider.recommend({}), (error) => error.code === 'RECOMMENDATION_TIMEOUT')
})

