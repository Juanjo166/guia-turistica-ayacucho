import { FAVORITE_ERROR_CODES } from '../api/favoriteServiceCore.js'

const ERROR_MESSAGES = {
  [FAVORITE_ERROR_CODES.AUTH_REQUIRED]: 'Inicia sesión para guardar destinos en tus favoritos.',
  [FAVORITE_ERROR_CODES.UNAVAILABLE]: 'Los favoritos no están disponibles en este entorno.',
  [FAVORITE_ERROR_CODES.NETWORK]: 'No pudimos actualizar tus favoritos. Revisa tu conexión e inténtalo nuevamente.',
  [FAVORITE_ERROR_CODES.SESSION_EXPIRED]: 'Tu sesión terminó. Inicia sesión nuevamente.',
  [FAVORITE_ERROR_CODES.DESTINATION_NOT_FOUND]: 'Este destino ya no está disponible.',
  [FAVORITE_ERROR_CODES.UNKNOWN]: 'Ocurrió un problema al actualizar tus favoritos.',
}

export function translateFavoriteError(error) {
  return ERROR_MESSAGES[error?.code] ?? ERROR_MESSAGES[FAVORITE_ERROR_CODES.UNKNOWN]
}

export function favoriteSuccessMessage(action, destinationName) {
  return action === 'remove'
    ? `Quitamos ${destinationName} de tus favoritos.`
    : `Añadimos ${destinationName} a tus favoritos.`
}
