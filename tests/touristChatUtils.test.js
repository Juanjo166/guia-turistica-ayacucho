import { test } from 'vitest'
import assert from 'node:assert/strict'
import {
  CHAT_LIMITS,
  CHAT_SUGGESTIONS,
  countCharacters,
  createChatSessionId,
  isValidChatResponse,
  reduceChatHistory,
  validateQuestion,
} from '../src/utils/touristChat.js'

test('valida preguntas vacías, Unicode y límite exacto', () => {
  assert.equal(validateQuestion('   ').valid, false)
  assert.equal(countCharacters('🏔️'), 2)
  assert.equal(validateQuestion('a'.repeat(CHAT_LIMITS.maxQuestionChars)).valid, true)
  assert.equal(validateQuestion('a'.repeat(CHAT_LIMITS.maxQuestionChars + 1)).valid, false)
})

test('reduce el historial conservando mensajes recientes completos y último usuario', () => {
  const messages = Array.from({ length: 25 }, (_, index) => ({
    role: index % 2 === 0 ? 'user' : 'assistant',
    content: `mensaje-${index}`,
  }))
  const reduced = reduceChatHistory(messages)
  assert.ok(reduced.length <= CHAT_LIMITS.maxHistoryMessages)
  assert.equal(reduced.at(-1).role, 'user')
  assert.equal(reduced.at(-1).content, 'mensaje-24')
  assert.ok(reduced.every((message, index) => index === 0 || message.role !== reduced[index - 1].role))
})

test('descarta mensajes inválidos y no corta mensajes para ajustar caracteres', () => {
  const messages = [
    { role: 'system', content: 'no permitido' },
    { role: 'user', content: 'a'.repeat(CHAT_LIMITS.maxAnswerChars + 1) },
    { role: 'user', content: 'pregunta válida' },
  ]
  assert.deepEqual(reduceChatHistory(messages), [{ role: 'user', content: 'pregunta válida' }])
})

test('genera sesión opaca, sugerencias locales y valida el contrato de respuesta', () => {
  assert.match(createChatSessionId(), /^chat-[a-zA-Z0-9-]+/)
  assert.ok(CHAT_SUGGESTIONS.length >= 3)
  assert.equal(isValidChatResponse({ requestId: 'r1', message: { role: 'assistant', content: 'Respuesta' } }), true)
  assert.equal(isValidChatResponse({ requestId: 'r1', message: { role: 'assistant', content: 'x'.repeat(2001) } }), false)
  assert.equal(isValidChatResponse({ requestId: 'r1', message: { role: 'system', content: 'Respuesta' } }), false)
})


