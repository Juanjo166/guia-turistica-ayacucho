const MESSAGES = Object.freeze({
  RECOMMENDATION_PREFERENCES_INVALID: 'Completa las cinco preferencias antes de generar.',
  RECOMMENDATION_ABORTED: 'La generación anterior fue cancelada.',
  RECOMMENDATION_TIMEOUT: 'El recomendador tardó demasiado. Inténtalo nuevamente.',
  RECOMMENDATION_PROVIDER_UNAVAILABLE: 'El recomendador no está disponible en este momento.',
  RECOMMENDATION_PREFERENCE_AUTH_REQUIRED: 'Inicia sesión para guardar tus preferencias.',
  RECOMMENDATION_PREFERENCE_UNAVAILABLE: 'El guardado de preferencias no está disponible.',
  RECOMMENDATION_PREFERENCE_INVALID: 'No pudimos guardar preferencias inválidas.',
  RECOMMENDATION_PREFERENCE_SESSION_EXPIRED: 'Tu sesión terminó. Inicia sesión nuevamente.',
  RECOMMENDATION_PREFERENCE_FORBIDDEN: 'No tienes permiso para guardar estas preferencias.',
  RECOMMENDATION_PREFERENCE_NETWORK_ERROR: 'No pudimos conectar con Supabase. Tus recomendaciones siguen disponibles.',
})

export function translateRecommendationError(error) {
  return MESSAGES[error?.code] ?? 'Ocurrió un error inesperado. Inténtalo nuevamente.'
}
