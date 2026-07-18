export const CHAT_LIMITS = Object.freeze({
  maxQuestionChars: 500,
  maxAnswerChars: 2000,
  maxHistoryMessages: 20,
  maxHistoryChars: 12000,
})

export const CHAT_SUGGESTIONS = Object.freeze([
  '¿Qué destinos puedo visitar en un día desde Huamanga?',
  '¿Cuál es la mejor época registrada para visitar Millpu?',
  'Compara la ubicación y costo de Wari y la Pampa de Ayacucho.',
  '¿Qué debería llevar para visitar un destino de naturaleza?',
  'Ayúdame a planificar dos días con historia y naturaleza.',
])

const ALLOWED_ROLES = new Set(['user', 'assistant'])

export function countCharacters(value = '') {
  return Array.from(String(value)).length
}

export function normalizeQuestion(value = '') {
  return String(value).replace(/\r\n?/g, '\n').trim()
}

export function validateQuestion(value) {
  const question = normalizeQuestion(value)
  const length = countCharacters(question)

  if (length === 0) return { valid: false, question, error: 'Escribe una pregunta antes de enviarla.' }
  if (length > CHAT_LIMITS.maxQuestionChars) {
    return { valid: false, question, error: `La pregunta no puede superar ${CHAT_LIMITS.maxQuestionChars} caracteres.` }
  }

  return { valid: true, question, error: '' }
}

export function createChatSessionId() {
  if (globalThis.crypto?.randomUUID) return `chat-${globalThis.crypto.randomUUID()}`
  const random = Math.random().toString(36).slice(2)
  return `chat-${Date.now().toString(36)}-${random.padEnd(12, '0')}`
}

export function reduceChatHistory(messages = []) {
  const valid = messages
    .filter((message) => ALLOWED_ROLES.has(message?.role) && typeof message?.content === 'string' && message.content.trim())
    .map(({ role, content }) => ({ role, content: content.trim() }))

  const reduced = []
  let totalCharacters = 0

  for (let index = valid.length - 1; index >= 0 && reduced.length < CHAT_LIMITS.maxHistoryMessages; index -= 1) {
    const message = valid[index]
    const length = countCharacters(message.content)
    if (length > CHAT_LIMITS.maxAnswerChars || totalCharacters + length > CHAT_LIMITS.maxHistoryChars) continue
    reduced.unshift(message)
    totalCharacters += length
  }

  while (reduced.length > 1 && reduced[0].role === reduced[1].role) reduced.shift()
  while (reduced.length > 0 && reduced.at(-1).role !== 'user') reduced.pop()
  return reduced
}

export function isValidChatResponse(payload) {
  return Boolean(
    payload
      && typeof payload.requestId === 'string'
      && payload.requestId.length > 0
      && payload.message?.role === 'assistant'
      && typeof payload.message.content === 'string'
      && countCharacters(payload.message.content.trim()) > 0
      && countCharacters(payload.message.content) <= CHAT_LIMITS.maxAnswerChars,
  )
}

