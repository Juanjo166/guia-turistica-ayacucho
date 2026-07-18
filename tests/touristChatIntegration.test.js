import { test } from 'vitest'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const app = read('src/App.jsx')
const page = read('src/components/chat/TouristChatPage.jsx')
const service = read('src/api/touristChatService.js')
const serviceCore = read('src/api/touristChatServiceCore.js')
const edge = read('supabase/functions/chat-turistico-ia/index.ts')
const core = read('supabase/functions/chat-turistico-ia/core.js')

test('/chat es una vista pública enlazada desde navegación y catálogo', () => {
  assert.match(app, /window\.location\.pathname === '\/chat'/)
  assert.match(app, /<TouristChatPage/)
  assert.match(read('src/components/Header.jsx'), /href="\/chat"/)
  assert.match(app, /Preguntar al asistente turístico/)
  assert.doesNotMatch(page, /RequireAuth/)
})

test('el frontend conserva historial en memoria y no usa almacenamiento persistente', () => {
  assert.match(page, /useState\(\[INTRO_MESSAGE\]\)/)
  assert.match(page, /createChatSessionId/)
  assert.match(page, /reduceChatHistory/)
  assert.doesNotMatch(page + service, /localStorage|sessionStorage|document\.cookie|\.from\(/)
})

test('la interfaz incorpora sugerencias, límites, cancelación y semántica accesible', () => {
  assert.match(page, /CHAT_SUGGESTIONS/)
  assert.match(page, /abortRef\.current\?\.abort/)
  assert.match(read('src/components/chat/ChatComposer.jsx'), /maxLength=\{CHAT_LIMITS\.maxQuestionChars\}/)
  assert.match(read('src/components/chat/ChatComposer.jsx'), /aria-invalid=\{Boolean\(error\)\}/)
  assert.match(read('src/components/chat/ChatMessageList.jsx'), /aria-live="polite"/)
  assert.match(read('src/components/chat/ChatStatus.jsx'), /role="alert"/)
})

test('el cliente invoca solo Supabase y no contiene proveedor ni secreto', () => {
  assert.match(serviceCore, /functions\.invoke\('chat-turistico-ia'/)
  assert.doesNotMatch(service + serviceCore + page, /AI_API_KEY|api\.openai\.com|Authorization:\s*`Bearer/)
  assert.doesNotMatch(service + serviceCore + page, /fetch\s*\(/)
})

test('la Edge Function consulta proyección real antes de invocar el proveedor', () => {
  assert.match(edge, /\.from\('destinations'\)/)
  assert.match(edge, /\.select\(DESTINATION_COLUMNS\.join\(','\)\)/)
  assert.match(edge, /if \(catalogError \|\| !destinations\?\.length\) return errorResponse\(origin, requestId, 503, 'CATALOG_UNAVAILABLE'\)/)
  assert.ok(edge.indexOf(".from('destinations')") < edge.indexOf('callAiProvider({'))
  assert.doesNotMatch(edge, /\.select\('\*'\)/)
})

test('la Edge Function no acepta destinos, prompt, modelo o clave del cliente', () => {
  assert.match(core, /ALLOWED_REQUEST_KEYS = new Set\(\['sessionId', 'messages'\]\)/)
  assert.match(core, /La solicitud contiene campos no permitidos/)
  assert.match(edge, /const apiKey = getEnv\('AI_API_KEY'\)/)
  assert.match(edge, /const model = getEnv\('AI_MODEL'\)/)
})

test('registra diagnóstico técnico seguro sin claves, prompts ni mensajes', () => {
  const provider = read('supabase/functions/chat-turistico-ia/provider.js')
  for (const code of ['AI_NOT_CONFIGURED', 'AI_AUTH_FAILED', 'AI_MODEL_UNAVAILABLE', 'AI_QUOTA_EXCEEDED', 'AI_PROVIDER_ERROR', 'AI_TIMEOUT']) {
    assert.match(provider, new RegExp(code))
  }
  assert.match(edge, /event: 'ai_provider_config'/)
  assert.match(edge, /aiApiKeyExists: Boolean\(apiKey\)/)
  assert.match(edge, /aiModelExists: Boolean\(model\)/)
  assert.match(edge, /providerHttpStatus: aiError\.providerHttpStatus/)
  assert.match(edge, /providerErrorCode: aiError\.providerErrorCode/)
  assert.match(edge, /requestId/)
  assert.doesNotMatch(edge, /logDiagnostic\('(?:info|error)',\s*\{[^}]*(?:\bapiKey\s*:|\bmessages\s*:|\bprompt\s*:)/s)
})

test('la Edge Function configura Groq Chat Completions como proveedor predeterminado', () => {
  const provider = read('supabase/functions/chat-turistico-ia/provider.js')
  assert.match(edge, /https:\/\/api\.groq\.com\/openai\/v1\/chat\/completions/)
  assert.match(provider, /'Authorization': `Bearer \$\{apiKey\}`/)
  assert.match(provider, /\{ role: 'system', content: systemPrompt \}/)
  assert.match(provider, /max_tokens: CHAT_LIMITS\.maxOutputTokens/)
  assert.match(core, /choices\?\.\[0\]\?\.message\?\.content/)
  assert.doesNotMatch(provider, /generateContent|system_instruction|candidates/)
})

test('los estilos cubren responsive, foco global y movimiento reducido', () => {
  const css = read('src/styles/chat.css')
  assert.match(css, /\.chat-layout/)
  assert.match(css, /@media \(max-width: 640px\)/)
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/)
  assert.match(css, /min-height: 2\.85rem/)
  assert.match(read('src/index.css'), /:focus-visible/)
})

test('la integración no modifica directamente destinos ni módulos privados', () => {
  assert.doesNotMatch(page + service, /favorites|reviews|trip_plan|recommendation_preferences/)
  assert.doesNotMatch(edge, /\.insert\(|\.update\(|\.delete\(/)
})

