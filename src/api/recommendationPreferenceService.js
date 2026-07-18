import { isSupabaseConfigured, supabase } from './supabaseClient.js'
import { createRecommendationPreferenceService } from './recommendationPreferenceServiceCore.js'

const service = createRecommendationPreferenceService(supabase, isSupabaseConfigured)

export const fetchOwnRecommendationPreferences = service.fetchOwnPreferences
export const saveOwnRecommendationPreferences = service.saveOwnPreferences
export const deleteOwnRecommendationPreferences = service.deleteOwnPreferences
