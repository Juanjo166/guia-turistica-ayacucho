import { isValidChatResponse, reduceChatHistory } from '../utils/touristChat.js'

const ERROR_MESSAGES = Object.freeze({
  INVALID_REQUEST: 'La pregunta o el historial no tienen un formato válido.',
  REQUEST_TIMEOUT: 'La respuesta tardó demasiado. Puedes intentarlo nuevamente.',
  RATE_LIMITED: 'Has alcanzado temporalmente el límite de consultas. Inténtalo más tarde.',
  AI_PROVIDER_ERROR: 'El asistente no pudo generar una respuesta en este momento.',
  CATALOG_UNAVAILABLE: 'No pudimos consultar el catálogo real de destinos. Inténtalo más tarde.',
  CHAT_UNAVAILABLE: 'El chat turístico no está disponible en este momento.',
  NETWORK_ERROR: 'No pudimos conectar con el chat. Revisa tu conexión e inténtalo nuevamente.',
  INVALID_RESPONSE: 'El chat devolvió una respuesta que no se pudo validar.',
  CANCELLED: 'La consulta fue cancelada.',
})

export class TouristChatError extends Error {
  constructor(code, options = {}) {
    super(ERROR_MESSAGES[code] ?? ERROR_MESSAGES.CHAT_UNAVAILABLE)
    this.name = 'TouristChatError'
    this.code = code
    this.retryAfterSeconds = options.retryAfterSeconds ?? null
    this.retryable = options.retryable ?? !['INVALID_REQUEST', 'CANCELLED'].includes(code)
  }
}

async function parseFunctionError(error) {
  try {
    const response = error?.context
    if (!response || typeof response.json !== 'function') return null
    return await response.json()
  } catch {
    return null
  }
}

export function createTouristChatService(client, configured = Boolean(client)) {
  return {
    async sendTouristMessage({ sessionId, messages, signal }) {
      if (!configured || !client?.functions) throw new TouristChatError('CHAT_UNAVAILABLE')
      if (signal?.aborted) throw new TouristChatError('CANCELLED', { retryable: false })

      const history = reduceChatHistory(messages)
      if (!history.length || history.at(-1).role !== 'user') throw new TouristChatError('INVALID_REQUEST', { retryable: false })

      let result
      try {
        result = await client.functions.invoke('chat-turistico-ia', { body: { sessionId, messages: history }, signal })
      } catch (error) {
        if (signal?.aborted || error?.name === 'AbortError') throw new TouristChatError('CANCELLED', { retryable: false })
        throw new TouristChatError('NETWORK_ERROR')
      }

      if (result.error) {
        const payload = await parseFunctionError(result.error)
        const code = payload?.error?.code
        throw new TouristChatError(ERROR_MESSAGES[code] ? code : 'CHAT_UNAVAILABLE', { retryAfterSeconds: payload?.error?.retryAfterSeconds })
      }
      if (!isValidChatResponse(result.data)) throw new TouristChatError('INVALID_RESPONSE')
      return result.data
    },
  }
}

