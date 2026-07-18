import { validateRecommendationPreferences } from '../utils/recommendationPreferences.js'

export const RECOMMENDATION_PREFERENCE_ERROR_CODES = Object.freeze({
  AUTH_REQUIRED: 'RECOMMENDATION_PREFERENCE_AUTH_REQUIRED',
  UNAVAILABLE: 'RECOMMENDATION_PREFERENCE_UNAVAILABLE',
  INVALID: 'RECOMMENDATION_PREFERENCE_INVALID',
  SESSION_EXPIRED: 'RECOMMENDATION_PREFERENCE_SESSION_EXPIRED',
  FORBIDDEN: 'RECOMMENDATION_PREFERENCE_FORBIDDEN',
  NETWORK: 'RECOMMENDATION_PREFERENCE_NETWORK_ERROR',
  UNKNOWN: 'RECOMMENDATION_PREFERENCE_UNKNOWN_ERROR',
})

export class RecommendationPreferenceServiceError extends Error {
  constructor(code, cause) { super(code); this.name = 'RecommendationPreferenceServiceError'; this.code = code; this.cause = cause }
}

function normalizeError(error) {
  if (error instanceof RecommendationPreferenceServiceError) return error
  if (error?.code === 'PGRST301' || error?.status === 401) return new RecommendationPreferenceServiceError(RECOMMENDATION_PREFERENCE_ERROR_CODES.SESSION_EXPIRED, error)
  if (error?.code === '42501' || error?.status === 403) return new RecommendationPreferenceServiceError(RECOMMENDATION_PREFERENCE_ERROR_CODES.FORBIDDEN, error)
  if (error?.code === '23514' || error?.code === '22P02') return new RecommendationPreferenceServiceError(RECOMMENDATION_PREFERENCE_ERROR_CODES.INVALID, error)
  if (error instanceof TypeError || String(error?.message ?? '').toLowerCase().includes('fetch')) return new RecommendationPreferenceServiceError(RECOMMENDATION_PREFERENCE_ERROR_CODES.NETWORK, error)
  return new RecommendationPreferenceServiceError(RECOMMENDATION_PREFERENCE_ERROR_CODES.UNKNOWN, error)
}

function requireClient(client, configured) {
  if (!configured || !client) throw new RecommendationPreferenceServiceError(RECOMMENDATION_PREFERENCE_ERROR_CODES.UNAVAILABLE)
}

function requireUser(userId) {
  if (!userId) throw new RecommendationPreferenceServiceError(RECOMMENDATION_PREFERENCE_ERROR_CODES.AUTH_REQUIRED)
}

function toRow(userId, input) {
  const validation = validateRecommendationPreferences(input)
  if (!validation.valid) throw new RecommendationPreferenceServiceError(RECOMMENDATION_PREFERENCE_ERROR_CODES.INVALID, validation.errors)
  return {
    user_id: userId,
    tourism_type: validation.values.tourismType,
    days: validation.values.days,
    budget: validation.values.budget,
    activity_level: validation.values.activityLevel,
    travel_party: validation.values.travelParty,
  }
}

function fromRow(row) {
  if (!row) return null
  return {
    tourismType: row.tourism_type,
    days: Number(row.days),
    budget: row.budget,
    activityLevel: row.activity_level,
    travelParty: row.travel_party,
  }
}

async function unwrap(request) {
  try {
    const { data, error } = await request
    if (error) throw error
    return data
  } catch (error) { throw normalizeError(error) }
}

export function createRecommendationPreferenceService(client, configured = true) {
  return {
    async fetchOwnPreferences(userId) {
      requireClient(client, configured); requireUser(userId)
      const data = await unwrap(client.from('user_recommendation_preferences').select('tourism_type, days, budget, activity_level, travel_party').eq('user_id', userId).maybeSingle())
      return fromRow(data)
    },
    async saveOwnPreferences(userId, preferences) {
      requireClient(client, configured); requireUser(userId)
      const row = toRow(userId, preferences)
      const data = await unwrap(client.from('user_recommendation_preferences').upsert(row, { onConflict: 'user_id' }).select('tourism_type, days, budget, activity_level, travel_party').eq('user_id', userId).maybeSingle())
      return fromRow(data)
    },
    async deleteOwnPreferences(userId) {
      requireClient(client, configured); requireUser(userId)
      await unwrap(client.from('user_recommendation_preferences').delete().eq('user_id', userId).select('user_id'))
      return { userId }
    },
  }
}
