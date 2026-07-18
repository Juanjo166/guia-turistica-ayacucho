import { REVIEW_ERROR_CODES } from '../api/reviewServiceCore.js'

const REVIEW_ERROR_MESSAGES = {
  [REVIEW_ERROR_CODES.AUTH_REQUIRED]: 'Inicia sesión para publicar una reseña.',
  [REVIEW_ERROR_CODES.UNAVAILABLE]: 'Las reseñas no están disponibles en este entorno.',
  [REVIEW_ERROR_CODES.NETWORK]: 'No pudimos guardar tu reseña. Revisa tu conexión e inténtalo nuevamente.',
  [REVIEW_ERROR_CODES.SESSION_EXPIRED]: 'Tu sesión terminó. Inicia sesión nuevamente.',
  [REVIEW_ERROR_CODES.DESTINATION_NOT_FOUND]: 'Este destino ya no está disponible.',
  [REVIEW_ERROR_CODES.DUPLICATE]: 'Ya publicaste una reseña para este destino. Puedes editarla.',
  [REVIEW_ERROR_CODES.INVALID]: 'Revisa la calificación y el comentario antes de continuar.',
  [REVIEW_ERROR_CODES.FORBIDDEN]: 'No tienes permiso para modificar esta reseña.',
  [REVIEW_ERROR_CODES.NOT_FOUND]: 'La reseña ya no está disponible.',
  [REVIEW_ERROR_CODES.UNKNOWN]: 'Ocurrió un problema con tu reseña.',
}

export function translateReviewError(error) {
  return REVIEW_ERROR_MESSAGES[error?.code] ?? REVIEW_ERROR_MESSAGES[REVIEW_ERROR_CODES.UNKNOWN]
}

export function reviewSuccessMessage(action) {
  if (action === 'update') return 'Actualizamos tu reseña.'
  if (action === 'delete') return 'Eliminamos tu reseña.'
  return 'Publicamos tu reseña.'
}
