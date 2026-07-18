import { TRIP_ERROR_CODES } from '../api/tripServiceCore.js'

const messages = {
  [TRIP_ERROR_CODES.AUTH_REQUIRED]: 'Inicia sesión para organizar tus viajes.',
  [TRIP_ERROR_CODES.UNAVAILABLE]: 'El planificador no está disponible en este momento.',
  [TRIP_ERROR_CODES.NETWORK]: 'No pudimos conectar con el planificador. Revisa tu conexión.',
  [TRIP_ERROR_CODES.SESSION_EXPIRED]: 'Tu sesión terminó. Inicia sesión nuevamente.',
  [TRIP_ERROR_CODES.FORBIDDEN]: 'No tienes permiso para gestionar este itinerario.',
  [TRIP_ERROR_CODES.NOT_FOUND]: 'El itinerario o destino ya no está disponible.',
  [TRIP_ERROR_CODES.DUPLICATE]: 'Este destino ya forma parte del itinerario.',
  [TRIP_ERROR_CODES.INVALID_DAY]: 'Selecciona un día válido para este itinerario.',
  [TRIP_ERROR_CODES.INVALID_DURATION]: 'El viaje debe durar 1, 2 o 3 días.',
  [TRIP_ERROR_CODES.INVALID_NAME]: 'Escribe un nombre de hasta 100 caracteres.',
  [TRIP_ERROR_CODES.HAS_ITEMS_OUT_OF_RANGE]: 'Mueve o quita los destinos de los días que deseas eliminar.',
  [TRIP_ERROR_CODES.CONFLICT]: 'El itinerario cambió. Recárgalo antes de continuar.',
  [TRIP_ERROR_CODES.UNKNOWN]: 'No pudimos completar la operación. Inténtalo nuevamente.',
}
export const translateTripError = (error) => messages[error?.code] ?? messages[TRIP_ERROR_CODES.UNKNOWN]
