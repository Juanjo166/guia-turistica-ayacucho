import { test } from 'vitest'
import assert from 'node:assert/strict'
import { RECOMMENDATION_OPTIONS, getPreferenceLabel, samePreferences, validateRecommendationPreferences } from '../src/utils/recommendationPreferences.js'

const valid = { tourismType: 'nature', days: 2, budget: 'medium', activityLevel: 'high', travelParty: 'couple' }

test('acepta todos los valores enumerados y normaliza días a número', () => {
  for (const tourismType of RECOMMENDATION_OPTIONS.tourismType.map(({ value }) => value)) assert.equal(validateRecommendationPreferences({ ...valid, tourismType }).valid, true)
  for (const days of [1, 2, 3]) assert.equal(validateRecommendationPreferences({ ...valid, days: String(days) }).values.days, days)
  for (const field of ['budget', 'activityLevel', 'travelParty']) for (const { value } of RECOMMENDATION_OPTIONS[field]) assert.equal(validateRecommendationPreferences({ ...valid, [field]: value }).valid, true)
})

test('rechaza cada preferencia ausente o fuera del contrato', () => {
  for (const field of Object.keys(valid)) {
    const missing = validateRecommendationPreferences({ ...valid, [field]: '' })
    assert.equal(missing.valid, false)
    assert.ok(missing.errors[field])
    const invalid = validateRecommendationPreferences({ ...valid, [field]: field === 'days' ? 4 : 'otro' })
    assert.equal(invalid.valid, false)
  }
})

test('expone etiquetas y comparación estable para la interfaz', () => {
  assert.equal(getPreferenceLabel('days', 2), '2 días')
  assert.equal(getPreferenceLabel('travelParty', 'family'), 'En familia')
  assert.equal(samePreferences(valid, { ...valid }), true)
  assert.equal(samePreferences(valid, { ...valid, budget: 'low' }), false)
})

