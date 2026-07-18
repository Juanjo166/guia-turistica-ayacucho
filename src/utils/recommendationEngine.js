import { RECOMMENDATION_LIMIT, RECOMMENDATION_RULES, RECOMMENDATION_WEIGHTS } from '../data/recommendationRules.js'
import { getPreferenceLabel, validateRecommendationPreferences } from './recommendationPreferences.js'

const FACTORS = Object.freeze(['tourismType', 'budget', 'activityLevel', 'travelParty', 'days', 'fallback'])

function matchesTourism(rule, value) {
  return value === 'mixed' ? rule.tourismTypes.length >= 2 : rule.tourismTypes.includes(value)
}

function reasonFor(field, preferences) {
  if (field === 'tourismType') return preferences.tourismType === 'mixed'
    ? 'Combina distintos tipos de experiencias para un viaje variado.'
    : `Encaja con tu interés por ${getPreferenceLabel('tourismType', preferences.tourismType).toLocaleLowerCase('es-PE')}.`
  if (field === 'budget') return `Se adapta a un presupuesto ${getPreferenceLabel('budget', preferences.budget).toLocaleLowerCase('es-PE')}.`
  if (field === 'activityLevel') return `Su visita es compatible con un ritmo ${getPreferenceLabel('activityLevel', preferences.activityLevel).toLocaleLowerCase('es-PE')}.`
  if (field === 'travelParty') return `Es una opción adecuada para ${getPreferenceLabel('travelParty', preferences.travelParty).toLocaleLowerCase('es-PE')}.`
  return `Encaja en una escapada de ${getPreferenceLabel('days', preferences.days).toLocaleLowerCase('es-PE')}.`
}

function scoreRule(rule, preferences) {
  const matches = {
    tourismType: matchesTourism(rule, preferences.tourismType),
    budget: rule.budgetLevels.includes(preferences.budget),
    activityLevel: rule.activityLevels.includes(preferences.activityLevel),
    travelParty: rule.travelParties.includes(preferences.travelParty),
    days: rule.suitableDays.includes(preferences.days),
  }
  const matchedFactors = Object.keys(matches).filter((field) => matches[field])
  const score = matchedFactors.reduce((total, field) => total + RECOMMENDATION_WEIGHTS[field], 0)
  const reasonOrder = ['tourismType', 'activityLevel', 'travelParty', 'budget', 'days']
  const reasons = reasonOrder.filter((field) => matches[field]).slice(0, 3).map((field) => reasonFor(field, preferences))
  return {
    destinationId: rule.destinationId,
    score,
    reasons: reasons.length ? reasons : ['Es una alternativa cercana cuando no hay una coincidencia exacta.'],
    matchedFactors: reasons.length ? matchedFactors : ['fallback'],
    priority: rule.priority,
  }
}

export function recommendWithLocalRules(preferences, destinations, limit = RECOMMENDATION_LIMIT) {
  const validation = validateRecommendationPreferences(preferences)
  if (!validation.valid) throw Object.assign(new Error('RECOMMENDATION_PREFERENCES_INVALID'), { code: 'RECOMMENDATION_PREFERENCES_INVALID', details: validation.errors })
  const catalogIds = new Set((destinations ?? []).map(({ id }) => String(id)))
  return RECOMMENDATION_RULES
    .filter((rule) => catalogIds.has(rule.destinationId))
    .map((rule) => scoreRule(rule, validation.values))
    .sort((first, second) => second.score - first.score || second.priority - first.priority || first.destinationId.localeCompare(second.destinationId))
    .slice(0, Math.max(0, Math.min(Number(limit) || RECOMMENDATION_LIMIT, RECOMMENDATION_LIMIT)))
    .map(({ priority: _priority, ...recommendation }) => recommendation)
}

export function reconcileRecommendations(providerResult, destinations, limit = RECOMMENDATION_LIMIT) {
  const catalog = new Map((destinations ?? []).map((destination) => [String(destination.id), destination]))
  const seen = new Set()
  const recommendations = []
  for (const candidate of providerResult?.recommendations ?? []) {
    const destinationId = String(candidate?.destinationId ?? '')
    if (!destinationId || seen.has(destinationId) || !catalog.has(destinationId) || !Number.isFinite(candidate?.score)) continue
    const reasons = [...new Set((candidate.reasons ?? []).filter((reason) => typeof reason === 'string' && reason.trim()).map((reason) => reason.trim().slice(0, 180)))].slice(0, 3)
    if (!reasons.length) continue
    const matchedFactors = [...new Set((candidate.matchedFactors ?? []).filter((factor) => FACTORS.includes(factor)))]
    seen.add(destinationId)
    recommendations.push({ destinationId, score: candidate.score, reasons, matchedFactors, destination: catalog.get(destinationId) })
    if (recommendations.length >= limit) break
  }
  return { provider: String(providerResult?.provider ?? 'unknown').slice(0, 60), recommendations }
}
