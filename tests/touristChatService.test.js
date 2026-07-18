import { test } from 'vitest'
import assert from 'node:assert/strict'
import { createTouristChatService, TouristChatError } from '../src/api/touristChatServiceCore.js'

const request = { sessionId: 'chat-1234567890123456', messages: [{ role: 'user', content: '¿Dónde está Millpu?' }] }

test('el servicio invoca exclusivamente la Edge Function con señal y contrato reducido', async () => {
  let invocation
  const client = { functions: { invoke: async (...args) => {
    invocation = args
    return { data: { requestId: 'request-1', message: { role: 'assistant', content: 'En Circamarca.' } }, error: null }
  } } }
  const controller = new AbortController()
  const result = await createTouristChatService(client, true).sendTouristMessage({ ...request, signal: controller.signal })
  assert.equal(invocation[0], 'chat-turistico-ia')
  assert.deepEqual(invocation[1].body, { sessionId: request.sessionId, messages: request.messages })
  assert.equal(invocation[1].signal, controller.signal)
  assert.equal(result.message.role, 'assistant')
})

test('falla cerrado cuando Supabase no está configurado', async () => {
  await assert.rejects(createTouristChatService(null, false).sendTouristMessage(request), (error) => error instanceof TouristChatError && error.code === 'CHAT_UNAVAILABLE')
})

test('mapea timeout, cuota y respuesta inválida a errores seguros', async () => {
  for (const [code, status] of [['REQUEST_TIMEOUT', 408], ['RATE_LIMITED', 429]]) {
    const response = new Response(JSON.stringify({ error: { code, retryAfterSeconds: 42 } }), { status })
    const client = { functions: { invoke: async () => ({ data: null, error: { context: response } }) } }
    await assert.rejects(createTouristChatService(client, true).sendTouristMessage(request), (error) => error.code === code && error.retryAfterSeconds === 42)
  }
  const invalidClient = { functions: { invoke: async () => ({ data: { requestId: 'x', message: { role: 'assistant', content: '' } }, error: null }) } }
  await assert.rejects(createTouristChatService(invalidClient, true).sendTouristMessage(request), (error) => error.code === 'INVALID_RESPONSE')
})

test('respeta cancelación sin convertirla en error de red', async () => {
  const controller = new AbortController()
  controller.abort()
  const client = { functions: { invoke: async () => { throw new Error('no debe invocarse') } } }
  await assert.rejects(createTouristChatService(client, true).sendTouristMessage({ ...request, signal: controller.signal }), (error) => error.code === 'CANCELLED' && !error.retryable)
})

